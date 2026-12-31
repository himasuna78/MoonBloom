// Local and self-hosted adapter for the same game API.
const http = require("node:http"),
  fs = require("node:fs"),
  os = require("node:os"),
  crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");
const { promisify } = require("node:util"),
  derive = promisify(crypto.scrypt);
if (process.env.LAN_DEMO === "1") {
  const addresses = Object.values(os.networkInterfaces())
    .flat()
    .filter(
      (a) =>
        a.family === "IPv4" &&
        !a.internal &&
        /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(a.address),
    );
  if (!addresses.length) {
    console.error("Connect to a home Wi-Fi network first.");
    process.exit(1);
  }
  process.env.PUBLIC_ORIGIN = "http://" + addresses[0].address + ":3188";
  process.env.DATA_DIR = __dirname + "/wifi-demo";
}
const dir = process.env.DATA_DIR || __dirname + "/private";
fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(dir + "/islands.sqlite");
db.exec(
  "PRAGMA journal_mode=WAL;CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY, salt TEXT, digest BLOB);CREATE TABLE IF NOT EXISTS pictures(k TEXT PRIMARY KEY,v TEXT)",
);
if (!db.prepare("SELECT name FROM sqlite_master WHERE name='profiles'").get())
  db.exec(fs.readFileSync(__dirname + "/drizzle/0000_islands.sql", "utf8"));
if (!db.prepare("SELECT 1 FROM pragma_table_info('profiles') WHERE name='category'").get())
  db.exec("ALTER TABLE profiles ADD COLUMN category TEXT");
if (!db.prepare("SELECT 1 FROM pragma_table_info('islands') WHERE name='film_version'").get())
  db.exec("ALTER TABLE islands ADD COLUMN film_version TEXT");
if (!db.prepare("SELECT 1 FROM pragma_table_info('islands') WHERE name='playback'").get())
  db.exec("ALTER TABLE islands ADD COLUMN playback TEXT");
if (!db.prepare("SELECT 1 FROM pragma_table_info('islands') WHERE name='hall_version'").get())
  db.exec("ALTER TABLE islands ADD COLUMN hall_version TEXT");
if (!db.prepare("SELECT 1 FROM pragma_table_info('islands') WHERE name='song_version'").get())
  db.exec("ALTER TABLE islands ADD COLUMN song_version TEXT");
if (!db.prepare("SELECT 1 FROM pragma_table_info('islands') WHERE name='song_playback'").get())
  db.exec("ALTER TABLE islands ADD COLUMN song_playback TEXT");
const env = {
  DB: {
    prepare: (s) => ({
      bind: (...args) => ({
        first: () => db.prepare(s).get(...args),
        run: () => db.prepare(s).run(...args),
        all: () => ({ results: db.prepare(s).all(...args) }),
      }),
    }),
  },
  BUCKET: {
    get: (k) => ({
      json: () =>
        JSON.parse(
          db.prepare("select v from pictures where k=?").get(k)?.v || "[]",
        ),
    }),
    put: (k, v) =>
      db
        .prepare(
          "INSERT INTO pictures(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v",
        )
        .run(k, v),
    delete: (k) => db.prepare("DELETE FROM pictures WHERE k=?").run(k),
  },
};
db.exec(
  "CREATE TABLE IF NOT EXISTS sessions(sid TEXT PRIMARY KEY,name TEXT,expires INTEGER); CREATE TABLE IF NOT EXISTS requests(room TEXT PRIMARY KEY,uid TEXT,token TEXT,created INTEGER); CREATE TABLE IF NOT EXISTS chat_messages(id INTEGER PRIMARY KEY AUTOINCREMENT,room TEXT NOT NULL,uid TEXT NOT NULL,text TEXT NOT NULL,created INTEGER NOT NULL)",
);
const sessions = {
  get: (k) =>
    k
      ? db.prepare("SELECT name,expires FROM sessions WHERE sid=?").get(k)
      : undefined,
  delete: (k) => k && db.prepare("DELETE FROM sessions WHERE sid=?").run(k),
  set: (k, v) =>
    db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(k, v.name, v.expires),
};
const limits = new Map();
setInterval(() => {
  db.prepare("DELETE FROM sessions WHERE expires<?").run(Date.now());
  limits.clear();
}, 60000).unref();
const origin = process.env.PUBLIC_ORIGIN || process.env.RENDER_EXTERNAL_URL,
  port = Number(process.env.PORT || 3188);
