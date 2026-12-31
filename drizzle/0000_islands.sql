CREATE TABLE profiles(uid TEXT PRIMARY KEY, nickname TEXT NOT NULL, category TEXT DEFAULT 'male');
--> statement-breakpoint
CREATE TABLE islands(id TEXT PRIMARY KEY,owner TEXT NOT NULL,guest TEXT,token TEXT UNIQUE,expires INTEGER, title TEXT, note TEXT,version TEXT,haspics INTEGER DEFAULT 0,p0 TEXT,p1 TEXT,t0 INTEGER DEFAULT 0,t1 INTEGER DEFAULT 0,action TEXT,film_version TEXT,playback TEXT,hall_version TEXT,song_version TEXT,song_playback TEXT,created INTEGER);
--> statement-breakpoint
CREATE TABLE chat_messages(id INTEGER PRIMARY KEY AUTOINCREMENT,room TEXT NOT NULL,uid TEXT NOT NULL,text TEXT NOT NULL,created INTEGER NOT NULL);
