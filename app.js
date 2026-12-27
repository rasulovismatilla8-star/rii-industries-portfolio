// Сайт-портфолио из нескольких «окон». Всё содержимое приходит из data.js, его собирает U.L.T.R.O.N.
(() => {
  "use strict";
  const S = window.SITE, $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const add = (parent, ...kids) => { parent.append(...kids); return parent; };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const many = (n, a, b, c) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c}`;
  const view = $("#view"), story = S.story, goals = S.goals || [], projects = S.projects;
  const link = (href, text, cls) => { const a = el("a", cls, text); a.href = href; if (/^https:/.test(href)) { a.target = "_blank"; a.rel = "noopener"; } return a; };
  const image = (src, alt, lazy = true) => { const i = el("img"); i.src = src; i.alt = alt; if (lazy) i.loading = "lazy"; return i; };

  document.title = `${S.brand} — портфолио`;
  $(".brand").textContent = S.brand;
  if (S.github) $(".gh").href = S.github; else $(".gh").remove();

  const PAGES = [["", "Главная"], ["projects", "Проекты"], story && ["game", "Игра"], goals.length && ["goals", "Цели"], ["about", "Обо мне"]].filter(Boolean);
  const nav = $("#nav"), ind = $(".ind", nav);
  for (const [k, label] of PAGES) { const a = link("#/" + k, label); a.dataset.k = k; nav.append(a); }

  // ---------- фон главной: кадры медленно сменяют друг друга
  const layers = $$("#bg i"), hero = S.hero || [];
  let slide = 0, top = 0, timer = 0, caption = null;
  function nextSlide() {
    if (!hero.length) return;
    const s = hero[slide % hero.length], layer = layers[(top ^= 1)];
    layer.style.backgroundImage = `url("${s.src}")`;
    layers.forEach((l) => l.classList.toggle("on", l === layer));
    if (caption) caption.textContent = s.label;
    slide++;
  }
  function background(on) {
    document.body.classList.toggle("home", on);
    clearInterval(timer);
    if (on) { nextSlide(); if (!still) timer = setInterval(nextSlide, 5200); }
  }

  // ---------- просмотр кадра на весь экран
  const box = $("#box"); let shots = [], at = 0, title = "";
  const show = (i) => { at = (i + shots.length) % shots.length; $("img", box).src = shots[at].src; $("img", box).alt = `${title}: ${shots[at].label}`; $("p", box).textContent = `${title}. ${shots[at].label}`; };
  const zoom = (name, list, i) => { title = name; shots = list; show(i); box.showModal(); };
  $(".x", box).onclick = () => box.close(); $(".prev", box).onclick = () => show(at - 1); $(".next", box).onclick = () => show(at + 1);
  box.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });

  const heading = (text, sub) => add(el("header", "head"), el("h1", "", text), ...(sub ? [el("p", "", sub)] : []));
  const rise = (items) => items.forEach((e, i) => { e.classList.add("rise"); e.style.setProperty("--i", i); });

  // ---------- окна
  function home() {
    const page = el("section", "page home-page"), main = el("div", "home-main");
    const h = el("h1", "home-title");
    S.headline.split(" ").forEach((w, i) => { const s = el("span", "w", w); s.style.setProperty("--i", i); h.append(s, " "); });
    const menu = el("nav", "menu"); menu.setAttribute("aria-label", "Главное меню");
    const items = [["projects", "Проекты", many(projects.length, "работа", "работы", "работ")], story && ["game", "Как создавалась игра", story.title],
      goals.length && ["goals", "Мои цели", many(goals.length, "цель", "цели", "целей")], ["about", "Обо мне", S.tagline || ""]].filter(Boolean);
    for (const [k, label, note] of items) menu.append(add(link("#/" + k, ""), el("b", "", label), el("small", "", note), el("i", "", "→")));
    rise([...menu.children]);
    add(main, el("p", "eyebrow", S.brand), h, el("p", "sub", S.sub), menu);
    caption = el("p", "slide-cap");
    add(page, main, caption);
    return page;
  }

  function card(p, i) {
    const a = link("#/p/" + i, "", "card");
    const pic = el("span", "pic"); pic.append(image(p.shots[0].thumb, p.title));
    add(a, pic, el("h3", "", p.title), el("p", "", p.desc));
    return a;
  }
  let filter = "all";
  function projectsPage() {
    const page = el("section", "page"), chips = el("div", "chips"), grid = el("div", "grid");
    const kinds = [["all", "Все"], ["game", "Игры"], ["web", "Сайты и программы"]];
    const fill = () => {
      grid.innerHTML = "";
      const list = projects.map((p, i) => [p, i]).filter(([p]) => filter === "all" || (filter === "game") === (p.type === "game"))
        .sort((a, b) => Number(b[0].big) - Number(a[0].big));
      for (const [p, i] of list) { const c = card(p, i); if (p.big) c.classList.add("wide"); grid.append(c); }
      rise([...grid.children]);
      $$("button", chips).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === filter)));
    };
    for (const [k, label] of kinds) { const b = el("button", "", label); b.type = "button"; b.dataset.k = k; b.onclick = () => { filter = k; fill(); }; chips.append(b); }
    add(page, heading("Проекты", "Нажми на проект, чтобы открыть кадры."), chips, grid);
    fill();
    return page;
  }

  function projectPage(i) {
    const p = projects[i];
    if (!p) return projectsPage();
    const page = el("section", "page project"), stage = el("button", "stage"), strip = el("div", "strip"), cap = el("p", "cap");
    stage.type = "button"; stage.setAttribute("aria-label", "Открыть кадр на весь экран");
    const imgs = p.shots.map((s) => image(s.src, `${p.title}: ${s.label}`, false));
    stage.append(...imgs);
    let k = 0;
    const pick = (n) => {
      k = (n + p.shots.length) % p.shots.length;
      imgs.forEach((im, j) => im.classList.toggle("on", j === k));
      $$("button", strip).forEach((b, j) => b.setAttribute("aria-current", String(j === k)));
      cap.textContent = p.shots[k].label;
    };
    p.shots.forEach((s, j) => { const b = el("button"); b.type = "button"; b.setAttribute("aria-label", s.label); b.append(image(s.thumb, "")); b.onclick = () => pick(j); strip.append(b); });
    stage.onclick = () => zoom(p.title, p.shots, k);
    const side = el("div", "info");
    const code = p.github ? link(p.github, "Код на GitHub", "pill") : el("span", "lock", "Код закрыт");
    const move = el("div", "move");
    add(move, link("#/p/" + ((i - 1 + projects.length) % projects.length), "← Предыдущий"), link("#/p/" + ((i + 1) % projects.length), "Следующий →"));
    add(side, link("#/projects", "← Все проекты", "back"), el("h1", "", p.title), el("p", "", p.desc), code);
    if (story && p.title === story.title) side.append(link("#/game", "Как создавалась игра", "pill ghost"));
    side.append(move);
    add(page, add(el("div", "gallery"), stage, cap, strip), side);
    pick(0);
    page.keys = (key) => { if (key === "ArrowLeft") pick(k - 1); if (key === "ArrowRight") pick(k + 1); };
    return page;
  }

  function gamePage() {
    const page = el("section", "page game");
    add(page, heading(story.title, story.intro));
    if (story.video) {
      const v = el("video", "trailer"); v.src = story.video; v.controls = true; v.playsInline = true; v.preload = "metadata"; v.poster = story.poster || "";
      page.append(v);
    }
    const facts = el("dl", "facts");
    for (const [n, label] of story.facts || []) facts.append(add(el("div"), el("dt", "", String(n)), el("dd", "", label)));
    const steps = el("ol", "steps");
    for (const s of story.steps || []) steps.append(add(el("li"), el("span", "v", s.v), add(el("div"), el("h3", "", s.title), el("p", "", s.text))));
    const gal = el("div", "gal");
    (story.shots || []).forEach((s, i) => { const b = el("button"); b.type = "button"; add(b, image(s.thumb, s.label), el("span", "", s.label)); b.onclick = () => zoom(story.title, story.shots, i); gal.append(b); });
    add(page, facts, el("h2", "", "Как шла работа"), steps, el("h2", "", "Кадры из игры"), gal);
    if (story.note) page.append(el("p", "note", story.note));
    return page;
  }

  function goalsPage() {
    const page = el("section", "page goals-page"), list = el("div", "goals");
    goals.forEach((g, i) => list.append(add(el("article"), el("span", "n", String(i + 1).padStart(2, "0")), el("h3", "", g.title), el("p", "", g.text || ""))));
    rise([...list.children]);
    add(page, heading("Мои цели", "То, к чему я иду."), list);
    return page;
  }

  function aboutPage() {
    const page = el("section", "page about-page"), facts = el("dl", "facts");
    for (const [n, label] of S.facts || []) facts.append(add(el("div"), el("dt", "", String(n)), el("dd", "", label)));
    add(page, heading("Обо мне"), el("p", "lead", S.about), facts);
    if (S.soon && S.soon.title) add(page, add(el("div", "soon"), el("p", "soon-tag", S.soon.tag || "Скоро"), el("h2", "", S.soon.title), el("p", "", S.soon.text || "")));
    if (S.github) page.append(link(S.github, "Открыть мой GitHub", "pill"));
    return page;
  }

  // ---------- переходы между окнами
  let current = null;
  function route(first) {
    const [name, arg] = location.hash.replace(/^#\/?/, "").split("/");
    const make = () => {
      const key = name === "p" ? "projects" : PAGES.some(([k]) => k === name) ? name : "";
      caption = null;
      current = name === "p" ? projectPage(Number(arg) || 0) : key === "projects" ? projectsPage() : key === "game" ? gamePage() : key === "goals" ? goalsPage() : key === "about" ? aboutPage() : home();
      view.replaceChildren(current);
      scrollTo(0, 0);
      background(key === "" && name !== "p");
      $$("a", nav).forEach((a) => a.setAttribute("aria-current", a.dataset.k === key ? "page" : "false"));
      moveInd();
    };
    if (box.open) box.close();
    if (!first && !still && document.startViewTransition) document.startViewTransition(make); else make();
  }
  function moveInd() {
    const a = $('a[aria-current="page"]', nav);
    if (a) { ind.style.width = a.offsetWidth + "px"; ind.style.transform = `translateX(${a.offsetLeft}px)`; }
  }
  addEventListener("hashchange", () => route(false));
  addEventListener("resize", moveInd);
  addEventListener("keydown", (e) => {
    if (box.open) return;
    if (current && current.keys) current.keys(e.key);
    const items = $$(".menu a");
    if (items.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const i = items.indexOf(document.activeElement);
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
    }
    if (e.key === "Escape" && location.hash.length > 2) location.hash = location.hash.startsWith("#/p/") ? "#/projects" : "#/";
  });
  route(true);
  document.fonts.ready.then(moveInd);
})();
