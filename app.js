(function () {
  "use strict";

  const DATA = window.BOOKMARKS;

  const main = document.getElementById("main");
  const nav = document.getElementById("nav");
  const sidebar = document.getElementById("sidebar");
  const scrim = document.getElementById("scrim");
  const searchInput = document.getElementById("search");
  const searchClear = document.getElementById("search-clear");
  const sidebarFoot = document.getElementById("sidebar-foot");
  const topbarTitle = document.getElementById("topbar-title");
  const menuBtn = document.getElementById("menu-btn");
  const topbarSearch = document.getElementById("topbar-search");
  const drawerQuery = window.matchMedia("(max-width: 960px)");

  const ICONS = {
    folder: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6l2 2h7.4A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
    inbox: '<path d="M4 13.5 6.2 5.8A2 2 0 0 1 8.1 4.5h7.8a2 2 0 0 1 1.9 1.3L20 13.5"/><path d="M4 13.5h4.5l1 2.5h5l1-2.5H20V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z"/>'
  };

  function ic(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + "</svg>";
  }

  if (!DATA || !Array.isArray(DATA.folders)) {
    main.innerHTML = '<div class="empty" style="margin-top:28px"><span class="empty-ico">' + ic("inbox") + '</span><h3>No bookmark data</h3><p>bookmarks.js is missing. Run <b>python build.py</b> in the website folder.</p></div>';
    return;
  }

  /* ---------- Data index ---------- */

  const byId = new Map();
  const trailOf = new Map();

  function indexFolder(folder, trail) {
    byId.set(folder.id, folder);
    const ownTrail = trail.concat(folder.id);
    trailOf.set(folder.id, ownTrail);
    folder.folders.forEach(function (child) {
      indexFolder(child, ownTrail);
    });
  }
  DATA.folders.forEach(function (folder) {
    indexFolder(folder, []);
  });

  const allLinks = [];
  function collect(folder, path) {
    const ownPath = path.concat(folder.name);
    folder.links.forEach(function (link) {
      allLinks.push({ link: link, path: ownPath });
    });
    folder.folders.forEach(function (child) {
      collect(child, ownPath);
    });
  }
  DATA.folders.forEach(function (folder) {
    collect(folder, []);
  });
  (DATA.otherLinks || []).forEach(function (link) {
    allLinks.push({ link: link, path: [] });
  });

  const totalLinks = allLinks.length;
  const totalFolders = DATA.totalFolders || DATA.folders.length;

  /* ---------- Helpers ---------- */

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function domainOf(url) {
    try {
      return new URL(url).hostname.replace(/^www\./i, "") || url;
    } catch (err) {
      return url;
    }
  }

  function hueOf(text) {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    }
    return hash % 360;
  }

  function formatDate(iso) {
    if (!iso) return "";
    const date = new Date(iso + "T00:00:00");
    if (isNaN(date.getTime())) return iso;
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  function plural(count, word) {
    return count + " " + word + (count === 1 ? "" : "s");
  }

  /* ---------- Cards ---------- */

  function faviconHtml(link) {
    const domain = domainOf(link.url);
    const letter = (domain.replace(/^www\./i, "")[0] || "?").toUpperCase();
    const fallback = '<span class="letter" style="background:hsl(' + hueOf(domain) + ',55%,52%)">' + esc(letter) + "</span>";
    if (link.icon) {
      return '<span class="favicon"><img src="' + esc(link.icon) + '" alt="" width="18" height="18" loading="lazy" onerror="this.parentElement.classList.add(\'no-icon\');this.remove()">' + fallback + "</span>";
    }
    return '<span class="favicon no-icon">' + fallback + "</span>";
  }

  function linkCard(link, pathLabel) {
    return '<a class="link-card" href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer" title="' + esc(link.title) + '">' +
      faviconHtml(link) +
      '<span class="link-body">' +
        '<span class="link-title">' + esc(link.title) + "</span>" +
        '<span class="link-meta-row">' +
          '<span class="link-domain">' + esc(domainOf(link.url)) + "</span>" +
          (link.suggested ? '<span class="link-tag">Suggested</span>' : "") +
        "</span>" +
        (pathLabel ? '<span class="link-path">' + esc(pathLabel) + "</span>" : "") +
      "</span>" +
    "</a>";
  }

  function folderCard(folder) {
    const meta = [plural(folder.total, "bookmark")];
    if (folder.suggested) meta.push(folder.suggested + " suggested");
    if (folder.folders.length) meta.push(plural(folder.folders.length, "folder"));
    const chips = folder.folders.slice(0, 4).map(function (sub) {
      return '<span class="chip">' + esc(sub.name) + "<b>" + sub.total + "</b></span>";
    }).join("");
    const more = folder.folders.length > 4
      ? '<span class="chip chip-more">+' + (folder.folders.length - 4) + " more</span>"
      : "";
    return '<a class="folder-card" href="#/folder/' + folder.id + '">' +
      '<span class="fc-row">' +
        '<span class="folder-ico">' + ic("folder") + "</span>" +
        '<span class="fc-text">' +
          '<span class="folder-name">' + esc(folder.name) + "</span>" +
          '<span class="folder-meta">' + meta.join(" · ") + "</span>" +
        "</span>" +
      "</span>" +
      (folder.about ? '<span class="folder-desc">' + esc(folder.about) + "</span>" : "") +
      (chips ? '<span class="folder-subs">' + chips + more + "</span>" : "") +
    "</a>";
  }

  function sectionTitle(label, count) {
    return '<h2 class="section-title">' + esc(label) + '<span class="count-pill">' + count + "</span></h2>";
  }

  /* ---------- Views ---------- */

  function renderHome() {
    document.title = "Bookmarks";
    let html = '<header class="page-head">' +
      '<h1 class="page-title">All bookmarks</h1>' +
      '<p class="page-meta">' + totalLinks + " bookmarks · " + totalFolders + " categories · Built " + esc(formatDate(DATA.built)) + "</p>" +
    "</header>";

    html += '<section class="section">' + sectionTitle("Folders", DATA.folders.length) +
      '<div class="folder-grid">' + DATA.folders.map(folderCard).join("") + "</div>" +
    "</section>";

    if (DATA.otherLinks && DATA.otherLinks.length) {
      html += '<section class="section">' + sectionTitle("Other bookmarks", DATA.otherLinks.length) +
        '<div class="link-grid">' + DATA.otherLinks.map(function (link) { return linkCard(link, ""); }).join("") + "</div>" +
      "</section>";
    }
    main.innerHTML = html;
  }

  function renderFolder(folder) {
    document.title = folder.name + " · Bookmarks";

    const trail = trailOf.get(folder.id).map(function (id) { return byId.get(id); });
    const crumbs = ['<a href="#/">All bookmarks</a>'];
    trail.forEach(function (item, i) {
      crumbs.push('<span class="sep">›</span>');
      crumbs.push(i === trail.length - 1
        ? '<span class="cur">' + esc(item.name) + "</span>"
        : '<a href="#/folder/' + item.id + '">' + esc(item.name) + "</a>");
    });

    const meta = [plural(folder.total, "bookmark")];
    if (folder.suggested) meta.push(folder.suggested + " suggested");
    if (folder.folders.length) meta.push(plural(folder.folders.length, "subfolder"));

    let html = '<header class="page-head">' +
      '<nav class="crumbs" aria-label="Breadcrumb">' + crumbs.join("") + "</nav>" +
      '<h1 class="page-title">' + esc(folder.name) + "</h1>" +
      '<p class="page-meta">' + meta.join(" · ") + "</p>" +
      (folder.about ? '<p class="page-about">' + esc(folder.about) + "</p>" : "") +
    "</header>";

    if (folder.folders.length) {
      html += '<section class="section">' + sectionTitle("Folders", folder.folders.length) +
        '<div class="folder-grid">' + folder.folders.map(folderCard).join("") + "</div>" +
      "</section>";
    }
    if (folder.links.length) {
      html += '<section class="section">' + sectionTitle("Links", folder.links.length) +
        '<div class="link-grid">' + folder.links.map(function (link) { return linkCard(link, ""); }).join("") + "</div>" +
      "</section>";
    }
    if (!folder.folders.length && !folder.links.length) {
      html += '<div class="empty" style="margin-top:28px"><span class="empty-ico">' + ic("inbox") + "</span>" +
        "<h3>This folder is empty</h3>" +
        "<p>Add bookmarks to “" + esc(folder.name) + "” in Chrome, then run <b>python build.py</b> to update this site.</p></div>";
    }
    main.innerHTML = html;
  }

  function renderSearch() {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const results = allLinks.filter(function (item) {
      const hay = (item.link.title + " " + item.link.url + " " + item.path.join(" ")).toLowerCase();
      return terms.every(function (term) { return hay.indexOf(term) !== -1; });
    });

    document.title = "Search: " + query + " · Bookmarks";
    let html = '<header class="page-head">' +
      '<h1 class="page-title">Search</h1>' +
      '<p class="page-meta">' + plural(results.length, "result") + " for “" + esc(query) + "”</p>" +
    "</header>";

    if (results.length) {
      html += '<section class="section"><div class="link-grid">' + results.map(function (item) {
        return linkCard(item.link, item.path.length ? item.path.join(" › ") : "Other bookmarks");
      }).join("") + "</div></section>";
    } else {
      html += '<div class="empty" style="margin-top:28px"><span class="empty-ico">' + ic("search") + "</span>" +
        "<h3>No bookmarks found</h3>" +
        "<p>Nothing matches “" + esc(query) + "”. Try a shorter word, or the name of a site.</p></div>";
    }
    main.innerHTML = html;
  }

  /* ---------- Sidebar ---------- */

  function navGroup(folder) {
    const hasSubs = folder.folders.length > 0;
    const toggle = hasSubs
      ? '<button class="chev" type="button" aria-label="Show or hide subfolders" aria-expanded="true">' + ic("chevron") + "</button>"
      : '<span class="chev-spacer" aria-hidden="true"></span>';
    return '<div class="nav-group open">' +
      '<div class="nav-item" data-id="' + folder.id + '">' + toggle +
        '<a class="nav-link" href="#/folder/' + folder.id + '"><span class="nav-name">' + esc(folder.name) + '</span><span class="badge">' + folder.total + "</span></a>" +
      "</div>" +
      (hasSubs ? '<div class="nav-children">' + folder.folders.map(navGroup).join("") + "</div>" : "") +
    "</div>";
  }

  function buildNav() {
    nav.innerHTML = '<a class="nav-all" href="#/"><span class="nav-ico">' + ic("grid") + '</span><span class="nav-name">All bookmarks</span><span class="badge">' + totalLinks + "</span></a>" +
      '<div class="nav-title">Folders</div>' +
      DATA.folders.map(navGroup).join("");
  }

  function updateNavActive() {
    nav.querySelectorAll(".active").forEach(function (el) { el.classList.remove("active"); });

    if (currentFolder === "home") {
      const all = nav.querySelector(".nav-all");
      if (all) all.classList.add("active");
      return;
    }
    const item = nav.querySelector('.nav-item[data-id="' + currentFolder + '"]');
    if (!item) return;
    if (!query) {
      item.classList.add("active");
      let group = item.closest(".nav-group");
      while (group) {
        group.classList.add("open");
        const chev = group.querySelector(":scope > .nav-item > .chev");
        if (chev) chev.setAttribute("aria-expanded", "true");
        const parent = group.parentElement;
        group = parent && parent.classList.contains("nav-children") ? parent.parentElement : null;
      }
      const itemRect = item.getBoundingClientRect();
      const navRect = nav.getBoundingClientRect();
      if (itemRect.top < navRect.top) nav.scrollTop -= navRect.top - itemRect.top + 8;
      else if (itemRect.bottom > navRect.bottom) nav.scrollTop += itemRect.bottom - navRect.bottom + 8;
    }
  }

  /* ---------- State and routing ---------- */

  let query = "";
  let currentFolder = readRoute();

  function readRoute() {
    const match = location.hash.match(/^#\/folder\/(\d+)$/);
    if (match) {
      const id = Number(match[1]);
      if (byId.has(id)) return id;
    }
    return "home";
  }

  function updateTopbarTitle() {
    let text = "Bookmarks";
    if (query) text = "Search";
    else if (currentFolder !== "home") text = byId.get(currentFolder).name;
    topbarTitle.textContent = text;
  }

  function render() {
    updateNavActive();
    if (query) renderSearch();
    else if (currentFolder === "home") renderHome();
    else renderFolder(byId.get(currentFolder));
    updateTopbarTitle();
  }

  /* ---------- Search box ---------- */

  function clearSearch(refocus) {
    searchInput.value = "";
    query = "";
    searchClear.hidden = true;
    if (refocus) searchInput.focus();
  }

  searchInput.addEventListener("input", function () {
    query = searchInput.value.trim();
    searchClear.hidden = searchInput.value.length === 0;
    render();
  });

  searchClear.addEventListener("click", function () {
    clearSearch(true);
    render();
  });

  searchInput.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    if (searchInput.value) {
      clearSearch(false);
      render();
    }
    searchInput.blur();
    if (isDrawerMode()) closeDrawer();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && sidebar.classList.contains("open")) {
      closeDrawer();
      return;
    }
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    const tag = target && target.tagName ? target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || (target && target.isContentEditable)) return;
    event.preventDefault();
    if (isDrawerMode()) openDrawer();
    searchInput.focus();
    searchInput.select();
  });

  /* ---------- Sidebar clicks ---------- */

  nav.addEventListener("click", function (event) {
    const chev = event.target.closest(".chev");
    if (chev) {
      const group = chev.closest(".nav-group");
      const isOpen = group.classList.toggle("open");
      chev.setAttribute("aria-expanded", isOpen ? "true" : "false");
      return;
    }
    const link = event.target.closest(".nav-link, .nav-all");
    if (!link) return;
    if (query) {
      clearSearch(false);
      render();
    }
    if (isDrawerMode()) closeDrawer();
  });

  /* ---------- Drawer (small screens) ---------- */

  function isDrawerMode() {
    return drawerQuery.matches;
  }

  function openDrawer() {
    sidebar.classList.add("open");
    scrim.classList.add("show");
    document.body.classList.add("drawer-open");
  }

  function closeDrawer() {
    sidebar.classList.remove("open");
    scrim.classList.remove("show");
    document.body.classList.remove("drawer-open");
  }

  menuBtn.addEventListener("click", openDrawer);
  topbarSearch.addEventListener("click", function () {
    openDrawer();
    searchInput.focus();
  });
  scrim.addEventListener("click", closeDrawer);
  drawerQuery.addEventListener("change", closeDrawer);

  /* ---------- Routing events ---------- */

  window.addEventListener("hashchange", function () {
    currentFolder = readRoute();
    if (query) clearSearch(false);
    render();
    closeDrawer();
    window.scrollTo(0, 0);
  });

  /* ---------- Start ---------- */

  sidebarFoot.innerHTML = totalLinks + " bookmarks · " + totalFolders + " categories<br>Built " + esc(formatDate(DATA.built));
  buildNav();
  render();
})();
