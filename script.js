// Background wave (like water / a flag in the wind). 0 = off. Bigger number = bigger waves (try 10 to 40).
var WAVE_STRENGTH = 14;

// Only these anime are shown. Add a name here later to bring another one back.
var SHOW_ANIME = ["Naruto", "One Piece"];
(function () {
  for (var i = CLIPS.length - 1; i >= 0; i--) {
    if (CLIPS[i].section === "Anime" && SHOW_ANIME.indexOf(CLIPS[i].series) === -1) CLIPS.splice(i, 1);
  }
  for (var j = ANIME_META.length - 1; j >= 0; j--) {
    if (SHOW_ANIME.indexOf(ANIME_META[j].name) === -1) ANIME_META.splice(j, 1);
  }
})();

// Only these characters are shown inside each anime (an anime not listed shows all of its characters).
// To bring a character back, add the exact name to the list.
var SHOW_CHARACTERS = {
  "Naruto": ["Naruto Uzumaki", "Hinata Hyuga", "Hiruzen Sarutobi", "Konohamaru Sarutobi", "Ebisu", "Sakura Haruno",
    "Sai", "Sasuke Uchiha", "Pain (Nagato)", "Shikamaru Nara", "Tsunade Senju", "Jiraiya", "Kakashi Hatake", "Rock Lee",
    "Might Guy", "Orochimaru", "Minato Namikaze", "Obito Uchiha", "Madara Uchiha", "Konan", "Zetsu"]
};
(function () {
  for (var i = CLIPS.length - 1; i >= 0; i--) {
    var list = SHOW_CHARACTERS[CLIPS[i].series];
    if (CLIPS[i].section === "Anime" && list && list.indexOf(CLIPS[i].title) === -1) CLIPS.splice(i, 1);
  }
})();

