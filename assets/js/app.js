/* =========================================================
   app.js — renders the mod grid and the mod page.
   Release data comes from the GitHub API and is cached in
   localStorage for SITE.releaseCacheMinutes (15 by default).
   ========================================================= */

(() => {
  "use strict";

  const SITE = Object.assign(
    { siteName: "wrench's mods", creator: "wrenchwater10", githubUser: "YOUR_GITHUB_USER", releaseCacheMinutes: 15 },
    window.SITE || {}
  );
  const MODS = Array.isArray(window.MODS) ? window.MODS.slice() : [];

  const API = "https://api.github.com";
  const CACHE_TTL = Math.max(1, Number(SITE.releaseCacheMinutes) || 15) * 60 * 1000;
  const USER = SITE.githubUser || "YOUR_GITHUB_USER";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const els = {
    gridView: $("#gridView"),
    detailView: $("#detailView"),
    grid: $("#modsGrid"),
    empty: $("#emptyState"),
    search: $("#searchInput"),
    suggest: $("#searchSuggest"),
    version: $("#filterVersion"),
    count: $("#resultCount"),
  };

  const state = { query: "", version: "all" };

  /* ---------------- helpers ---------------- */

  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));

  const fmtDate = (iso) => {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  };

  const repoUrl = (repo) => `https://github.com/${repo}`;
  const releasesUrl = (repo) => `${repoUrl(repo)}/releases/latest`;

  const icon = {
    download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12"></path><path d="m7 11 5 5 5-5"></path><path d="M5 20h14"></path></svg>',
    arrowLeft: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="m11 18-6-6 6-6"></path></svg>',
    external: '<svg class="ext" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"></path><path d="M20 4 11 13"></path><path d="M20 14v6H4V4h6"></path></svg>',
    code: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 6-6 6 6 6"></path><path d="m16 6 6 6-6 6"></path></svg>',
    tag: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"></path><circle cx="7.5" cy="7.5" r="1.5"></circle></svg>',
    issue: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 8v5"></path><path d="M12 16.5v.01"></path></svg>',
    calendar: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M8 3v4M16 3v4M3 11h18"></path></svg>',
    license: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18"></path><path d="M6 7h12M6 7 3 14h6zM18 7l-3 7h6z"></path></svg>',
    loader: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Z"></path><path d="m3 13 9 5 9-5"></path></svg>',
  };

  /* ---------------- release cache ---------------- */

  function readCache(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const entry = JSON.parse(raw);
      if (typeof entry.t !== "number" || Date.now() - entry.t > CACHE_TTL) return null;
      return entry.v;
    } catch {
      return null;
    }
  }

  function writeCache(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify({ t: Date.now(), v: value }));
    } catch {
      /* storage blocked or full — the page still works */
    }
  }

  async function ghJson(path) {
    const res = await fetch(API + path, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store",
    });
    if (!res.ok) {
      const error = new Error(`GitHub API ${res.status} for ${path}`);
      error.status = res.status;
      throw error;
    }
    return res.json();
  }

  const SIDECAR_JAR = /(sources|javadoc|dev|api)\.jar$/i;

  function pickJar(assets) {
    const jars = (assets || []).filter(
      (asset) => asset && typeof asset.name === "string" && /\.jar$/i.test(asset.name) && asset.browser_download_url
    );
    return jars.find((asset) => !SIDECAR_JAR.test(asset.name)) || jars[0] || null;
  }

  function normalizeRelease(raw, repo) {
    const jar = pickJar(raw.assets);
    return {
      repo,
      tag: raw.tag_name || "",
      name: raw.name || raw.tag_name || "Release",
      publishedAt: raw.published_at || raw.created_at || "",
      htmlUrl: raw.html_url || releasesUrl(repo),
      jarUrl: jar ? jar.browser_download_url : "",
      jarName: jar ? jar.name : "",
      downloads: (raw.assets || []).reduce((sum, asset) => sum + (asset.download_count || 0), 0),
      prerelease: Boolean(raw.prerelease),
    };
  }

  const latestMemo = new Map();

  function getLatest(repo) {
    if (latestMemo.has(repo)) return latestMemo.get(repo);
    const task = (async () => {
      const key = `mcmods:latest:${repo}`;
      const cached = readCache(key);
      if (cached) return cached;
      try {
        const release = normalizeRelease(await ghJson(`/repos/${repo}/releases/latest`), repo);
        writeCache(key, release);
        return release;
      } catch (error) {
        console.warn(`[mods] Latest release not available for ${repo}:`, error.message);
        return null;
      }
    })();
    latestMemo.set(repo, task);
    return task;
  }

  const releasesMemo = new Map();

  function getReleases(repo) {
    if (releasesMemo.has(repo)) return releasesMemo.get(repo);
    const task = (async () => {
      const key = `mcmods:releases:${repo}`;
      const cached = readCache(key);
      if (cached) return cached;
      try {
        const list = await ghJson(`/repos/${repo}/releases?per_page=8`);
        const releases = (Array.isArray(list) ? list : []).map((raw) => normalizeRelease(raw, repo));
        writeCache(key, releases);
        return releases;
      } catch (error) {
        console.warn(`[mods] Release list not available for ${repo}:`, error.message);
        return [];
      }
    })();
    releasesMemo.set(repo, task);
    return task;
  }

  function applyRelease(root, repo, release) {
    $$("[data-repo]", root).forEach((el) => {
      if (el.dataset.repo !== repo) return;
      const kind = el.dataset.gh;

      if (kind === "updated") {
        el.textContent = release ? fmtDate(release.publishedAt) : "—";
      }
    });

    $$("[data-download]", root).forEach((btn) => {
      if (btn.dataset.repo !== repo) return;
      const hasJar = Boolean(release && release.jarUrl);
      btn.href = hasJar ? release.jarUrl : releasesUrl(repo);
      btn.title = hasJar ? `Download ${release.jarName}` : "Open the latest release page on GitHub";
    });
  }

  function hydrate(root) {
    const repos = new Set(
      $$("[data-download]", root)
        .map((btn) => btn.dataset.repo)
        .filter(Boolean)
    );
    repos.forEach(async (repo) => {
      const release = await getLatest(repo);
      applyRelease(root, repo, release);
    });
  }

  function wireImages(root) {
    $$("img[data-img]", root).forEach((img) => {
      if (img.dataset.wired === "1") return;
      img.dataset.wired = "1";
      img.addEventListener(
        "error",
        () => {
          img.src = img.dataset.img === "icon" ? "./assets/img/icon.svg" : "./assets/img/preview.svg";
        },
        { once: true }
      );
    });
  }

  /* ---------------- filter ---------------- */

  function matches(mod) {
    if (state.version !== "all" && !(mod.mcVersions || []).includes(state.version)) return false;
    const query = state.query.trim().toLowerCase();
    if (!query) return true;
    return [
      mod.name,
      mod.tagline,
      mod.description,
      mod.license,
      ...(mod.tags || []),
      ...(mod.loaders || []),
      ...(mod.mcVersions || []),
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);
  }

  /* ---------------- search suggestions ---------------- */

  const suggest = { items: [], active: -1 };

  function subsequence(text, query) {
    let at = 0;
    for (const char of query) {
      at = text.indexOf(char, at);
      if (at === -1) return false;
      at += 1;
    }
    return true;
  }

  // Higher score means a closer match. The list is sorted by this score.
  function matchScore(mod, q) {
    const name = String(mod.name || "").toLowerCase();
    const tagline = String(mod.tagline || "").toLowerCase();
    const tags = (mod.tags || []).map((tag) => String(tag).toLowerCase());
    const rest = [mod.description, mod.license, ...(mod.loaders || []), ...(mod.mcVersions || [])]
      .join(" ")
      .toLowerCase();

    if (name === q) return 100;
    if (name.startsWith(q)) return 90;
    if (name.split(/\s+/).some((word) => word.startsWith(q))) return 80;
    if (name.includes(q)) return 70;
    if (tags.some((tag) => tag.includes(q))) return 55;
    if (tagline.includes(q)) return 45;
    if (name.split(/\s+/).some((word) => subsequence(word, q))) return 30;
    if (tagline.includes(q) || rest.includes(q)) return 20;
    if (subsequence(tagline, q)) return 10;
    return 0;
  }

  function suggestMatches(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return MODS.map((mod) => ({ mod, score: matchScore(mod, q) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || String(a.mod.name).localeCompare(String(b.mod.name)))
      .slice(0, 6)
      .map((entry) => entry.mod);
  }

  function closeSuggest() {
    suggest.items = [];
    suggest.active = -1;
    if (!els.suggest) return;
    els.suggest.hidden = true;
    els.suggest.innerHTML = "";
    els.search.setAttribute("aria-expanded", "false");
    els.search.removeAttribute("aria-activedescendant");
  }

  function openSuggest() {
    if (!els.suggest) return;
    const query = els.search.value;
    const list = suggestMatches(query);
    suggest.items = list;
    suggest.active = -1;

    if (!query.trim()) {
      closeSuggest();
      return;
    }

    els.suggest.innerHTML = list.length
      ? list
          .map(
            (mod, index) => `
        <a class="suggest-item" role="option" id="suggest-${index}" tabindex="-1"
           href="#/mod/${encodeURIComponent(mod.id)}" data-suggest="${index}">
          <img class="suggest-icon" src="${esc(mod.icon || "./assets/img/icon.svg")}"
               alt="" width="32" height="32" loading="lazy" data-img="icon">
          <span class="suggest-text">
            <span class="suggest-name">${esc(mod.name)}</span>
            <span class="suggest-meta">${esc(mod.tagline)}</span>
          </span>
        </a>`
          )
          .join("")
      : `<p class="suggest-empty">No mods match “${esc(query.trim())}”.</p>`;

    els.suggest.hidden = false;
    els.search.setAttribute("aria-expanded", "true");
    wireImages(els.suggest);
  }

  function markSuggestActive(index) {
    suggest.active = index;
    $$(".suggest-item", els.suggest).forEach((item, itemIndex) => {
      const active = itemIndex === index;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
    const current = index >= 0 ? $(`#suggest-${index}`, els.suggest) : null;
    if (current) {
      els.search.setAttribute("aria-activedescendant", current.id);
      current.scrollIntoView({ block: "nearest" });
    } else {
      els.search.removeAttribute("aria-activedescendant");
    }
  }

  function buildFilters() {
    const versions = [...new Set(MODS.flatMap((mod) => mod.mcVersions || []))].sort((a, b) =>
      String(b).localeCompare(String(a), undefined, { numeric: true })
    );

    els.version.insertAdjacentHTML(
      "beforeend",
      versions.map((name) => `<option value="${esc(name)}">${esc(name)}</option>`).join("")
    );
  }

  /* ---------------- meta line ---------------- */

  function metaLine(mod, compactMode) {
    const versions = mod.mcVersions || [];
    const shown = versions.slice(0, compactMode ? 2 : versions.length);
    const rest = versions.length - shown.length;

    const items = [
      ...(mod.loaders || []).map(
        (name) => `<span class="meta-item">${icon.loader}${esc(name)}</span>`
      ),
      ...shown.map((name) => `<span class="meta-item">${esc(name)}</span>`),
      rest > 0
        ? `<span class="meta-item" title="${esc(versions.slice(shown.length).join(", "))}">+${rest}</span>`
        : "",
    ];

    return `<div class="meta-row">${items.join("")}</div>`;
  }

  /* ---------------- creators ---------------- */

  // mod.creators: [{ name, github, role }]. Without it, the site owner is shown.
  function creatorsOf(mod) {
    const list = (Array.isArray(mod.creators) ? mod.creators : []).filter((item) => item && item.name);
    if (list.length) return list;
    return [{ name: SITE.creator, github: USER, role: "Owner" }];
  }

  function authorLine(mod) {
    return creatorsOf(mod)
      .map((creator) => esc(creator.name))
      .join(", ");
  }

  /* ---------------- grid ---------------- */

  function modCard(mod) {
    const id = encodeURIComponent(mod.id);
    const tags = (mod.tags || [])
      .slice(0, 4)
      .map((tag) => `<span class="tag">${esc(tag)}</span>`)
      .join("");

    return `
      <article class="mod-card" data-mod-id="${esc(mod.id)}">
        <div class="card-top">
          <img class="card-icon" src="${esc(mod.icon || "./assets/img/icon.svg")}"
               alt="" width="64" height="64" loading="lazy" data-img="icon">
          <div class="card-head">
            <h3 class="card-title"><a href="#/mod/${id}">${esc(mod.name)}</a></h3>
            <p class="card-author">by ${authorLine(mod)}</p>
            <p class="card-tagline">${esc(mod.tagline)}</p>
          </div>
        </div>
        ${tags ? `<div class="tags">${tags}</div>` : ""}
        ${metaLine(mod, true)}
        <div class="card-actions">
          <a class="btn btn-primary" href="${esc(releasesUrl(mod.githubRepo))}"
             target="_blank" rel="noopener" data-download data-repo="${esc(mod.githubRepo)}">
            ${icon.download} Download Latest
          </a>
          <a class="btn btn-secondary" href="#/mod/${id}">View Details</a>
        </div>
      </article>`;
  }

  function renderGrid() {
    const list = MODS.filter(matches);
    els.grid.innerHTML = list.map(modCard).join("");
    els.grid.hidden = list.length === 0;
    els.empty.hidden = list.length !== 0;
    els.count.textContent = `${list.length} mod${list.length === 1 ? "" : "s"}`;
    wireImages(els.grid);
    hydrate(els.grid);
  }

  /* ---------------- description ---------------- */

  function inline(text) {
    return esc(text)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/&lt;sub&gt;(.*?)&lt;\/sub&gt;/g, '<span class="sub">$1</span>');
  }

  function imageBlock(alt, src) {
    const safe = /^(https?:\/\/|\.{0,2}\/)/i.test(src) ? src : "";
    if (!safe) return "";
    return `<figure class="desc-figure"><img src="${esc(safe)}" alt="${esc(alt)}" loading="lazy" data-img="preview"></figure>`;
  }

  function prose(text) {
    const blocks = String(text || "").replace(/\r\n/g, "\n").trim().split(/\n{2,}/);
    return blocks
      .map((block) => {
        const lines = block.split("\n").filter((line) => line.trim() !== "");
        if (!lines.length) return "";

        const image = lines[0].trim().match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
        if (image) {
          const figure = imageBlock(image[1], image[2]);
          return lines.length > 1 ? figure + prose(lines.slice(1).join("\n")) : figure;
        }

        if (lines.length === 1 && /^-{3,}$/.test(lines[0].trim())) return "<hr>";

        if (lines[0].startsWith("### ")) {
          const heading = `<h3>${inline(lines[0].slice(4))}</h3>`;
          return lines.length > 1 ? heading + prose(lines.slice(1).join("\n")) : heading;
        }

        if (lines[0].startsWith("## ")) {
          const heading = `<h2>${inline(lines[0].slice(3))}</h2>`;
          return lines.length > 1 ? heading + prose(lines.slice(1).join("\n")) : heading;
        }
        if (lines.every((line) => /^[-*]\s+/.test(line))) {
          return `<ul>${lines
            .map((line) => `<li>${inline(line.replace(/^[-*]\s+/, ""))}</li>`)
            .join("")}</ul>`;
        }
        if (lines.every((line) => /^\d+[.)]\s+/.test(line))) {
          return `<ol>${lines
            .map((line) => `<li>${inline(line.replace(/^\d+[.)]\s+/, ""))}</li>`)
            .join("")}</ol>`;
        }
        return `<p>${inline(lines.join(" "))}</p>`;
      })
      .join("\n");
  }

  /* ---------------- detail view ---------------- */

  function sidebar(mod) {
    const repo = mod.githubRepo;
    const versions = (mod.mcVersions || []).map((v) => `<span class="chip">${esc(v)}</span>`).join("");
    const platforms = (mod.loaders || [])
      .map((name) => `<p class="platform">${icon.loader}${esc(name)}</p>`)
      .join("");
    const tags = (mod.tags || []).map((tag) => `<span class="chip">${esc(tag)}</span>`).join("");

    return `
      <aside class="sidebar">
        <section class="side-card">
          <h2 class="side-title">Compatibility</h2>
          <p class="side-label">Minecraft: Java Edition</p>
          <div class="chips">${versions}</div>
          <p class="side-label">Platforms</p>
          ${platforms}
        </section>

        <section class="side-card">
          <h2 class="side-title">Links</h2>
          <ul class="side-list">
            <li><a href="${esc(repoUrl(repo))}" target="_blank" rel="noopener">${icon.code}<span>View source</span>${icon.external}</a></li>
            <li><a href="${esc(repoUrl(repo))}/releases" target="_blank" rel="noopener">${icon.tag}<span>Releases</span>${icon.external}</a></li>
            <li><a href="${esc(repoUrl(repo))}/issues" target="_blank" rel="noopener">${icon.issue}<span>Report issues</span>${icon.external}</a></li>
          </ul>
        </section>

        ${tags ? `<section class="side-card"><h2 class="side-title">Tags</h2><div class="chips">${tags}</div></section>` : ""}

        <section class="side-card">
          <h2 class="side-title">Creators</h2>
          <div class="creators">
            ${creatorsOf(mod)
              .map((creator) => {
                const handle = creator.github || USER;
                return `
            <a class="creator" href="https://github.com/${esc(handle)}" target="_blank" rel="noopener">
              <img src="https://github.com/${esc(handle)}.png?size=60" alt="" width="30" height="30" loading="lazy" data-img="icon">
              <span>
                <span class="creator-name">${esc(creator.name)}</span><br>
                <span class="creator-role">${esc(creator.role || "Creator")}</span>
              </span>
            </a>`;
              })
              .join("")}
          </div>
        </section>

        <section class="side-card">
          <h2 class="side-title">Details</h2>
          <div class="detail-rows">
            <p class="detail-row">${icon.license}<span>Licensed <span class="value">${esc(mod.license || "—")}</span></span></p>
            <p class="detail-row">${icon.calendar}<span>Updated <span class="value" data-gh="updated" data-repo="${esc(repo)}">—</span></span></p>
          </div>
        </section>
      </aside>`;
  }

  function galleryPanel(mod) {
    const gallery = Array.isArray(mod.gallery) ? mod.gallery.filter(Boolean) : [];
    const images = gallery.length ? gallery : mod.previewImage ? [mod.previewImage] : [];
    if (!images.length) {
      return `<h2 class="panel-title">Gallery</h2><p class="hint">No images yet. Add them to the <code>gallery</code> array in mods.js.</p>`;
    }
    return `
      <h2 class="panel-title">Gallery</h2>
      <div class="gallery-grid">
        ${images
          .map(
            (src, index) => `
          <a href="${esc(src)}" target="_blank" rel="noopener" aria-label="Open image ${index + 1}">
            <img src="${esc(src)}" alt="${esc(mod.name)} image ${index + 1}" loading="lazy" data-img="preview">
          </a>`
          )
          .join("")}
      </div>`;
  }

  function renderDetail(mod) {
    const repo = mod.githubRepo;

    els.detailView.innerHTML = `
      <a class="back-link" href="#/">${icon.arrowLeft} Back to Mods</a>

      <header class="project-header">
        <img class="project-icon" src="${esc(mod.icon || "./assets/img/icon.svg")}"
             alt="" width="90" height="90" data-img="icon">
        <div class="project-head-main">
          <h1 class="project-title">${esc(mod.name)}</h1>
          <p class="project-tagline">${esc(mod.tagline)}</p>
          <div class="project-stats">
            ${(mod.loaders || []).map((name, index) => `${index ? '<span class="dot">·</span>' : ""}<span class="stat">${esc(name)}</span>`).join("")}
            ${mod.license ? `<span class="dot">·</span><span class="chip">${esc(mod.license)}</span>` : ""}
          </div>
        </div>
        <div class="project-actions">
          <a class="btn btn-primary" href="${esc(releasesUrl(repo))}" target="_blank" rel="noopener"
             data-download data-repo="${esc(repo)}">${icon.download} Download Latest</a>
        </div>
      </header>

      <nav class="tabs" role="tablist" aria-label="Mod sections">
        <button class="tab" role="tab" type="button" id="tab-description"
                aria-controls="panel-description" aria-selected="true">Description</button>
        <button class="tab" role="tab" type="button" id="tab-gallery"
                aria-controls="panel-gallery" aria-selected="false">Gallery</button>
        <button class="tab" role="tab" type="button" id="tab-versions"
                aria-controls="panel-versions" aria-selected="false">Versions</button>
      </nav>

      <div class="project-layout">
        <div class="project-main">
          <article class="panel" id="panel-description" role="tabpanel" aria-labelledby="tab-description">
            <h2 class="panel-title">${esc(mod.name)}</h2>
            <div class="prose">${prose(mod.description)}</div>
          </article>

          <article class="panel" id="panel-gallery" role="tabpanel" aria-labelledby="tab-gallery" hidden>
            ${galleryPanel(mod)}
          </article>

          <article class="panel" id="panel-versions" role="tabpanel" aria-labelledby="tab-versions" hidden>
            <h2 class="panel-title">Versions</h2>
            <p class="hint">Loading releases…</p>
          </article>
        </div>
        ${sidebar(mod)}
      </div>`;

    wireImages(els.detailView);
    hydrate(els.detailView);
    wireTabs(mod);
  }

  function versionRow(release) {
    const meta = [fmtDate(release.publishedAt), release.jarName || "no .jar file"];
    return `
      <div class="version-row">
        <div>
          <div class="version-name">
            ${esc(release.tag || release.name)}
            ${release.prerelease ? '<span class="chip">beta</span>' : ""}
          </div>
          <p class="version-meta">${meta.map(esc).join(" · ")}</p>
        </div>
        <a class="btn btn-primary btn-sm" href="${esc(release.jarUrl || release.htmlUrl)}"
           target="_blank" rel="noopener">Download</a>
      </div>`;
  }

  async function loadVersions(mod) {
    const panel = $("#panel-versions", els.detailView);
    if (!panel || panel.dataset.loaded === "1") return;
    panel.dataset.loaded = "1";

    const releases = await getReleases(mod.githubRepo);
    if (!releases.length) {
      panel.innerHTML = `
        <h2 class="panel-title">Versions</h2>
        <p class="hint">No releases found.
          <a href="${esc(repoUrl(mod.githubRepo))}/releases" target="_blank" rel="noopener">Open the releases page on GitHub</a>.
        </p>`;
      return;
    }
    panel.innerHTML = `<h2 class="panel-title">Versions</h2>${releases.map(versionRow).join("")}`;
  }

  function wireTabs(mod) {
    const tabs = $$(".tab", els.detailView);
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((other) => {
          const selected = other === tab;
          other.setAttribute("aria-selected", String(selected));
          const panel = document.getElementById(other.getAttribute("aria-controls"));
          if (panel) panel.hidden = !selected;
        });
        if (tab.id === "tab-versions") loadVersions(mod);
      });
    });
  }

  /* ---------------- routing ---------------- */

  function modById(id) {
    return MODS.find((mod) => mod.id === id);
  }

  function showGrid() {
    els.detailView.hidden = true;
    els.detailView.innerHTML = "";
    els.gridView.hidden = false;
    document.title = SITE.siteName;
    renderGrid();
    window.scrollTo(0, 0);
  }

  function showDetail(mod) {
    els.gridView.hidden = true;
    els.detailView.hidden = false;
    document.title = `${mod.name} · ${SITE.siteName}`;
    renderDetail(mod);
    window.scrollTo(0, 0);
  }

  function route() {
    closeSuggest();
    const raw = location.hash.replace(/^#\/?/, "");
    const match = raw.match(/^mod\/([^/?#]+)/);
    if (match) {
      const mod = modById(decodeURIComponent(match[1]));
      if (mod) {
        showDetail(mod);
        return;
      }
    }
    showGrid();
  }

  /* ---------------- init ---------------- */

  let searchTimer;

  function init() {
    if (!MODS.length) {
      els.grid.innerHTML = `<p class="empty-state">No mods yet. Add one to <code>assets/js/mods.js</code>.</p>`;
      return;
    }

    buildFilters();
    $("#year").textContent = new Date().getFullYear();
    $$("[data-github-profile]").forEach((link) => {
      link.href = `https://github.com/${USER}`;
    });

    els.search.addEventListener("input", () => {
      clearTimeout(searchTimer);
      openSuggest();
      searchTimer = setTimeout(() => {
        state.query = els.search.value;
        renderGrid();
      }, 120);
    });

    els.search.addEventListener("focus", () => {
      if (els.search.value.trim()) openSuggest();
    });

    els.search.addEventListener("keydown", (event) => {
      const count = suggest.items.length;

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (els.suggest.hidden) openSuggest();
        if (!suggest.items.length) return;
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        markSuggestActive((suggest.active + step + count) % count);
        return;
      }

      if (event.key === "Enter" && suggest.active >= 0) {
        const item = suggest.items[suggest.active];
        if (item) {
          event.preventDefault();
          closeSuggest();
          location.hash = `#/mod/${encodeURIComponent(item.id)}`;
        }
        return;
      }

      if (event.key === "Escape" && !els.suggest.hidden) {
        event.preventDefault();
        closeSuggest();
      }
    });

    els.suggest.addEventListener("click", () => closeSuggest());

    document.addEventListener("pointerdown", (event) => {
      if (!event.target.closest(".search")) closeSuggest();
    });

    els.version.addEventListener("change", () => {
      state.version = els.version.value;
      renderGrid();
    });

    els.grid.addEventListener("click", (event) => {
      if (event.target.closest("a, button")) return;
      const card = event.target.closest(".mod-card");
      if (!card) return;
      location.hash = `#/mod/${encodeURIComponent(card.dataset.modId)}`;
    });

    const dialog = $("#installDialog");
    $$("[data-open-install]").forEach((btn) => {
      btn.addEventListener("click", () => dialog.showModal());
    });
    $$("[data-close-install]").forEach((btn) => {
      btn.addEventListener("click", () => dialog.close());
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    window.addEventListener("hashchange", route);
    route();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
