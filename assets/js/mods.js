/* =========================================================
   mods.js — the mod list. Edit this file to change the site.
   =========================================================

   Each entry:
     id           unique short name, used in the URL (#/mod/<id>)
     name         mod title
     tagline      one line shown under the title
     description  full text; blank lines make paragraphs,
                  "## Heading" makes a heading, "- item" makes a list
     githubRepo   "owner/repo" — the download button reads its latest release
     mcVersions   Minecraft versions, newest first
     loaders      mod loaders (Fabric)
     license      for example "MIT"
     tags         short category names
     icon         square image, 256x256 or larger
     previewImage wide image (16:8 works well)
     gallery      extra images for the Gallery tab

   Put images anywhere in the repo and use relative paths such as
   "./assets/img/my-mod-icon.png". Relative paths work on GitHub Pages
   subpaths like https://user.github.io/repo-name/.
   ========================================================= */

window.SITE = {
  siteName: "wrench's mods",
  creator: "wrenchwater10",
  githubUser: "wrenchwater10",      // profile link and creator avatar
  releaseCacheMinutes: 15,          // how long GitHub data stays cached
};

window.MODS = [
  {
    id: "spotify-hud",
    name: "Wrench's Spotify HUD",
    tagline: "Your Spotify song and synced lyrics, on the Minecraft HUD.",
    description: `![Spotify HUD Preview 1](./spotifyhudfiles/5543f279763c1cd0f8432ff78ce2aab69c230cf0.png)

Client-side Fabric mod for Minecraft 26.3 that puts your current Spotify song and synced lyrics right on your HUD.

It reads directly from the Windows media session, so it works with the Spotify desktop app without needing an account, login, or API token. Lyrics are pulled from LRCLIB. Windows only for now.

### Features
- **Now Playing card**: displays the album cover, song title, artist, current timestamp, and a scrubber bar with a knob. Shows a short status message when nothing is playing (you can toggle this off in settings).
- **Lyrics box**: synced lyrics that highlight along with the song. Can be set to 1 line or 3 lines (previous, current, next). Sits next to the card by default and caches lyrics for songs you've already played.
- **HUD editor**: press **F8** (rebindable in Controls → Key Binds) to drag the widgets around, resize them, toggle grid snap, or reset their positions.
- **Customization**: open **Mod Menu → Wrench's Spotify HUD** to tweak sizes, padding, corner radius, text scale, font, visibility toggles, and \`#AARRGGBB\` colors across three tabs (Now Playing, Lyrics, General). You can also export and import your settings as \`.txt\` or \`.json\`.

### Setup
Requires Minecraft 26.3, Fabric Loader 0.20.1+, Java 25, and Fabric API. Mod Menu is optional, though you'll need it to open the settings screen.

1. Drop \`spotify-hud-1.0.0+26.3.jar\`, Fabric API, and Mod Menu into your \`mods\` folder.
2. Launch the game and play something in Spotify.

---

Made by wrenchwater10. Lyrics via LRCLIB, font is Inter Medium (OFL). Licensed under GPL-3.0-or-later.
<sub>AI-assisted development.</sub>`,
    githubRepo: "wrenchwater10/wrench-spotify-hud",
    mcVersions: ["26.3"],
    loaders: ["Fabric"],
    license: "GPL-3.0-or-later",
    tags: ["HUD", "Utility"],
    icon: "./assets/img/spotify-hud-icon.png",
    previewImage: "./spotifyhudfiles/5543f279763c1cd0f8432ff78ce2aab69c230cf0.png",
    gallery: [],
  },
];