(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  var topNav = $("topNav");
  var navSlider = $("navSlider");
  var searchEl = $("search");
  var stageBody = $("stageBody");
  var subStage = $("subStage");
  var welcomeSection = $("welcomeSection");
  var crumbBar = $("crumbBar");
  var backBtn = $("backBtn");
  var crumbPath = $("crumbPath");
  var qualityFilters = $("qualityFilters");

  var spotlightSection = $("spotlightSection");
  var spotArt = $("spotArt");
  var spotEyebrow = $("spotEyebrow");
  var spotTitle = $("spotTitle");
  var spotSubtitle = $("spotSubtitle");
  var dockTabsWrap = $("dockTabsWrap");
  var subTabs = $("subTabs");
  var subSlider = $("subSlider");

  var animeCatalog = $("animeCatalog");
  var animeLibSub = $("animeLibSub");
  var allAnimeCount = $("allAnimeCount");
  var animeSortBar = $("animeSortBar");
  var sortSlider = $("sortSlider");
  var alphaBar = $("alphaBar");
  var alphaSlider = $("alphaSlider");
  var allAnimeGrid = $("allAnimeGrid");
  var animeEmpty = $("animeEmpty");

  var collectionsSection = $("collectionsSection");
  var collectionsCount = $("collectionsCount");
  var movieControls = $("movieControls");
  var movieSortBar = $("movieSortBar");
  var movieSortSlider = $("movieSortSlider");
  var movieAlphaBar = $("movieAlphaBar");
  var movieAlphaSlider = $("movieAlphaSlider");
  var collectionsGrid = $("collectionsGrid");
  var movieEmpty = $("movieEmpty");

  var gridSection = $("gridSection");
  var gridTitle = $("gridTitle");
  var countEl = $("count");
  var grid = $("grid");
  var emptyEl = $("empty");

  var MAIN_SECTIONS = ["Home", "Anime", "Movie", "Others"];
  var COMBO = "Flowframes-Vocals-Manga";
  var COMBO_SUBS = ["Flow Frames", "Twixtors", "Manga Panels", "Vocals"];
  var ANIME_SUBS = [COMBO, "Intro for Edit"];
  function animeSubMatch(c, sub) {
    return c.section === "Anime" && (sub === COMBO ? COMBO_SUBS.indexOf(c.sub) !== -1 : c.sub === sub);
  }
  var MOVIE_SUBS = ["All", "Scenes", "Cuts"];
  var SORT_OPTIONS = [
    { id: "az", label: "Sort A-Z" },
    { id: "za", label: "Sort Z-A" },
    { id: "pop", label: "Sort by Popularity" }
  ];
  var ALPHABETS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  var state = {
    section: "Home",
    animeSub: COMBO,
    animeSeries: null,
    animeChar: null,
    animeSort: "az",
    animeLetter: "ALL",
    movieId: null,
    movieType: "All",
    movieSort: "az",
    movieLetter: "ALL",
    quality: "All",
    sort: "default",
    query: ""
  };

  var navButtons = {};
  var activeSubKey = "";
  var subButtons = {};
  var animeSortButtons = {};
  var animeAlphaButtons = {};
  var movieSortButtons = {};
  var movieAlphaButtons = {};
  var fadeTimers = { main: null, sub: null, animeGrid: null, movieGrid: null };

  $("siteName").textContent = SITE.name;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function isRealLink(url) { return /^https?:\/\//i.test(url || ""); }

  function linkLabel(url) {
    var u = (url || "").toLowerCase();
    if (u.indexOf("drive.google.com") !== -1 || u.indexOf("docs.google.com") !== -1) return "Drive Link";
    if (u.indexOf("mega.nz") !== -1 || u.indexOf("mega.io") !== -1) return "Mega Link";
    return "Open Link";
  }

  function initials(name) {
    var parts = (name || "AC").trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function addThumb(parent, src, alt, fallbackChar) {
    parent.textContent = "";
    var ph = el("div", "ph", fallbackChar || "▶");
    parent.appendChild(ph);
    if (src) {
      var img = document.createElement("img");
      img.alt = alt || "";
      img.loading = "lazy";
      img.addEventListener("load", function () { ph.style.display = "none"; });
      img.addEventListener("error", function () { img.remove(); });
      img.src = src;
      parent.appendChild(img);
    }
  }

  function addPosterVisual(frame, src, title, hint) {
    frame.textContent = "";
    var ph = el("div", "poster-ph");
    ph.appendChild(el("div", "poster-ph-mono", initials(title)));
    if (hint) ph.appendChild(el("span", "poster-ph-hint", hint));
    frame.appendChild(ph);
    if (src) {
      var img = document.createElement("img");
      img.alt = title || "";
      img.loading = "lazy";
      img.addEventListener("load", function () { ph.style.display = "none"; });
      img.addEventListener("error", function () { img.remove(); });
      img.src = src;
      frame.appendChild(img);
    }
  }

  function positionSlider(sliderEl, activeBtn) {
    if (!sliderEl || !activeBtn) return;
    requestAnimationFrame(function () {
      sliderEl.style.width = activeBtn.offsetWidth + "px";
      sliderEl.style.transform = "translateX(" + activeBtn.offsetLeft + "px)";
    });
  }

  function position2DSlider(sliderEl, activeBtn) {
    if (!sliderEl || !activeBtn) return;
    requestAnimationFrame(function () {
      sliderEl.style.width = activeBtn.offsetWidth + "px";
      sliderEl.style.height = activeBtn.offsetHeight + "px";
      sliderEl.style.transform = "translate(" + activeBtn.offsetLeft + "px, " + activeBtn.offsetTop + "px)";
    });
  }

  // Smooth 0.5-second downward fade-out & fade-in
  function runFade(targetEl, timerKey, updateFn) {
    if (fadeTimers[timerKey]) {
      clearTimeout(fadeTimers[timerKey]);
      fadeTimers[timerKey] = null;
    }
    targetEl.classList.remove("prep-in");
    targetEl.classList.add("fading-out");
    fadeTimers[timerKey] = setTimeout(function () {
      updateFn();
      targetEl.classList.remove("fading-out");
      targetEl.classList.add("prep-in");
      void targetEl.offsetWidth;
      requestAnimationFrame(function () {
        targetEl.classList.remove("prep-in");
      });
      fadeTimers[timerKey] = null;
    }, 300);
  }

  function fadeMain(updateFn) { updateBackground(state.query.length > 0); runFade(stageBody, "main", updateFn); }
  function fadeSub(updateFn) { runFade(subStage, "sub", updateFn); }
  // Fades only a results grid (used by A-Z letters and Sort tabs) so the controls stay still
  function fadeGrid(gridEl, key, updateFn) {
    gridEl.classList.add("stage-body");
    runFade(gridEl, key, updateFn);
  }

  function initTopNav() {
    MAIN_SECTIONS.forEach(function (sec) {
      var b = el("button", "top-link" + (state.section === sec ? " active" : ""), sec);
      b.type = "button";
      b.addEventListener("click", function () {
        if (state.section === sec && !state.animeSeries && !state.movieId && !state.query) return;
        state.section = sec;
        state.animeSeries = null;
        state.movieId = null;
        state.movieType = "All";
        state.quality = "All";
        state.animeLetter = "ALL";
        state.movieLetter = "ALL";
        if (state.query) {
          searchEl.value = "";
          state.query = "";
        }
        syncTopNav();
        fadeMain(function () { render(); });
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      topNav.appendChild(b);
      navButtons[sec] = b;
    });
    positionSlider(navSlider, navButtons[state.section]);
  }

  function syncTopNav() {
    MAIN_SECTIONS.forEach(function (sec) {
      navButtons[sec].classList.toggle("active", state.section === sec);
    });
    positionSlider(navSlider, navButtons[state.section]);
  }

  function initSortBar(containerEl, btnMap, getActive, onChange) {
    SORT_OPTIONS.forEach(function (opt) {
      var b = el("button", "sort-tab" + (getActive() === opt.id ? " active" : ""), opt.label);
      b.type = "button";
      b.addEventListener("click", function () {
        if (getActive() === opt.id) return;
        onChange(opt.id);
      });
      containerEl.appendChild(b);
      btnMap[opt.id] = b;
    });
  }

  function syncSortBar(sliderEl, btnMap, activeId) {
    SORT_OPTIONS.forEach(function (opt) {
      if (btnMap[opt.id]) btnMap[opt.id].classList.toggle("active", activeId === opt.id);
    });
    positionSlider(sliderEl, btnMap[activeId]);
  }

  function initAlphaBar(containerEl, btnMap, getActive, onChange) {
    var keys = ["ALL"].concat(ALPHABETS);
    keys.forEach(function (key) {
      var label = key === "ALL" ? "All" : key;
      var btn = el("button", "alpha-btn" + (getActive() === key ? " active" : ""), label);
      btn.type = "button";
      btn.addEventListener("click", function () {
        if (getActive() === key) return;
        onChange(key);
      });
      containerEl.appendChild(btn);
      btnMap[key] = btn;
    });
  }

  function syncAlphaBar(sliderEl, btnMap, activeKey, letterHasItems) {
    var keys = ["ALL"].concat(ALPHABETS);
    keys.forEach(function (key) {
      var btn = btnMap[key];
      if (!btn) return;
      btn.classList.toggle("active", activeKey === key);
      if (letterHasItems) {
        var has = key === "ALL" ? true : Boolean(letterHasItems[key]);
        btn.classList.toggle("has-items", has);
        btn.classList.toggle("empty-letter", !has);
      }
    });
    position2DSlider(sliderEl, btnMap[activeKey]);
  }

  // Embedded iOS sliding tabs inside .spot-dock (Anime: Flow Frames | Vocals | Manga Panels, Movie: All | Scenes | Cuts)
  function ensureDockTabs(groupKey, labels, activeLabel, onSelect) {
    dockTabsWrap.hidden = false;
    if (activeSubKey !== groupKey) {
      activeSubKey = groupKey;
      subButtons = {};
      Array.prototype.slice.call(subTabs.children).forEach(function (child) {
        if (child !== subSlider) child.remove();
      });
      labels.forEach(function (lbl) {
        var tb = el("button", "sub-tab", lbl);
        tb.type = "button";
        tb.addEventListener("click", function () { onSelect(lbl); });
        subTabs.appendChild(tb);
        subButtons[lbl] = tb;
      });
    }
    labels.forEach(function (lbl) {
      if (subButtons[lbl]) subButtons[lbl].classList.toggle("active", lbl === activeLabel);
    });
    positionSlider(subSlider, subButtons[activeLabel]);
  }

  function getAllMovieItems(filterType) {
    var list = [];
    MOVIES.forEach(function (m) {
      (m.items || []).forEach(function (it) {
        var t = it.type || "Scenes";
        if (filterType && filterType !== "All" && t !== filterType) return;
        list.push({
          title: it.title,
          section: "Movie",
          sub: t,
          movieId: m.id,
          movieTitle: m.title,
          quality: it.quality || m.quality || "",
          tags: [m.title].concat(it.tags || []),
          thumbnail: it.thumbnail || m.thumbnail || "",
          link: it.link,
          popular: Boolean(it.popular)
        });
      });
    });
    return list;
  }

  function getAllItems() {
    return CLIPS.slice().concat(getAllMovieItems("All"));
  }

  function getAnimeCollections(subName) {
    var metaMap = {};
    (ANIME_META || []).forEach(function (m) {
      metaMap[m.name.toLowerCase()] = m;
    });

    var map = {};
    var list = [];
    CLIPS.forEach(function (c) {
      if (animeSubMatch(c, subName) && c.series) {
        var key = c.series.toLowerCase();
        if (!map[key]) {
          var meta = metaMap[key] || {};
          map[key] = {
            name: c.series,
            count: 0,
            titles: {},
            thumbnail: meta.thumbnail || "",
            popular: Boolean(meta.popular),
            popularityRank: typeof meta.popularityRank === "number" ? meta.popularityRank : 999
          };
          list.push(map[key]);
        }
        if (!map[key].titles[c.title]) { map[key].titles[c.title] = 1; map[key].count += 1; }
        if (c.popular) map[key].popular = true;
      }
    });
    return list;
  }

  function findMovie(id) {
    for (var i = 0; i < MOVIES.length; i++) {
      if (MOVIES[i].id === id) return MOVIES[i];
    }
    return null;
  }

  function animeCharacters(series, pool) {
    var map = {}, list = [];
    pool.forEach(function (c) {
      if (c.series !== series) return;
      var o = map[c.title];
      if (!o) { o = map[c.title] = { title: c.title, section: "Anime", series: series, quality: c.quality, thumbnail: c.thumbnail || ("images/" + bgSlug(c.title) + "-thumbnail.jpg"), tags: c.tags || [], link: "" }; list.push(o); }
      if (c.thumbnail) o.thumbnail = c.thumbnail;
    });
    return list;
  }
  function copyText(t) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).catch(fallback);
    else fallback();
  }
  var TYPE_META = [
    { sub: "Flow Frames", key: "flowframes", cls: "t-ff", desc: "4K clean flow frames",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5"/></svg>' },
    { sub: "Twixtors", key: "twixtors", cls: "t-tw", desc: "Smooth twixtor clips",
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.5v13a1 1 0 0 0 1.6.8l8-6.5a1 1 0 0 0 0-1.6l-8-6.5A1 1 0 0 0 3 5.5z"/><path d="M12.5 5.5v13a1 1 0 0 0 1.6.8l8-6.5a1 1 0 0 0 0-1.6l-8-6.5a1 1 0 0 0-1.6.8z"/></svg>' },
    { sub: "Manga Panels", key: "manga", cls: "t-mg", desc: "Upscaled manga panels",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="8" height="10" rx="2"/><rect x="13" y="3" width="8" height="6" rx="2"/><rect x="13" y="11" width="8" height="10" rx="2"/><rect x="3" y="15" width="8" height="6" rx="2"/></svg>' },
    { sub: "Vocals", key: "vocals", cls: "t-vo", desc: "Isolated clean vocals",
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="8" width="2.6" height="8" rx="1.3"/><rect x="7.6" y="4" width="2.6" height="16" rx="1.3"/><rect x="12.2" y="6" width="2.6" height="12" rx="1.3"/><rect x="16.8" y="3" width="2.6" height="18" rx="1.3"/></svg>' }
  ];
  var LINK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>';
  function showToast(msg) {
    var t = document.querySelector(".toast");
    if (!t) { t = el("div", "toast"); document.body.appendChild(t); }
    t.textContent = "✓  " + msg;
    t.classList.add("show");
    clearTimeout(showToast.tm);
    showToast.tm = setTimeout(function () { t.classList.remove("show"); }, 1900);
  }
  function shortLink(url) {
    var u = url.replace(/^https?:\/\/(www\.)?/i, "");
    return u.length > 46 ? u.slice(0, 44) + "…" : u;
  }
  function charKeywords(name, series) {
    var parts = name.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim().split(/\s+/), joined = parts.join("");
    var ser = series.toLowerCase().replace(/[^a-z0-9]/g, "");
    var all = [joined, parts[0], parts[parts.length - 1], ser, joined + "flowframes", joined + "twixtor", joined + "vocals", "flowframes", "twixtor", "mangapanels", "animevocals", "4kclips", "cleanclips", "animeedit", "amv", "nocc", ser + "edit"];
    var seen = {};
    return all.filter(function (k) { if (!k || seen[k]) return false; seen[k] = 1; return true; });
  }
  function lookupLink(pool, name, m) {
    var fromFile = "";
    if (typeof LINKS !== "undefined") {
      Object.keys(LINKS).forEach(function (k) {
        if (k.toLowerCase() === name.toLowerCase() && LINKS[k] && LINKS[k][m.key]) fromFile = LINKS[k][m.key];
      });
    }
    if (isRealLink(fromFile)) return fromFile.trim();
    var clip = pool.filter(function (c) { return c.sub === m.sub; })[0];
    return clip && isRealLink(clip.link) ? clip.link : "";
  }
  function buildLinkPanel(pool, name, series, thumb) {
    var stage = el("div", "char-stage"), list = el("div", "type-list"), total = TYPE_META.length;
    var vals = {}, ringFg = null, ringNum = null, built = false;
    TYPE_META.forEach(function (m) { vals[m.key] = lookupLink(pool, name, m); });
    function readyCount() { return TYPE_META.filter(function (m) { return isRealLink(vals[m.key]); }).length; }
    function fillList() {
      list.textContent = "";
      TYPE_META.forEach(function (m, i) {
        var url = isRealLink(vals[m.key]) ? vals[m.key].trim() : "";
        var card = el("div", "type-card " + m.cls + (url ? " is-ready" : " is-soon") + (built ? " no-enter" : ""));
        card.style.setProperty("--fd", (5.6 + i * 0.9) + "s");
        var ic = el("div", "type-ic"); ic.innerHTML = m.icon;
        var txt = el("div", "type-txt"), head = el("div", "type-head");
        head.appendChild(el("span", "type-name", m.sub));
        if (url) head.appendChild(el("span", "type-chip", "Ready"));
        txt.appendChild(head);
        var link = el("div", "type-link");
        if (url) {
          var field = el("a", "link-field");
          field.href = url; field.target = "_blank"; field.rel = "noopener noreferrer"; field.title = url;
          field.innerHTML = LINK_ICON;
          field.appendChild(el("span", "", shortLink(url)));
          var cp = el("button", "lk-btn copy", "Copy link");
          cp.type = "button";
          cp.addEventListener("click", function () { copyText(url); showToast("Link copied"); });
          link.appendChild(field); link.appendChild(el("span", "or-sep", "or")); link.appendChild(cp);
        } else {
          link.appendChild(el("div", "soon-box", "Soon"));
        }
        card.appendChild(ic); card.appendChild(txt); card.appendChild(link);
        list.appendChild(card);
      });
      built = true;
      if (ringFg) {
        var n = readyCount();
        ringFg.setAttribute("stroke-dasharray", (n / total * 213.6).toFixed(1) + " 213.6");
        ringNum.textContent = n;
      }
    }
    fillList();
    var ready = readyCount();

    // portrait card
    var hero = el("div", "char-hero"), inner = el("div", "char-hero-in");
    var img = document.createElement("img");
    img.onerror = function () { img.onerror = null; img.src = "images/anime.jpg"; };
    img.src = thumb || "images/anime.jpg"; img.alt = name; img.draggable = false;
    inner.appendChild(img);
    inner.appendChild(el("span", "char-shine"));
    var ring = el("div", "char-ring");
    ring.innerHTML = '<svg viewBox="0 0 80 80"><circle class="rg-bg" cx="40" cy="40" r="34"/><circle class="rg-fg" cx="40" cy="40" r="34" stroke-dasharray="' + (ready / total * 213.6).toFixed(1) + ' 213.6"/></svg><span><b>' + ready + '</b>/' + total + '</span>';
    ringFg = ring.querySelector(".rg-fg"); ringNum = ring.querySelector("b");
    hero.appendChild(inner);
    hero.appendChild(ring);

    // description + keywords beside the card
    var desc = el("div", "char-desc");
    var eb = el("div", "desc-eyebrow");
    eb.innerHTML = '<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0C12.8 7 17 11.2 24 12 17 12.8 12.8 17 12 24 11.2 17 7 12.8 0 12 7 11.2 11.2 7 12 0Z"/></svg>WHAT\'S INSIDE';
    desc.appendChild(eb);
    var h = el("h2", "desc-title"); h.appendChild(document.createTextNode("Everything for "));
    h.appendChild(el("em", "", name)); h.appendChild(document.createTextNode(", ready to edit."));
    desc.appendChild(h);
    var text = name.toUpperCase() + " - anime ( Flow Frames, Twixtors, Vocals, Manga Panels ) ready for your next AMV, edit or reel.";
    var p = el("p", "desc-text");
    text.split(" ").forEach(function (w, i) {
      var sp = el("span", "w", w); sp.style.setProperty("--i", i); p.appendChild(sp); p.appendChild(document.createTextNode(" "));
    });
    desc.appendChild(p);
    var tags = charKeywords(name, series), chips = tags.map(function (k) { return '<span class="kw">#' + k + '</span>'; }).join("");
    var mq = el("div", "kw-marquee"), track = el("div", "kw-track");
    track.innerHTML = chips + chips;
    mq.appendChild(track);
    desc.appendChild(mq);

    var top = el("div", "char-top");
    top.appendChild(desc);
    stage.appendChild(top); stage.appendChild(list);
    if (/[?&]edit(&|=|$)/.test(location.search)) {
      var ed = el("div", "link-editor");
      ed.appendChild(el("div", "ed-title", "LINK EDITOR - only you see this (the address has ?edit). Paste links, check the boxes above, then copy the code into links.js."));
      var eg = el("div", "ed-grid");
      TYPE_META.forEach(function (m) {
        var lab = el("label", "ed-row");
        lab.appendChild(el("span", "", m.sub));
        var inp = document.createElement("input");
        inp.type = "url"; inp.placeholder = "Paste your " + m.sub + " link"; inp.value = vals[m.key] || "";
        inp.addEventListener("input", function () { vals[m.key] = inp.value.trim(); fillList(); });
        lab.appendChild(inp); eg.appendChild(lab);
      });
      ed.appendChild(eg);
      var cc = el("button", "lk-btn open", "Copy code for links.js");
      cc.type = "button";
      cc.addEventListener("click", function () {
        var code = JSON.stringify(name) + ": { " + TYPE_META.map(function (m) { return m.key + ": " + JSON.stringify(vals[m.key] || ""); }).join(", ") + " },";
        copyText(code); showToast("Code copied. Paste it into links.js");
      });
      ed.appendChild(cc);
      stage.appendChild(ed);
    }
    stage.addEventListener("pointermove", function (e) {
      var t = e.target.closest(".type-card, .char-hero");
      if (!t) return;
      var r = t.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      t.style.setProperty("--mx", x + "px"); t.style.setProperty("--my", y + "px");
      if (t === hero) {
        hero.style.setProperty("--ry", ((x / r.width - 0.5) * 12).toFixed(2) + "deg");
        hero.style.setProperty("--rx", ((y / r.height - 0.5) * -12).toFixed(2) + "deg");
        hero.style.setProperty("--px", (x / r.width - 0.5).toFixed(3));
        hero.style.setProperty("--py", (y / r.height - 0.5).toFixed(3));
      }
    });
    hero.addEventListener("pointerleave", function () {
      ["--rx", "--ry"].forEach(function (k) { hero.style.setProperty(k, "0deg"); });
      hero.style.setProperty("--px", 0); hero.style.setProperty("--py", 0);
    });
    return stage;
  }

  function buildCard(item) {
    var card = el("article", "card");
    var thumb = el("div", "thumb");
    addThumb(thumb, item.thumbnail, item.title);
    if (item.quality) thumb.appendChild(el("span", "badge", item.quality));

    var rightLabel = item.sub || item.series || item.section;
    if (rightLabel) {
      var cls = "cat";
      if (rightLabel === "Scenes") cls += " scene-badge";
      else if (rightLabel === "Cuts") cls += " cut-badge";
      thumb.appendChild(el("span", cls, rightLabel));
    }
    card.appendChild(thumb);

    var body = el("div", "body");
    body.appendChild(el("h3", "title", item.title));

    if (item.tags && item.tags.length) {
      var tags = el("div", "tags");
      item.tags.slice(0, 4).forEach(function (t) { tags.appendChild(el("span", "tag", t)); });
      body.appendChild(tags);
    }

    var a = el("a", "btn");
    if (isRealLink(item.link)) {
      a.href = item.link;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = linkLabel(item.link) + " →";
    } else {
      a.className = "btn disabled";
      a.textContent = "Link coming soon";
    }
    body.appendChild(a);
    card.appendChild(body);
    return card;
  }

  function buildCollectionCard(opts) {
    var btn = el("button", "collection-card");
    btn.type = "button";

    var thumb = el("div", "col-thumb");
    addThumb(thumb, opts.thumbnail, opts.title, opts.fallback || "★");
    if (opts.quality) thumb.appendChild(el("span", "badge", opts.quality));

    var logoBadge = el("span", "col-logo-badge");
    logoBadge.appendChild(el("span", "col-logo-dot"));
    logoBadge.appendChild(el("span", "", opts.logoText || opts.title.toUpperCase()));
    thumb.appendChild(logoBadge);
    btn.appendChild(thumb);

    var body = el("div", "body col-body");
    body.appendChild(el("h3", "col-title", opts.title));
    body.appendChild(el("p", "col-meta", opts.meta));

    if (opts.tags && opts.tags.length) {
      var tags = el("div", "tags");
      opts.tags.forEach(function (t) { tags.appendChild(el("span", "tag", t)); });
      body.appendChild(tags);
    }

    var cta = el("div", "col-cta");
    cta.appendChild(el("span", "", opts.ctaText || "Open Collection"));
    cta.appendChild(el("span", "", "→"));
    body.appendChild(cta);

    btn.appendChild(body);
    btn.addEventListener("click", opts.onClick);
    return btn;
  }

  function buildAnimePoster(seriesObj) {
    var btn = el("button", "poster-item");
    btn.type = "button";

    var frame = el("div", "poster-frame");
    addPosterVisual(frame, seriesObj.thumbnail, seriesObj.name, seriesObj.count + (seriesObj.count === 1 ? " character" : " characters"));
    frame.appendChild(el("span", "poster-count-chip", seriesObj.count + " ch"));
    btn.appendChild(frame);

    var cap = el("div", "poster-caption");
    cap.appendChild(el("span", "poster-name", seriesObj.name));
    btn.appendChild(cap);

    btn.addEventListener("click", function () {
      state.animeSeries = seriesObj.name;
      state.quality = "All";
      fadeSub(function () { render(); });
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    return btn;
  }

  function renderQualityPills(pool) {
    qualityFilters.textContent = "";
    var quals = ["All"];
    pool.forEach(function (c) {
      if (c.quality && quals.indexOf(c.quality) === -1) quals.push(c.quality);
    });
    if (quals.length <= 1) return;

    quals.forEach(function (q) {
      var b = el("button", "q-pill" + (state.quality === q ? " active" : ""), q === "All" ? "All Quality" : q);
      b.type = "button";
      b.addEventListener("click", function () {
        state.quality = q;
        render();
      });
      qualityFilters.appendChild(b);
    });
  }

  function matchesSearch(item) {
    if (state.quality !== "All" && (item.quality || "") !== state.quality) return false;
    if (!state.query) return true;
    var hay = [
      item.title,
      item.section || "",
      item.sub || "",
      item.series || "",
      item.movieTitle || "",
      item.quality || "",
      item.section === "Anime" ? "flow frames flowframes twixtor twixtors vocals manga panels 4k clean amv edit anime" : ""
    ].concat(item.tags || []).join(" ").toLowerCase();
    return hay.indexOf(state.query) !== -1;
  }

  function updateSpotlight(cfg) {
    spotlightSection.hidden = false;
    spotArt.classList.toggle("wiggle", Boolean(cfg.wiggle));
    addThumb(spotArt, cfg.thumbnail, cfg.title, "✦");
    spotEyebrow.textContent = cfg.eyebrow;
    spotTitle.textContent = cfg.title;
    spotSubtitle.textContent = cfg.subtitle;
  }

  function renderAllAnimeGridOnly() {
    var allSeries = getAnimeCollections(state.animeSub);
    var filteredSeries = allSeries.filter(function (s) {
      if (state.animeLetter === "ALL") return true;
      return (s.name || "").trim().charAt(0).toUpperCase() === state.animeLetter;
    });

    if (state.animeSort === "az") {
      filteredSeries.sort(function (a, b) { return a.name.localeCompare(b.name); });
    } else if (state.animeSort === "za") {
      filteredSeries.sort(function (a, b) { return b.name.localeCompare(a.name); });
    } else if (state.animeSort === "pop") {
      filteredSeries.sort(function (a, b) {
        return a.popularityRank - b.popularityRank || b.count - a.count || a.name.localeCompare(b.name);
      });
    }

    allAnimeGrid.textContent = "";
    filteredSeries.forEach(function (s) { allAnimeGrid.appendChild(buildAnimePoster(s)); });
    animeEmpty.hidden = filteredSeries.length > 0;
    allAnimeCount.textContent = filteredSeries.length + (filteredSeries.length === 1 ? " anime" : " animes");
  }

  function renderAnimeCatalogFull() {
    var allSeries = getAnimeCollections(state.animeSub);
    animeLibSub.textContent = "All anime (" + state.animeSub + ")";

    var letterHasItems = {};
    allSeries.forEach(function (s) {
      var first = (s.name || "").trim().charAt(0).toUpperCase();
      if (first) letterHasItems[first] = true;
    });

    syncAlphaBar(alphaSlider, animeAlphaButtons, state.animeLetter, letterHasItems);
    syncSortBar(sortSlider, animeSortButtons, state.animeSort);
    renderAllAnimeGridOnly();
  }

  function renderMoviesGridOnly() {
    var filteredMovies = MOVIES.filter(function (m) {
      if (state.movieLetter === "ALL") return true;
      return (m.title || "").trim().charAt(0).toUpperCase() === state.movieLetter;
    });

    if (state.movieSort === "az") {
      filteredMovies.sort(function (a, b) { return a.title.localeCompare(b.title); });
    } else if (state.movieSort === "za") {
      filteredMovies.sort(function (a, b) { return b.title.localeCompare(a.title); });
    } else if (state.movieSort === "pop") {
      filteredMovies.sort(function (a, b) {
        var ra = typeof a.popularityRank === "number" ? a.popularityRank : 999;
        var rb = typeof b.popularityRank === "number" ? b.popularityRank : 999;
        return ra - rb || a.title.localeCompare(b.title);
      });
    }

    collectionsGrid.textContent = "";
    filteredMovies.forEach(function (m) {
      var scenesCount = (m.items || []).filter(function (x) { return x.type === "Scenes"; }).length;
      var cutsCount = (m.items || []).filter(function (x) { return x.type === "Cuts"; }).length;
      collectionsGrid.appendChild(buildCollectionCard({
        title: m.title,
        logoText: m.logoText || m.title.toUpperCase(),
        thumbnail: m.thumbnail,
        quality: m.quality,
        meta: scenesCount + " Scenes • " + cutsCount + " Cuts",
        tags: [m.year || "Movie", "Scenes", "Cuts"],
        ctaText: "Open Scenes & Cuts",
        fallback: "🎬",
        onClick: function () {
          state.movieId = m.id;
          state.movieType = "All";
          state.quality = "All";
          fadeSub(function () { render(); });
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }));
    });

    movieEmpty.hidden = filteredMovies.length > 0;
    collectionsCount.textContent = filteredMovies.length + (filteredMovies.length === 1 ? " movie" : " movies");
  }

  function goToSection(sec) {
    state.section = sec;
    state.animeSeries = null;
    state.movieId = null;
    state.movieType = "All";
    state.quality = "All";
    state.animeLetter = "ALL";
    state.movieLetter = "ALL";
    syncTopNav();
    fadeMain(function () { render(); });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function render() {
    var searching = state.query.length > 0;
    var allItems = getAllItems();
    document.documentElement.classList.toggle("home-view", state.section === "Home" && !searching);
    updateBackground(searching);

    welcomeSection.hidden = true;
    crumbBar.hidden = true;
    backBtn.hidden = true;
    crumbPath.hidden = true;
    spotlightSection.hidden = true;
    dockTabsWrap.hidden = true;
    animeCatalog.hidden = true;
    collectionsSection.hidden = true;
    movieControls.hidden = true;
    movieEmpty.hidden = true;
    gridSection.hidden = true;
    qualityFilters.textContent = "";
    collectionsGrid.textContent = "";
    grid.textContent = "";

    // ========================================================
    // GLOBAL SEARCH MODE
    // ========================================================
    if (searching) {
      var results = allItems.filter(matchesSearch);
      if (state.sort === "az") results.sort(function (a, b) { return a.title.localeCompare(b.title); });

      updateSpotlight({
        eyebrow: "SEARCH RESULTS",
        title: 'Results for "' + searchEl.value.trim() + '"',
        subtitle: "Searching across Anime Flow Frames, Vocals, Manga Panels, Movies, and Others.",
        thumbnail: (results[0] && results[0].thumbnail) || "images/anime.jpg",
        tags: ["Anime", "Movie", "Others"],
        countText: results.length + (results.length === 1 ? " match" : " matches"),
        ctaLabel: "Clear Search",
        onCta: function () {
          searchEl.value = "";
          state.query = "";
          fadeMain(function () { render(); });
        }
      });

      gridSection.hidden = false;
      gridTitle.textContent = "Search Results";
      countEl.textContent = results.length + (results.length === 1 ? " item" : " items");
      results.forEach(function (item) { grid.appendChild(buildCard(item)); });
      emptyEl.hidden = results.length > 0;
      return;
    }

    // ========================================================
    // 1. HOME — CLEAN WELCOME ONLY
    // ========================================================
    if (state.section === "Home") {
      welcomeSection.hidden = false;
      return;
    }

    // ========================================================
    // 2. ANIME (Spotlight Box with Flow Frames | Vocals | Manga Panels inside .spot-dock)
    // ========================================================
    if (state.section === "Anime") {
      var inSub = CLIPS.filter(function (c) { return animeSubMatch(c, state.animeSub); });
      var allSeries = getAnimeCollections(state.animeSub);

      var onSelectAnimeSub = function (subName) {
        if (state.animeSub === subName && !state.animeSeries) return;
        state.animeSub = subName;
        state.animeSeries = null;
        state.animeLetter = "ALL";
        state.quality = "All";
        ANIME_SUBS.forEach(function (lbl) {
          if (subButtons[lbl]) subButtons[lbl].classList.toggle("active", lbl === subName);
        });
        positionSlider(subSlider, subButtons[subName]);
        fadeSub(function () { render(); });
      };

      // Nested Characters view inside an Anime
      if (state.animeSeries) {
        crumbBar.hidden = false;
        backBtn.hidden = false;
        crumbPath.hidden = false;
        crumbPath.innerHTML = "Anime &nbsp;/&nbsp; <strong>" + state.animeSeries + "</strong>";
        backBtn.onclick = function () {
          state.animeSeries = null;
          state.quality = "All";
          fadeSub(function () { render(); });
        };

        if (state.animeChar) {
          crumbPath.innerHTML = "Anime &nbsp;/&nbsp; " + state.animeSeries + " &nbsp;/&nbsp; <strong>" + state.animeChar + "</strong>";
          backBtn.onclick = function () { state.animeChar = null; fadeMain(function () { render(); }); };
          var pool = CLIPS.filter(function (c) { return c.section === "Anime" && c.series === state.animeSeries && c.title === state.animeChar; });
          var lead = pool.filter(function (c) { return c.thumbnail; })[0] || pool[0] || {};
          updateSpotlight({
            eyebrow: "ANIME • " + state.animeSeries.toUpperCase(),
            title: state.animeChar,
            subtitle: "",
            thumbnail: lead.thumbnail || ("images/" + bgSlug(state.animeChar) + "-thumbnail.jpg"),
            tags: [state.animeSeries],
            countText: "4 types",
            ctaLabel: "Get Files ↓"
          });
          gridSection.hidden = false;
          gridTitle.textContent = "";
          countEl.style.display = "none";
          grid.classList.add("char-detail");
          grid.appendChild(buildLinkPanel(pool, state.animeChar, state.animeSeries, lead.thumbnail || ("images/" + bgSlug(state.animeChar) + "-thumbnail.jpg")));
          emptyEl.hidden = true;
          return;
        }

        var chars = animeCharacters(state.animeSeries, inSub);
        renderQualityPills(chars);
        var shownChars = chars.filter(matchesSearch);
        if (state.sort === "az") shownChars.sort(function (a, b) { return a.title.localeCompare(b.title); });

        updateSpotlight({
          eyebrow: "ANIME • " + state.animeSeries.toUpperCase(),
          title: state.animeSeries + " Characters",
          subtitle: "All " + state.animeSeries + " characters. Open one to get its Flow Frames, Vocals and Manga.",
          thumbnail: (allSeries.filter(function (x) { return x.name === state.animeSeries; })[0] || {}).thumbnail || "images/anime.jpg",
          tags: [state.animeSeries, state.animeSub, "Clean"],
          countText: shownChars.length + (shownChars.length === 1 ? " character" : " characters"),
          ctaLabel: "Browse Characters ↓"
        });
        ensureDockTabs("anime", ANIME_SUBS, state.animeSub, onSelectAnimeSub);

        gridSection.hidden = false;
        gridTitle.textContent = "All " + state.animeSeries + " Characters";
        countEl.textContent = shownChars.length + (shownChars.length === 1 ? " character" : " characters");
        grid.classList.add("in-series");
        shownChars.forEach(function (c) {
          var card = buildCard(c);
          var catTag = card.querySelector(".cat");
          if (catTag) catTag.remove();
          card.classList.add("clickable");
          card.tabIndex = 0;
          card.setAttribute("role", "button");
          var open = function () { state.animeChar = c.title; fadeMain(function () { render(); }); };
          card.addEventListener("click", open);
          card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
          grid.appendChild(card);
        });
        emptyEl.hidden = shownChars.length > 0;
        return;
      }

      // Root of Anime: Spotlight Box + Flow Frames / Vocals / Manga Panels inside .spot-dock
      if (true) {
        updateSpotlight({
          eyebrow: "ANIME LIBRARY",
          title: state.animeSub === COMBO ? "Anime - Flowframes-Vocals-Manga" : "Anime - Intro for Edit",
          subtitle: state.animeSub === COMBO ? "Pick any anime below. Every character has Flow Frames, Vocals and Manga inside." : "Anime intros made for edits. Pick any anime below.",
          thumbnail: "images/anime.jpg",
          wiggle: true,
          tags: ["4K Clean", "Flow Frames", "Vocals", "No CC"],
          countText: allSeries.length + (allSeries.length === 1 ? " anime" : " animes"),
          hideSort: true,
          ctaLabel: "Browse Anime ↓"
        });
        ensureDockTabs("anime", ANIME_SUBS, state.animeSub, onSelectAnimeSub);

        animeCatalog.hidden = false;
        renderAnimeCatalogFull();
        return;
      }

      // Manga Panels View
      var shownManga = inSub.filter(matchesSearch);
      if (state.sort === "az") shownManga.sort(function (a, b) { return a.title.localeCompare(b.title); });

      updateSpotlight({
        eyebrow: "ANIME LIBRARY",
        title: "Manga Panels",
        subtitle: "Clean, upscaled, and transparent manga panels ready for edits.",
        thumbnail: (inSub[0] && inSub[0].thumbnail) || "images/anime.jpg",
        tags: ["4K Upscaled", "Clean", "Transparent PNG"],
        countText: shownManga.length + (shownManga.length === 1 ? " pack" : " packs"),
        ctaLabel: "Browse Panels ↓"
      });
      ensureDockTabs("anime", ANIME_SUBS, state.animeSub, onSelectAnimeSub);

      gridSection.hidden = false;
      gridTitle.textContent = "Manga Panels";
      countEl.textContent = shownManga.length + (shownManga.length === 1 ? " pack" : " packs");
      shownManga.forEach(function (c) { grid.appendChild(buildCard(c)); });
      emptyEl.hidden = shownManga.length > 0;
      return;
    }

    // ========================================================
    // 3. MOVIE (Spotlight Box with All | Scenes | Cuts inside .spot-dock)
    // ========================================================
    if (state.section === "Movie") {
      var onSelectMovieType = function (tName) {
        if (state.movieType === tName) return;
        state.movieType = tName;
        MOVIE_SUBS.forEach(function (lbl) {
          if (subButtons[lbl]) subButtons[lbl].classList.toggle("active", lbl === tName);
        });
        positionSlider(subSlider, subButtons[tName]);
        fadeSub(function () { render(); });
      };

      // Inside a specific movie
      if (state.movieId) {
        var movie = findMovie(state.movieId);
        if (!movie) { state.movieId = null; render(); return; }

        crumbBar.hidden = false;
        backBtn.hidden = false;
        crumbPath.hidden = false;
        crumbPath.innerHTML = "Movie &nbsp;/&nbsp; <strong>" + movie.title + "</strong>";
        backBtn.onclick = function () {
          state.movieId = null;
          state.movieType = "All";
          state.quality = "All";
          fadeSub(function () { render(); });
        };

        var movieItems = (movie.items || []).map(function (it) {
          return {
            title: it.title,
            section: "Movie",
            sub: it.type || "Scenes",
            quality: it.quality || movie.quality || "",
            tags: it.tags || [],
            thumbnail: it.thumbnail || movie.thumbnail || "",
            link: it.link
          };
        });

        renderQualityPills(movieItems);

        var filtered = movieItems.filter(function (it) {
          if (state.movieType !== "All" && it.sub !== state.movieType) return false;
          return matchesSearch(it);
        });
        if (state.sort === "az") filtered.sort(function (a, b) { return a.title.localeCompare(b.title); });

        updateSpotlight({
          eyebrow: "MOVIE • " + (movie.logoText || movie.title.toUpperCase()),
          title: movie.title,
          subtitle: movie.tagline || "Clean scenes and edit-ready cuts inside this movie.",
          thumbnail: movie.thumbnail,
          tags: [movie.year || "HD", movie.quality || "4K", "Scenes", "Cuts"],
          countText: filtered.length + (filtered.length === 1 ? " clip" : " clips"),
          ctaLabel: "Browse Clips ↓"
        });
        ensureDockTabs("movie", MOVIE_SUBS, state.movieType, onSelectMovieType);

        gridSection.hidden = false;
        gridTitle.textContent = movie.title + " — " + (state.movieType === "All" ? "Scenes & Cuts" : state.movieType);
        countEl.textContent = filtered.length + (filtered.length === 1 ? " clip" : " clips");
        filtered.forEach(function (it) { grid.appendChild(buildCard(it)); });
        emptyEl.hidden = filtered.length > 0;
        return;
      }

      // Root of Movie: Spotlight Box with All | Scenes | Cuts right inside .spot-dock
      if (state.movieType === "All") {
        updateSpotlight({
          eyebrow: "MOVIE LIBRARY",
          title: "All Movies List",
          subtitle: "Pick any movie below to open all Scenes and Cuts inside.",
          thumbnail: (MOVIES[0] && MOVIES[0].thumbnail) || "images/bg.jpg",
          tags: ["4K REMUX", "Scenes", "Cuts", "No CC"],
          countText: MOVIES.length + (MOVIES.length === 1 ? " movie" : " movies"),
          hideSort: true,
          ctaLabel: "Browse Movies ↓"
        });
        ensureDockTabs("movie", MOVIE_SUBS, state.movieType, onSelectMovieType);

        collectionsSection.hidden = false;
        movieControls.hidden = false;

        var movieLetterHas = {};
        MOVIES.forEach(function (m) {
          var first = (m.title || "").trim().charAt(0).toUpperCase();
          if (first) movieLetterHas[first] = true;
        });
        syncSortBar(movieSortSlider, movieSortButtons, state.movieSort);
        syncAlphaBar(movieAlphaSlider, movieAlphaButtons, state.movieLetter, movieLetterHas);
        renderMoviesGridOnly();
        return;
      }

      // Root of Movie filtered to "Scenes" or "Cuts" across all movies
      var typeItems = getAllMovieItems(state.movieType);
      if (state.sort === "az") typeItems.sort(function (a, b) { return a.title.localeCompare(b.title); });

      updateSpotlight({
        eyebrow: "MOVIE LIBRARY • " + state.movieType.toUpperCase(),
        title: "All Movie " + state.movieType,
        subtitle: "Every " + state.movieType.toLowerCase() + " clip across all movies in one place.",
        thumbnail: (MOVIES[0] && MOVIES[0].thumbnail) || "images/bg.jpg",
        tags: ["4K REMUX", state.movieType, "No CC"],
        countText: typeItems.length + (typeItems.length === 1 ? " clip" : " clips"),
        ctaLabel: "Browse " + state.movieType + " ↓"
      });
      ensureDockTabs("movie", MOVIE_SUBS, state.movieType, onSelectMovieType);

      gridSection.hidden = false;
      gridTitle.textContent = "All Movie " + state.movieType;
      countEl.textContent = typeItems.length + (typeItems.length === 1 ? " clip" : " clips");
      typeItems.forEach(function (it) { grid.appendChild(buildCard(it)); });
      emptyEl.hidden = typeItems.length > 0;
      return;
    }

    // ========================================================
    // 4. OTHERS
    // ========================================================
    if (state.section === "Others") {
      var others = CLIPS.filter(function (c) { return c.section === "Others"; });
      crumbBar.hidden = false;
      renderQualityPills(others);
      var shownOthers = others.filter(matchesSearch);
      if (state.sort === "az") shownOthers.sort(function (a, b) { return a.title.localeCompare(b.title); });

      updateSpotlight({
        eyebrow: "EDITING ESSENTIALS",
        title: "Others & Extras",
        subtitle: "Intros, twixtors, sound effects, overlays, and project packs.",
        thumbnail: (others[0] && others[0].thumbnail) || "images/bg.jpg",
        tags: ["Intros", "Twixtors", "SFX", "Overlays"],
        countText: shownOthers.length + (shownOthers.length === 1 ? " pack" : " packs"),
        ctaLabel: "Browse Packs ↓"
      });

      gridSection.hidden = false;
      gridTitle.textContent = "Others";
      countEl.textContent = shownOthers.length + (shownOthers.length === 1 ? " pack" : " packs");
      shownOthers.forEach(function (c) { grid.appendChild(buildCard(c)); });
      emptyEl.hidden = shownOthers.length > 0;
    }
  }

  $("logoBtn").addEventListener("click", function () {
    searchEl.value = "";
    state.query = "";
    goToSection("Home");
  });



  searchEl.addEventListener("input", function () {
    state.query = searchEl.value.trim().toLowerCase();
    render();
  });

  window.addEventListener("resize", function () {
    positionSlider(navSlider, navButtons[state.section]);
    if (!dockTabsWrap.hidden) {
      var activeLbl = state.section === "Anime" ? state.animeSub : state.movieType;
      positionSlider(subSlider, subButtons[activeLbl]);
    }
    if (!animeCatalog.hidden) {
      positionSlider(sortSlider, animeSortButtons[state.animeSort]);
      position2DSlider(alphaSlider, animeAlphaButtons[state.animeLetter]);
    }
    if (!movieControls.hidden) {
      positionSlider(movieSortSlider, movieSortButtons[state.movieSort]);
      position2DSlider(movieAlphaSlider, movieAlphaButtons[state.movieLetter]);
    }
  });

  initTopNav();
  initSortBar(animeSortBar, animeSortButtons, function () { return state.animeSort; }, function (id) {
    state.animeSort = id;
    syncSortBar(sortSlider, animeSortButtons, state.animeSort);
    fadeGrid(allAnimeGrid, "animeGrid", renderAllAnimeGridOnly);
  });
  initAlphaBar(alphaBar, animeAlphaButtons, function () { return state.animeLetter; }, function (key) {
    state.animeLetter = key;
    syncAlphaBar(alphaSlider, animeAlphaButtons, state.animeLetter);
    fadeGrid(allAnimeGrid, "animeGrid", renderAllAnimeGridOnly);
  });
  initSortBar(movieSortBar, movieSortButtons, function () { return state.movieSort; }, function (id) {
    state.movieSort = id;
    syncSortBar(movieSortSlider, movieSortButtons, state.movieSort);
    fadeGrid(collectionsGrid, "movieGrid", renderMoviesGridOnly);
  });
  initAlphaBar(movieAlphaBar, movieAlphaButtons, function () { return state.movieLetter; }, function (key) {
    state.movieLetter = key;
    syncAlphaBar(movieAlphaSlider, movieAlphaButtons, state.movieLetter);
    fadeGrid(collectionsGrid, "movieGrid", renderMoviesGridOnly);
  });
  // ---------- Home hero: slides, floating cards with random bend/drift ----------
  function buildHero() {
    var frame = $("heroFrame");
    if (!frame) return;
    var seen = {}, cand = [];
    function add(src) { if (src && !seen[src]) { seen[src] = 1; cand.push(src); } }
    (ANIME_META || []).forEach(function (m) { add(m.thumbnail); });
    CLIPS.forEach(function (c) { add(c.thumbnail); });
    MOVIES.forEach(function (m) { add(m.thumbnail); });
    ["images/anime.jpg", "images/hiruzen-sarutobi.jpg", "images/bg.jpg"].forEach(add);
    var loaded = {}, left = cand.length;
    function done() { if (--left === 0) start(cand.filter(function (x) { return loaded[x]; }).slice(0, 4)); }
    cand.forEach(function (src) {
      var im = new Image();
      im.onload = function () { loaded[src] = 1; done(); };
      im.onerror = done;
      im.src = src;
    });
    function rnd(r) { return (Math.random() * 2 - 1) * r; }
    function wander() {
      [[frame, 10, 3, 4, 1.2]].forEach(function (a) {
        var e = a[0], st = e.style;
        st.setProperty("--tx", rnd(a[1]).toFixed(1) + "px"); st.setProperty("--ty", rnd(a[1]).toFixed(1) + "px");
        st.setProperty("--rx", rnd(a[2]).toFixed(1) + "deg"); st.setProperty("--ry", rnd(a[3]).toFixed(1) + "deg");
        st.setProperty("--rz", rnd(a[4]).toFixed(1) + "deg");
      });
    }
    function start(list) {
      var n = list.length; if (!n) return;
      var imgs = [], idx = 0, timer = null;
      list.forEach(function (src, k) {
        var im = document.createElement("img"); im.src = src; im.alt = ""; im.draggable = false;
        frame.appendChild(im); imgs.push(im);
      });
      function show(k) {
        idx = k;
        imgs.forEach(function (im, j) { im.classList.toggle("on", j === k); });
      }
      function restart() { clearInterval(timer); timer = setInterval(function () { show((idx + 1) % n); }, 5400); }
      show(0); restart(); wander(); setInterval(wander, 3800);
    }
  }
  welcomeSection.addEventListener("click", function (e) {
    var b = e.target.closest("[data-go]");
    if (b) goToSection(b.getAttribute("data-go"));
  });
  buildHero();

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var line = el("div", "cursor-line");
    document.body.appendChild(line);
    var tx = 0, ty = 0, x = 0, y = 0, ang = 0, len = 10, shown = false;
    document.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!shown) { x = tx; y = ty; shown = true; line.style.opacity = "1"; }
      var t = e.target.closest && e.target.closest(".card, .poster-item, .collection-card");
      if (t) {
        var r = t.getBoundingClientRect();
        t.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2) + "deg");
        t.style.setProperty("--rx", (((e.clientY - r.top) / r.height - 0.5) * -12).toFixed(2) + "deg");
      }
    });
    document.addEventListener("pointerleave", function () { line.style.opacity = "0"; shown = false; });
    (function loop() {
      var dx = tx - x, dy = ty - y, sp = Math.sqrt(dx * dx + dy * dy);
      x += dx * 0.3; y += dy * 0.3;
      if (sp > 0.6) { var a = Math.atan2(dy, dx) * 180 / Math.PI; ang += (((a - ang + 540) % 360) - 180) * 0.25; }
      len += ((8 + Math.min(sp * 1.6, 34)) - len) * 0.25;
      line.style.width = len + "px";
      line.style.transform = "translate(" + x + "px," + y + "px) rotate(" + ang + "deg) translateX(-100%)";
      requestAnimationFrame(loop);
    })();
  }

  // ---------- Home: soft bokeh snow (big blurry glows + tiny sharp flakes) ----------
  (function snowInit() {
    var cv = $("snow");
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = 1, flakes = [], glows = [];
    var mx = -999, my = -999, last = 0, wasHome = true;

    function sprite(size, stops) {
      var c = document.createElement("canvas"); c.width = c.height = size;
      var g = c.getContext("2d"), r = size / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
      stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); });
      g.fillStyle = gr; g.fillRect(0, 0, size, size);
      return c;
    }
    var glowSpr = sprite(128, [[0, "rgba(236,232,255,0.55)"], [0.72, "rgba(236,232,255,0.5)"], [0.9, "rgba(255,255,255,0.7)"], [1, "rgba(255,255,255,0)"]]);
    var flakeSpr = sprite(32, [[0, "rgba(255,255,255,1)"], [0.35, "rgba(255,255,255,0.85)"], [1, "rgba(255,255,255,0)"]]);

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var area = W * H;
      var nf = Math.max(60, Math.min(220, Math.round(area / 9000)));
      var ng = Math.max(8, Math.min(26, Math.round(area / 90000)));
      flakes = []; glows = [];
      for (var i = 0; i < nf; i++) flakes.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(1.2, 4.2), vy: rnd(18, 60), ph: rnd(0, 6.28), sw: rnd(8, 26), a: rnd(0.5, 0.95), tw: rnd(0.6, 2) });
      for (var j = 0; j < ng; j++) glows.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(16, 58), vy: rnd(6, 22), ph: rnd(0, 6.28), sw: rnd(10, 40), a: rnd(0.07, 0.22) });
    }
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; });
    resize();

    function frame(t) {
      requestAnimationFrame(frame);
      var dt = Math.min((t - last) / 1000 || 0.016, 0.05); last = t;
      var time = t / 1000;
      ctx.clearRect(0, 0, W, H);
      glows.forEach(function (g) {
        g.y += g.vy * dt; if (g.y - g.r > H) { g.y = -g.r; g.x = rnd(0, W); }
        var x = g.x + Math.sin(time * 0.25 + g.ph) * g.sw;
        ctx.globalAlpha = g.a; ctx.drawImage(glowSpr, x - g.r, g.y - g.r, g.r * 2, g.r * 2);
      });
      flakes.forEach(function (f) {
        f.y += f.vy * dt;
        if (f.y - f.r > H) { f.y = -f.r; f.x = rnd(0, W); }
        var x = f.x + Math.sin(time * 0.7 + f.ph) * f.sw;
        var dx = x - mx, dy = f.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 8100) { var d = Math.sqrt(d2) || 1, push = (90 - d) / 90 * 26; f.x += dx / d * push * dt * 6; f.y += dy / d * push * dt * 3; }
        ctx.globalAlpha = f.a * (0.75 + 0.25 * Math.sin(time * f.tw + f.ph));
        ctx.drawImage(flakeSpr, x - f.r * 2, f.y - f.r * 2, f.r * 4, f.r * 4);
      });
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  })();

  // ---------- Per-page backgrounds (smooth crossfade). Files: images/<name>-background.jpg ----------
  var bgLayers = [$("bgA"), $("bgB")], bgActive = -1, bgUrl = null, bgToken = 0;
  function bgSlug(v) { return String(v).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  function setPageBg(urls, charFirst, mpos, mzoom) {
    var key = urls.join("|");
    if (key === bgUrl) return;
    bgUrl = key;
    var token = ++bgToken;
    function hideAll() { bgLayers.forEach(function (l) { l.classList.remove("on"); }); bgActive = -1; applyScene("images/bg.jpg"); }
    if (!urls.length) { hideAll(); return; }
    (function tryAt(i) {
      if (i >= urls.length) { if (token === bgToken) hideAll(); return; }
      var im = new Image();
      im.onload = function () {
        if (token !== bgToken) return;
        var next = bgActive === 0 ? 1 : 0;
        bgLayers[next].style.backgroundImage = "url(" + urls[i] + ")";
        var isChar = charFirst && i === 0;
        bgLayers[next].setAttribute("data-pos", isChar ? "char" : "");
        bgLayers[next].style.setProperty("--mpos", (isChar ? mpos : 100) + "%");
        bgLayers[next].style.setProperty("--mzoom", isChar ? mzoom : 1);
        bgLayers[next].classList.add("on");
        applyScene(urls[i]);
        if (bgActive > -1) bgLayers[bgActive].classList.remove("on");
        bgActive = next;
      };
      im.onerror = function () { if (token === bgToken) tryAt(i + 1); };
      im.src = urls[i];
    })(0);
  }
  function updateBackground(searching) {
    if (searching) return;
    var urls = [];
    if (state.section === "Anime") {
      if (state.animeSeries && state.animeChar) urls.push("images/" + bgSlug(state.animeChar) + "-background.jpg");
      urls.push("images/" + (state.animeSeries ? bgSlug(state.animeSeries) : "anime") + "-background.jpg");
    } else if (state.section === "Movie") urls.push("images/movie-background.jpg");
    else if (state.section === "Others") urls.push("images/others-background.jpg");
    var mpos = 100, mzoom = 1;
    if (state.section === "Anime" && state.animeSeries && state.animeChar) {
      CLIPS.forEach(function (c) {
        if (c.section === "Anime" && c.series === state.animeSeries && c.title === state.animeChar && typeof c.mobilePos === "number") mpos = Math.max(0, Math.min(100, c.mobilePos));
      });
    }
    if (state.section === "Anime" && state.animeSeries && state.animeChar) {
      CLIPS.forEach(function (c) {
        if (c.section === "Anime" && c.series === state.animeSeries && c.title === state.animeChar && typeof c.mobileZoom === "number") mzoom = Math.max(1, Math.min(3, c.mobileZoom));
      });
    }
    setPageBg(urls, !!(state.section === "Anime" && state.animeSeries && state.animeChar), mpos, mzoom);
  }

  // ---------- Header tools: Sort + Search + A-Z live in the top-right of the page header ----------
  var toolsHost = el("div", "spot-tools"), toolsRow = el("div", "tools-row");
  toolsHost.appendChild(toolsRow);
  spotlightSection.appendChild(toolsHost);
  var searchEl = document.querySelector(".nav-right .search"), navRightEl = document.querySelector(".nav-right");
  var toolGroups = Array.prototype.map.call(document.querySelectorAll(".library-controls"), function (lc) {
    return { lc: lc, sort: lc.querySelector(".sort-tabs"), alpha: lc.querySelector(".alpha-bar") };
  });
  function placeTools() {
    var vis = null;
    toolGroups.forEach(function (g) { if (!vis && !spotlightSection.hidden && !g.lc.closest("[hidden]")) vis = g; });
    toolGroups.forEach(function (g) {
      if (g === vis) {
        if (g.sort && g.sort.parentNode !== toolsRow) toolsRow.insertBefore(g.sort, toolsRow.firstChild);
        if (g.alpha && g.alpha.parentNode !== toolsHost) toolsHost.appendChild(g.alpha);
      } else {
        if (g.sort && g.sort.parentNode !== g.lc) g.lc.appendChild(g.sort);
        if (g.alpha && g.alpha.parentNode !== g.lc) g.lc.appendChild(g.alpha);
      }
    });
    if (searchEl && navRightEl) {
      var focused = document.activeElement && searchEl.contains(document.activeElement);
      var wantInHeader = !!vis || focused || (state.query.length > 0 && !spotlightSection.hidden);
      if (wantInHeader && searchEl.parentNode !== toolsRow) toolsRow.appendChild(searchEl);
      else if (!wantInHeader && searchEl.parentNode !== navRightEl) navRightEl.appendChild(searchEl);
    }
    toolsHost.classList.toggle("has", toolsRow.childElementCount > 0);
    if (vis) window.dispatchEvent(new Event("resize"));
  }
  function staggerIn() {
    if (state.section === "Home" && !state.query) return;
    var nodes = document.querySelectorAll("#stageBody .spotlight-card, #stageBody .cat-block-head, #stageBody .card, #stageBody .type-card, #stageBody .char-hero, #stageBody .poster-item, #stageBody .collection-card");
    var n = 0;
    Array.prototype.forEach.call(nodes, function (node) {
      if (node.offsetParent === null) return;
      node.classList.remove("enter-anim");
      node.style.animationDelay = Math.min(n++, 28) * 32 + "ms";
      void node.offsetWidth;
      node.classList.add("enter-anim");
    });
  }
  var navFromHistory = false, firstRender = true;
  var SECTION_KEYS = { anime: "Anime", movie: "Movie", others: "Others" };
  function hashFromState() {
    if (state.section === "Home") return "";
    var p = [state.section.toLowerCase()];
    if (state.section === "Anime" && state.animeSeries) {
      p.push(encodeURIComponent(state.animeSeries));
      if (state.animeChar) p.push(encodeURIComponent(state.animeChar));
    }
    return "#/" + p.join("/");
  }
  function applyHash() {
    var parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
    var sec = SECTION_KEYS[(parts[0] || "").toLowerCase()];
    state.animeSeries = null; state.animeChar = null;
    if (!sec) { state.section = "Home"; return; }
    state.section = sec;
    if (sec === "Anime" && parts[1]) {
      var hit = CLIPS.filter(function (c) { return c.section === "Anime" && c.series && c.series.toLowerCase() === parts[1].toLowerCase(); })[0];
      if (hit) {
        state.animeSeries = hit.series;
        if (parts[2]) {
          var ch = CLIPS.filter(function (c) { return c.section === "Anime" && c.series === hit.series && c.title.toLowerCase() === parts[2].toLowerCase(); })[0];
          if (ch) state.animeChar = ch.title;
        }
      }
    }
  }
  var baseTitle = document.title, metaDesc = document.querySelector('meta[name="description"]'), baseDesc = metaDesc ? metaDesc.getAttribute("content") : "";
  var renderBase = render;
  render = function () {
    if (!state.animeSeries) state.animeChar = null;
    grid.classList.remove("in-series", "char-detail");
    countEl.style.display = "";
    renderBase();
    document.documentElement.classList.toggle("char-view", state.section === "Anime" && !!state.animeSeries && !!state.animeChar);
    if (state.section === "Anime" && state.animeSeries) { dockTabsWrap.hidden = true; qualityFilters.textContent = ""; }
    if (state.section === "Anime" && !state.animeSeries) animeEmpty.textContent = state.animeSub === COMBO ? "No anime found for this letter." : "Intro for Edit is coming soon.";
    syncTopNav();
    var onChar = state.section === "Anime" && state.animeSeries && state.animeChar;
    document.title = onChar ? state.animeChar + " Flow Frames, Twixtors, Vocals & Manga Panels | Ani - Clips" : baseTitle;
    if (metaDesc) metaDesc.setAttribute("content", onChar ? "Free 4K " + state.animeChar + " flow frames, twixtor clips, clean vocals and manga panels from " + state.animeSeries + " for anime edits and AMVs." : baseDesc);
    placeTools();
    staggerIn();
    var hh = hashFromState();
    if ((location.hash || "") !== hh) {
      var url = location.pathname + location.search + hh;
      if (navFromHistory || firstRender) history.replaceState(null, "", url); else history.pushState(null, "", url);
    }
    firstRender = false; navFromHistory = false;
  };
  function onHistoryNav() {
    if ((location.hash || "") !== hashFromState()) { applyHash(); navFromHistory = true; fadeMain(function () { render(); }); }
  }
  window.addEventListener("popstate", onHistoryNav);
  window.addEventListener("hashchange", onHistoryNav);

  // ---------- Background wave: on/off + safety switch for slow devices ----------
  (function waveInit() {
    var root = document.documentElement;
    if (typeof WAVE_STRENGTH === "undefined" || WAVE_STRENGTH <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("no-wave");
      return;
    }
    var map = document.getElementById("bgWaveMap");
    if (map) map.setAttribute("scale", WAVE_STRENGTH);
    // If the device is struggling (under ~22 frames per second), switch the wave off automatically.
    setTimeout(function () {
      var n = 0, sum = 0, last = 0;
      requestAnimationFrame(function tick(t) {
        if (last && t - last < 500) { sum += t - last; n++; }
        last = t;
        if (n < 60) requestAnimationFrame(tick);
        else if (sum / n > 45) root.classList.add("no-wave");
      });
    }, 2500);
  })();

  // ---------- Scene colours: the glass, haze and shadows pick their colours from the current background picture ----------
  var sceneCache = {};
  function applyScene(url) {
    function put(o) {
      var st = document.documentElement.style;
      st.setProperty("--tr", o.t[0]); st.setProperty("--tg", o.t[1]); st.setProperty("--tb", o.t[2]);
      st.setProperty("--lr", o.l[0]); st.setProperty("--lg", o.l[1]); st.setProperty("--lb", o.l[2]);
      st.setProperty("--sr", o.s[0]); st.setProperty("--sg", o.s[1]); st.setProperty("--sb", o.s[2]);
    }
    if (sceneCache[url]) { put(sceneCache[url]); return; }
    var im = new Image();
    im.onload = function () {
      try {
        var W = 32, H = 18, cv = document.createElement("canvas");
        cv.width = W; cv.height = H;
        var cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, W, H);
        var d = cx.getImageData(0, 0, W, H).data, px = [], i;
        for (i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2], 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]]);
        px.sort(function (p, q) { return p[3] - q[3]; });
        var n = px.length;
        function avg(from, to) {
          var r = 0, g = 0, b = 0, k;
          for (k = from; k < to; k++) { r += px[k][0]; g += px[k][1]; b += px[k][2]; }
          var m = to - from; return [r / m, g / m, b / m];
        }
        function boost(c, f) {
          var m = (c[0] + c[1] + c[2]) / 3;
          return c.map(function (v) { return Math.max(0, Math.min(255, Math.round(m + (v - m) * f))); });
        }
        var out = {
          t: boost(avg(Math.floor(n * 0.2), Math.floor(n * 0.9)), 1.35),
          l: boost(avg(Math.floor(n * 0.85), n), 1.2),
          s: boost(avg(0, Math.floor(n * 0.25)), 1.1).map(function (v) { return Math.round(v * 0.7); })
        };
        sceneCache[url] = out; put(out);
      } catch (e) { /* colours stay on their defaults */ }
    };
    im.src = url;
  }
  applyScene("images/bg.jpg");

  applyHash();
  render();
})();