async function start() {
  const { api } = await import("./api.mjs");
  http
    .createServer(async (req, res) => {
      const out = (obj, status = 200) => {
        res.statusCode = status;
        res.end(JSON.stringify(obj));
      };
      res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Content-Type", "application/json");
      try {
        const path = req.url.split("?")[0];
        const google =
          process.env.GOOGLE_CLIENT_ID &&
          process.env.GOOGLE_CLIENT_SECRET &&
          origin;
        const cookie = (name, value, age) =>
          name +
          "=" +
          value +
          "; HttpOnly; SameSite=Lax; Path=/; Max-Age=" +
          age +
          (origin?.startsWith("https:") ? "; Secure" : "");
        if (path === "/auth/google" && req.method === "GET") {
          if (!google)
            return out({ error: "Google login is not configured." }, 503);
          const state = crypto.randomBytes(32).toString("hex"),
            invite = new URL(req.url, origin).searchParams.get("invite") || "";
          res.setHeader("Set-Cookie", [
            cookie("oauthstate", state, 600),
            cookie("oauthinvite", encodeURIComponent(invite), 600),
          ]);
          const params = new URLSearchParams({
            client_id: process.env.GOOGLE_CLIENT_ID,
            redirect_uri: origin + "/auth/callback",
            response_type: "code",
            scope: "openid email profile",
            state,
          });
          res.writeHead(302, {
            Location: "https://accounts.google.com/o/oauth2/v2/auth?" + params,
          });
          return res.end();
        }
        if (path === "/auth/callback" && req.method === "GET") {
          const q = new URL(req.url, origin).searchParams,
            c = req.headers.cookie || "",
            state = c.match(/(?:^|; *)oauthstate=([a-f0-9]{64})/)?.[1];
          if (!google || !state || state !== q.get("state") || !q.get("code"))
            return out({ error: "Invalid Google sign-in." }, 400);
          const token = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            body: new URLSearchParams({
              code: q.get("code"),
              client_id: process.env.GOOGLE_CLIENT_ID,
              client_secret: process.env.GOOGLE_CLIENT_SECRET,
              redirect_uri: origin + "/auth/callback",
              grant_type: "authorization_code",
            }),
          }).then((r) => r.json());
          if (!token.access_token)
            return out({ error: "Google sign-in failed." }, 401);
          const profile = await fetch(
            "https://openidconnect.googleapis.com/v1/userinfo",
            { headers: { Authorization: "Bearer " + token.access_token } },
          ).then((r) => r.json());
          if (!profile.sub || profile.email_verified !== true)
            return out({ error: "Verified Google account required." }, 401);
          const name = "google:" + profile.sub,
            sid = crypto.randomBytes(32).toString("hex");
          sessions.set(sid, { name, expires: Date.now() + 86400000 });
          const invite = c.match(/(?:^|; *)oauthinvite=([^;]*)/)?.[1] || "";
          res.setHeader("Set-Cookie", [
            cookie("mb", sid, 86400),
            cookie("oauthstate", "", 0),
            cookie("oauthinvite", "", 0),
          ]);
          res.writeHead(302, {
            Location:
              "/" +
              (invite
                ? "?invite=" + encodeURIComponent(decodeURIComponent(invite))
                : ""),
          });
          return res.end();
        }
        if (
          req.method === "GET" &&
          ["/", "/index.html", "/three.min.js", "/island.js"].includes(path)
        ) {
          res.setHeader(
            "Content-Type",
            path.endsWith(".js")
              ? "text/javascript"
              : "text/html; charset=utf-8",
          );
          return fs
            .createReadStream(__dirname + (path === "/" ? "/index.html" : path))
            .pipe(res);
        }
        if (
          path !== "/api" ||
          req.method !== "POST" ||
          req.headers.origin !== (origin || "http://" + req.headers.host) ||
          req.headers["x-moon"] !== "1" ||
          req.headers["content-type"] !== "application/json"
        )
          return out({ error: "Invalid request." }, 403);
        const parts = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 300000000) return out({ error: "Upload too large." }, 413);
          parts.push(chunk);
        }
        const m = JSON.parse(Buffer.concat(parts).toString());
        const key = (req.headers.cookie || "").match(
            /(?:^|; *)mb=([a-f0-9]{64})/,
          )?.[1],
          session = sessions.get(key);
        if (m.op === "logout") {
          sessions.delete(key);
          res.setHeader("Set-Cookie", cookie("mb", "", 0));
          return out({ ok: true });
        }
        if (m.op === "login" || m.op === "signup") {
          const address = req.socket.remoteAddress;
          limits.set(address, (limits.get(address) || 0) + 1);
          if (limits.get(address) > 15)
            return out({ error: "Please wait a minute." }, 429);
          const name = String(m.user).trim().toLowerCase(),
            pass = m.pass;
          if (
            !/^[a-z0-9_-]{3,24}$/.test(name) ||
            typeof pass !== "string" ||
            pass.length < 10 ||
            pass.length > 128
          )
            return out(
              {
                error:
                  "Use 3–24 letters, numbers, _ or - and a 10–128 character password.",
              },
              400,
            );
          const row = db.prepare("SELECT * FROM users WHERE name=?").get(name),
            salt = row?.salt || crypto.randomBytes(16).toString("hex");
          const digest = await derive(pass, salt, 64, {
            N: 32768,
            r: 8,
            p: 3,
            maxmem: 67108864,
          });
          if (m.op === "signup") {
            if (
              !db
                .prepare("INSERT OR IGNORE INTO users VALUES(?,?,?)")
                .run(name, salt, digest).changes
            )
              return out({ error: "Username taken." }, 409);
          } else if (!row || !crypto.timingSafeEqual(digest, row.digest))
            return out({ error: "Check username and password." }, 401);
          const sid = crypto.randomBytes(32).toString("hex");
          sessions.delete(key);
          sessions.set(sid, { name, expires: Date.now() + 86400000 });
          res.setHeader(
            "Set-Cookie",
            "mb=" +
              sid +
              "; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400" +
              (origin?.startsWith("https:") ? "; Secure" : ""),
          );
          return out({ ok: true });
        }
        if (!session || session.expires < Date.now())
          return m.op === "list"
            ? out({ auth: "local", google: !!google })
            : out({ error: "Please sign in again." }, 401);
        const answer = await api(
          {
            method: "POST",
            headers: new Headers({
              "x-moon": "1",
              "content-type": "application/json",
            }),
            json: () => m,
          },
          env,
          session.name,
        );
        const result = await answer.json();
        if (m.op === "list") result.local = true;
        out(result, answer.status);
      } catch (error) {
        console.error(error);
        out({ error: "Request failed. Please try again." }, 400);
      }
    })
    .listen(port, origin ? "0.0.0.0" : "127.0.0.1", () =>
      console.log("Open " + (origin || "http://127.0.0.1:" + port)),
    );
}
start();
