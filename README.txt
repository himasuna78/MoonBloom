MOONBLOOM 0.5   /   Private islands for two
=========================================
WINDOWS
Install Node.js 24 LTS. Extract the folder. No npm install is needed.
Play_Together.cmd starts on this laptop. Open http://127.0.0.1:3188 in Chrome.
Use a normal and an incognito window to try two separate local accounts.
Play_WiFi.cmd starts an optional LAN demo on the first private IPv4 network.
Open the displayed address on both devices. LAN HTTP is unencrypted. Use
sample photos and unique test passwords only, never expose it publicly.
The demo uses a separate wifi-demo folder. Close the console to stop it.

PLAY
1. Register a local game account, choose your character name and save.
2. Name an island, create it, then copy its 24-hour one-use link.
3. The other player opens the link on the same server, signs in, saves
   a character name and taps Accept island invite. Each selects Enter island.
4. Only the room owner can edit Personalize. Apply saves the letter shown
   in the cinematic Letter scene and sky finale, an island title, male/female
   categories for both characters and up to 6 Rose Walk photos.
   The Photo Hall is on the south beach; its warm-lit gallery displays up to
   12 pictures, with a photo counter and custom artwork in empty frames.
   Explore → Photo Hall begins with a cinematic gallery reveal; decorative
   wall lighting, ornamental trim and paired velvet benches dress the interior.
5. Cinema film saves one MP4, WebM, Ogg, MOV or MPEG video up to 200 MB.
   The original video sound plays by default; use Movie sound on the island
   screen to mute or restore it. Play it on the screen or watch full screen.
6. Explore → Dance floor, walk up to the sound box, then press E to open it.
   Upload an audio file up to 15 MB, save it and press Play song; the floor
   lights, speakers and DJ equalizer pulse with the beat beneath the open-air
   light pavilion. On shared islands, the owner uploads and both players can
   play the saved song.
7. Return to My room for invitations or My islands. Once claimed, the
   guest seat is reserved for that account. Rejoin through My islands.
   Delete island removes the room for both players. This cannot be undone.
8. Entering the island starts a 22-second Moonbloom boat cruise around the
   island. Tap Skip cruise to arrive early; use Explore → Island cruise to
   board again later.
9. WASD / joystick to move, drag to orbit, C to reset. Follow the wide
promenade and its side paths through the roses, letter and pier. Four
moonstone-lit flower gardens bring color to the open lawns. Interact
   at the pier for a countdown, glowing heart and your saved letter in the
   sky. E to interact. M opens Explore.
   Choose Palm swing for the Pink Beach Swing scene. T opens Together.
   Hold hands, hug, dance or propose. Stop ends an action.
   If the other player disconnects, reopen the room after signing in.

DATA
Local accounts and room data stay in private/islands.sqlite next to the
server. They are separate from hosted accounts. Files include personal
content. Never publish your private or wifi-demo folders. Back them up
before updating. Sign in again after a server restart. No password reset.
Opening index.html as a file plays solo with browser-local storage.

INTERNET HOSTING
For a self-hosted copy, run a single Node 24 process (node server.cjs)
behind an HTTPS reverse proxy on your own server with a persistent DATA_DIR.
Set PUBLIC_ORIGIN to your complete HTTPS origin without a trailing slash
and PORT to the internal port. Only route the public HTTPS endpoint to
the app. Keep the Node port private. Do not expose the Windows demo.
This is a prototype. It syncs over periodic HTTP updates. Movement may lag.

RENDER FREE DEMO
render.yaml configures a free Node 24 web service. Create a private Git
repository from this project, keep private/, wifi-demo/ and .env uncommitted,
then connect the repository in Render with New Blueprint. The service uses
RENDER_EXTERNAL_URL automatically unless PUBLIC_ORIGIN is set.
Free service storage is temporary: accounts, islands and uploads in its
SQLite database may be lost after a restart or redeploy. Do not use this
demo for important or private uploads. The free instance has limited memory;
use small test movies because uploads near the 200 MB limit may fail.
Durable storage requires a paid service with a persistent disk and DATA_DIR
set to its mount path.

Source files
index.html and island.js   Lobby, game logic and 3D scene
api.mjs                    Shared room service
server.cjs                 Node login, sessions, SQLite and local photo storage
drizzle/                   Database schema
three.min.js               Three.js with its included license
