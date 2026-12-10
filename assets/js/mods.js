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
     creators     optional list of { name, github, role }; without it the
                  site owner is shown as Owner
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
  {
    id: "wssfl",
    name: "Wrench's Shitty Stuff for LiquidBounce",
    tagline: "LiquidBounce add-on with modules that have no business being built in.",
    description: `A [LiquidBounce](https://liquidbounce.net/) add-on for Minecraft 26.3. It adds modules that have no business being in the built-in categories, and everything it adds shows up under its own ClickGUI category, **wrench's bullshit stuff**.

### Features
- **PacketBurst**: press a key and the server gets a burst of packets. Set the trigger key, the payload, the amount, the delay and the radius. The burst runs in its own sequence, so the game does not freeze, and it stops as soon as you disable the module.
- **Spotify Lyrics**: shows the current Spotify lyric line on the HUD, in one line or three (previous, current, next), with a karaoke fill. Long lines wrap up to three rows. Windows only.
- **Now Playing**: shows the playing song as a card on the HUD: album cover, title, artist, live time and a progress bar.
- **HUD editor**: add SpotifyLyrics or NowPlaying to the HUD, then drag it where you want it.
- **One category**: the modules sit in their own **wrench's bullshit stuff** panel in the ClickGUI.

### Dependencies
- [LiquidBounce](https://liquidbounce.net/) 0.43.0+26.3, next to this jar in \`mods\`.
- Minecraft 26.3 on Fabric, Java 25.
- The Spotify modules need the Spotify desktop app on Windows. No account, login or token is needed.

### Setup
1. Build the add-on, or take \`WSSFL-1.0.0+26.3.jar\` from a release.
2. Put the jar in your \`mods\` folder, next to the LiquidBounce jar.
3. Start the game. \`.addon list\` shows it, and the ClickGUI gets a **wrench's bullshit stuff** panel.

No releases yet. Until the first one is tagged, the download button opens the releases page.

---

Made by wrenchwater10, with codebuff-team as a contributor. Lyrics via LRCLIB. Licensed under GPL-3.0.
<sub>AI-assisted development.</sub>`,
    githubRepo: "wrenchwater10/wrenchs-shitty-stuff-for-liquidbounce",
    mcVersions: ["26.3"],
    loaders: ["Fabric"],
    license: "GPL-3.0",
    tags: ["LiquidBounce", "Utility", "HUD"],
    creators: [
      { name: "wrenchwater10", github: "wrenchwater10", role: "Owner" },
      { name: "codebuff-team", github: "codebuff-team", role: "Contributor" },
    ],
    icon: "./liquidbounceaddonfiles/liquidbounce-addon-icon.svg",
    gallery: [],
  },
];
