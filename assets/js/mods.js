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

   Put images in assets/img/ and use relative paths such as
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
    id: "example-mod",
    name: "Example Mod",
    tagline: "Replace this entry with your own mod.",
    description: `This is a placeholder entry so the page has something to show. Replace it in \`assets/js/mods.js\` with your real mod.

## What to change
- Set \`githubRepo\` to your own repo, for example \`"wrenchwater10/my-mod"\`
- Set \`mcVersions\`, \`license\` and \`tags\`
- Set \`icon\` and \`previewImage\` to your own images

The Download Latest button reads the newest release from \`githubRepo\` and links straight to its \`.jar\` file.`,
    githubRepo: "YOUR_GITHUB_USER/your-mod-repo",
    mcVersions: ["1.21.4", "1.21.1", "1.20.1"],
    loaders: ["Fabric"],
    license: "MIT",
    tags: ["Placeholder"],
    icon: "./assets/img/icon.svg",
    previewImage: "./assets/img/preview.svg",
    gallery: [],
  },
];
