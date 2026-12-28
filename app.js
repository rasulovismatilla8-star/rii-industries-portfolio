// Сайт-портфолио как рабочий стол: вместо прокрутки — окна. Всё содержимое приходит из data.js, его собирает U.L.T.R.O.N.
(() => {
  "use strict";
  const S = window.SITE, $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const add = (parent, ...kids) => { parent.append(...kids.filter(Boolean)); return parent; };
  const btn = (cls, text, fn, label) => { const b = el("button", cls, text); b.type = "button"; b.onclick = fn; if (label) b.setAttribute("aria-label", label); return b; };
  const link = (href, text, cls) => { const a = el("a", cls, text); a.href = href; a.target = "_blank"; a.rel = "noopener"; return a; };
  const blur = {};                                                       // размытые заготовки: видны, пока грузится картинка
  [S.hero, (S.story || {}).shots, ...(S.projects || []).map((p) => p.shots)].forEach((l) => (l || []).forEach((s) => { if (s.blur) blur[s.src] = blur[s.thumb] = s.blur; }));
  const image = (src, alt) => { const i = el("img"); if (blur[src]) { i.style.background = `url("${blur[src]}") center/cover`; i.onload = () => { i.style.background = ""; }; } i.src = src; i.alt = alt; i.draggable = false; return i; };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = () => innerWidth < 760;
  const projects = S.projects || [], story = S.story, goals = S.goals || [];
  const KIND = { game: "Игра", web: "Сайт", bot: "Бот", python: "Бот", app: "Программа", video: "Видео" };
  const isGame = (p) => p.type === "game", isSite = (p) => p.type === "web" || p.type === "site";
  document.title = `${S.brand}. ${S.headline}`;

  // ---------- обои: один и тот же вид города днём, на закате и ночью
  const wall = $("#wall"), sky = $(".sky"), range = $(".sky input"), clock = $(".clock"), layers = [];
  const W = S.wall || [], small = innerWidth < 900 || (navigator.connection || {}).saveData;
  function layer(w, i) {
    const box = el("div", "layer"); box.style.backgroundImage = `url("${w.poster}")` + (w.blur ? `,url("${w.blur}")` : "");
    let v = null;
    if (w.video && !still && !(navigator.connection || {}).saveData) {
      v = el("video"); v.muted = v.loop = v.playsInline = true; v.preload = "none"; v.src = small && w.small ? w.small : w.video;
      v.onplaying = () => v.classList.add("on"); box.append(v);
    }
    wall.append(box); return { box, v, at: W.length > 1 ? i / (W.length - 1) : 0 };
  }
  W.forEach((w, i) => layers.push(layer(w, i)));
  let light = 1, idle = 0;
  function setSky(k, goal = k) {                                         // goal — куда едет время само: грузим только этот ролик
    light = k;
    layers.forEach((l, i) => {
      const next = layers[i + 1], o = !next || k <= l.at ? (i === 0 ? 1 : Math.max(0, Math.min(1, (k - layers[i - 1].at) / (l.at - layers[i - 1].at)))) : 1;
      l.box.style.opacity = o; l.shown = o > 0.01 && !(next && k >= next.at);
      if (l.v) { if (l.shown && !document.hidden && (goal === k || Math.abs(l.at - goal) < .01)) l.v.play().catch(() => {}); else l.v.pause(); }
    });
    const m = Math.round((16.4 + k * 5) * 12) * 5;                      // 16:25 … 21:25
    clock.textContent = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
    range.value = k * 100; range.style.setProperty("--k", k);
    document.body.classList.toggle("day", k < 0.5);
  }
  if (W.length > 1) {
    sky.hidden = false;
    range.oninput = () => { cancelAnimationFrame(idle); sky.classList.add("used"); setSky(range.value / 100); };
  } else if (!W.length && (S.hero || []).length) wall.append(Object.assign(el("div", "layer"), { style: `background-image:url("${S.hero[0].src}")` }));
  function sweep(from, to, ms) {
    if (still) return setSky(to);
    const t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; setSky(from + (to - from) * e, k < 1 ? to : undefined); if (k < 1) idle = requestAnimationFrame(step); };
    idle = requestAnimationFrame(step);
  }
  document.addEventListener("visibilitychange", () => setSky(light));

  // ---------- первый экран
  $(".brand").textContent = S.brand; $(".brand").onclick = () => closeAll();
  const hero = $("#hero"), cut = S.headline.indexOf(". ");
  const h1 = el("h1");
  (cut > 0 ? [S.headline.slice(0, cut + 1), S.headline.slice(cut + 2)] : [S.headline]).forEach((t, i) => h1.append(el("span", i ? "l2" : "l1", t)));
  add(hero, h1, el("p", "", S.sub), add(el("div", "cta"), btn("go", "Смотреть проекты", (e) => open("projects", e.currentTarget)),
    story && story.video ? btn("go soft", "Трейлер моей игры", (e) => open("game", e.currentTarget)) : null));

  // ---------- окна
  const stage = $("#stage"), wins = new Map(); let z = 10;
  const SIZE = { projects: [1060, 660], project: [1040, 690], game: [1000, 680], goals: [820, 520], about: [820, 520] };
  const PLACE = { projects: [.5, .42], project: [.62, .55], game: [.42, .5], goals: [.3, .4], about: [.72, .45] };
  function rect(id) {
    const top = 64, H = innerHeight - top - 122, w = Math.min(SIZE[id][0], innerWidth - 48), h = Math.min(SIZE[id][1], H);
    return { w, h, x: Math.max(24, (innerWidth - w) * PLACE[id][0]), y: top + Math.max(0, (H - h) * PLACE[id][1]) };
  }
  function place(win, r) { Object.assign(win.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" }); }
  function front(win) { win.style.zIndex = ++z; $$(".win").forEach((w) => w.classList.toggle("active", w === win)); lights(); }
  function lights() { const active = $(".win.active"); $$("#dock [data-id]").forEach((b) => { b.classList.toggle("open", wins.has(b.dataset.id)); b.classList.toggle("now", !!active && active.dataset.id === b.dataset.id); }); document.body.classList.toggle("busy", wins.size > 0); }
  function from(win, origin, back) {                                     // окно вырастает из того, на что нажали, и туда же уходит
    if (still) return null;
    const a = win.getBoundingClientRect(), o = (origin && origin.isConnected && origin.getBoundingClientRect()) || { left: a.left + a.width / 2 - 40, top: innerHeight, width: 80, height: 60 };
    const s = Math.max(.06, o.width / a.width), f = { transform: `translate(${o.left + o.width / 2 - a.left - a.width / 2}px, ${o.top + o.height / 2 - a.top - a.height / 2}px) scale(${s})`, opacity: 0 }, t = { transform: "none", opacity: 1 };
    return win.animate(back ? [t, f] : [f, { opacity: 1, offset: .35 }, t], { duration: back ? 260 : 460, easing: back ? "cubic-bezier(.5,0,.8,.4)" : "cubic-bezier(.16,1,.3,1)", fill: back ? "forwards" : "none" });
  }
  function open(id, origin, arg, quiet) {
    if (!MAKE[id]) return;
    let win = wins.get(id);
    const fresh = !win;
    if (fresh) {
      win = el("article", "win"); win.dataset.id = id; win.tabIndex = -1; win.setAttribute("role", "dialog");
      const bar = add(el("header", "bar"), el("h2"), el("div", "slot"), btn("ctl max", "", () => { win.classList.toggle("full"); }, "Во весь экран"), btn("ctl shut", "", () => close(id), "Закрыть окно"));
      add(win, bar, el("div", "body")); win.origin = origin; wins.set(id, win); stage.append(win);
      place(win, rect(id)); drag(win, bar); win.addEventListener("pointerdown", () => { if (!win.classList.contains("active")) { front(win); note(id, win.arg, true); } }, true);
      bar.ondblclick = (e) => { if (!e.target.closest("button,a")) win.classList.toggle("full"); };
    }
    if (fresh || (arg !== undefined && arg !== win.arg)) {
      const body = $(".body", win), slot = $(".slot", win); if (win.leave) { win.leave(); win.leave = null; }
      body.replaceChildren(); slot.replaceChildren(); win.arg = arg;
      const title = MAKE[id](body, slot, arg, win); $("h2", win).textContent = title; win.setAttribute("aria-label", title);
      if (!fresh && !still) body.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: "ease-out" });
    }
    front(win); if (fresh) from(win, origin);
    win.focus({ preventScroll: true }); if (!quiet) note(id, win.arg);
  }
  function close(id, quiet) {
    const win = wins.get(id); if (!win) return;
    if (win.leave) win.leave(); wins.delete(id); win.inert = true;
    const a = from(win, win.origin, true); if (a) a.onfinish = () => win.remove(); else win.remove();
    const rest = [...wins.values()].sort((x, y) => y.style.zIndex - x.style.zIndex)[0];
    if (rest) front(rest); else lights();
    if (!quiet) note(rest ? rest.dataset.id : "", rest && rest.arg, true);
  }
  const closeAll = () => [...wins.keys()].forEach((k) => close(k));
  function drag(win, bar) {
    let d = null;
    bar.addEventListener("pointerdown", (e) => { if (e.button || phone() || win.classList.contains("full") || e.target.closest("button,a")) return; d = { x: e.clientX - win.offsetLeft, y: e.clientY - win.offsetTop }; bar.setPointerCapture(e.pointerId); win.classList.add("drag"); });
    bar.addEventListener("pointermove", (e) => { if (!d) return; win.style.left = Math.max(120 - win.offsetWidth, Math.min(innerWidth - 120, e.clientX - d.x)) + "px"; win.style.top = Math.max(8, Math.min(innerHeight - 120, e.clientY - d.y)) + "px"; });
    const up = () => { d = null; win.classList.remove("drag"); }; bar.addEventListener("pointerup", up); bar.addEventListener("pointercancel", up);
  }
  addEventListener("resize", () => wins.forEach((w, id) => place(w, rect(id))));

  // адрес окна: на любое можно дать ссылку, «назад» в браузере закрывает верхнее
  const hashOf = (id, arg) => id ? "#/" + id + (id === "project" ? "/" + (arg + 1) : "") : "#/";
  function note(id, arg, replace) { const h = hashOf(id, arg); if (location.hash !== h && !(h === "#/" && !location.hash)) history[replace ? "replaceState" : "pushState"](null, "", h); }
  function route() {
    const [id, n] = location.hash.replace(/^#\/?/, "").split("/");
    if (!id) return closeAll();
    if (id === "project") { if (projects[n - 1]) open("project", null, n - 1, true); } else if (MAKE[id] && ICONS.some((i) => i.id === id)) open(id, null, undefined, true);
  }
  addEventListener("popstate", route);
  addEventListener("keydown", (e) => {
    if ($("#box").open) return;
    const top = $(".win.active"); if (!top) return;
    if (e.key === "Escape") close(top.dataset.id);
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && !/^(INPUT|VIDEO|IFRAME)$/.test(document.activeElement.tagName) && top.turn) top.turn(e.key === "ArrowRight" ? 1 : -1);
  });

  // ---------- просмотр кадра на весь экран
  const box = $("#box"); let list = [], at = 0, who = "";
  const show = (i) => { at = (i + list.length) % list.length; $("img", box).src = list[at].src; $("p", box).textContent = `${who}. ${list[at].label}`; $("img", box).alt = $("p", box).textContent; };
  const zoom = (name, shots, i) => { who = name; list = shots; show(i); box.showModal(); };
  $(".x", box).onclick = () => box.close(); $(".prev", box).onclick = () => show(at - 1); $(".next", box).onclick = () => show(at + 1);
  box.onclick = (e) => { if (e.target === box) box.close(); };
  box.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });

  // ---------- галерея: большой кадр и лента под ним
  function gallery(win, name, shots, cls) {
    const g = el("div", "gal " + (cls || "")), big = el("div", "big"), strip = el("div", "strip"), cap = el("p", "cap");
    let i = 0;
    const go = (n, d) => {
      i = (n + shots.length) % shots.length; const s = shots[i], im = image(s.src, `${name}: ${s.label}`);
      im.className = s.phone ? "phone" : ""; im.onclick = () => zoom(name, shots, i); big.style.setProperty("--bg", `url("${new URL(s.thumb, location.href)}")`);
      const old = $$("img", big); big.append(im); cap.textContent = s.label; $$("button", strip).forEach((b, k) => b.classList.toggle("on", k === i));
      if (still || !d) old.forEach((o) => o.remove());
      else { im.animate([{ transform: `translateX(${d * 60}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.16,1,.3,1)" }); old.forEach((o) => { o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" }).onfinish = () => o.remove(); }); }
    };
    shots.forEach((s, k) => { const b = btn("", undefined, () => k !== i && go(k, k > i ? 1 : -1), s.label); b.append(image(s.thumb, "")); strip.append(b); });
    if (shots.length > 1) { big.append(btn("arr prev", "", () => go(i - 1, -1), "Предыдущий кадр"), btn("arr next", "", () => go(i + 1, 1), "Следующий кадр")); win.turn = (d) => go(i + d, d); }
    add(g, big, add(el("div", "under"), shots.length > 1 ? strip : null, cap)); go(0); return g;
  }
  const tabs = (slot, names, fn) => { const t = el("div", "tabs"); t.setAttribute("role", "tablist"); names.forEach((n, i) => { const b = btn("", n, () => { $$("button", t).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); }); fn(i); }); b.setAttribute("role", "tab"); t.append(b); }); slot.append(t); t.firstChild.click(); return t; };

  // ---------- содержимое окон
  const MAKE = {
    projects(body, slot, _, win) {
      const groups = [["Все", projects], ["Игры", projects.filter(isGame)], ["Сайты", projects.filter(isSite)], ["Боты и программы", projects.filter((p) => !isGame(p) && !isSite(p))]].filter((g) => g[1].length);
      const grid = el("div", "grid"), foot = el("div", "pages"); add(body, grid, foot); body.classList.add("shelf");
      let page = 0, set = projects;
      const per = () => phone() ? 4 : 6;
      const draw = (d) => {
        const n = Math.ceil(set.length / per()); page = Math.max(0, Math.min(n - 1, page));
        grid.replaceChildren(...set.slice(page * per(), (page + 1) * per()).map((p, i) => {
          const c = btn("tile", undefined, () => open("project", c, projects.indexOf(p))), pic = el("span", "pic"), s = p.shots.find((x) => !x.phone) || p.shots[0];
          const im = image(s.thumb, ""); if (s.phone) im.className = "phone"; pic.append(im);
          if (p.live) pic.append(el("i", "badge", "Можно открыть"));
          add(c, pic, add(el("span", "cap"), el("b", "", p.title), el("small", "", KIND[p.type] || "Проект")));
          if (!still) c.animate([{ opacity: 0, transform: d === undefined ? "translateY(24px)" : `translateX(${d * 70}px)` }, { opacity: 1, transform: "none" }], { duration: 420, delay: i * 35, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
          return c;
        }));
        foot.replaceChildren(); if (n < 2) return;
        add(foot, btn("arr prev", "", () => turn(-1), "Назад"), ...Array.from({ length: n }, (_, k) => { const b = btn("dot" + (k === page ? " on" : ""), "", () => { const s = Math.sign(k - page); page = k; draw(s); }, `Страница ${k + 1}`); return b; }), btn("arr next", "", () => turn(1), "Дальше"));
        foot.firstChild.disabled = page === 0; foot.lastChild.disabled = page === n - 1;
      };
      const turn = win.turn = (d) => { const n = Math.ceil(set.length / per()), to = Math.max(0, Math.min(n - 1, page + d)); if (to !== page) { page = to; draw(d); } };
      swipe(grid, turn); tabs(slot, groups.map((g) => g[0]), (i) => { set = groups[i][1]; page = 0; draw(); });
      return "Проекты";
    },
    project(body, slot, i, win) {
      const p = projects[i], n = projects.length, view = el("div", "view"), g = gallery(win, p.title, p.shots);
      const turn = win.turn; view.append(g); swipe(view, turn || (() => {}));
      const side = el("div", "side"), acts = el("div", "acts"); let frame = null, run;
      const toggle = () => {
        if (frame) { frame.remove(); frame = null; g.hidden = false; win.turn = turn; run.textContent = "Запустить здесь"; view.classList.remove("live"); return; }
        frame = el("iframe"); frame.src = p.live; frame.title = p.title; frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock"); frame.allow = "fullscreen; autoplay";
        g.hidden = true; win.turn = null; view.append(frame); view.classList.add("live"); run.textContent = "Вернуть кадры";
      };
      if (p.live) { if (!phone()) acts.append(run = btn("go", "Запустить здесь", toggle)); acts.append(link(p.live, "Открыть сайт", phone() ? "go" : "go soft")); }
      if (p.title === (story || {}).title) acts.append(btn("go", "Как я её делаю", (e) => open("game", e.currentTarget)));
      if (p.github) acts.append(link(p.github, "Код на GitHub", "go soft"));
      add(side, el("small", "kind", KIND[p.type] || "Проект"), el("h3", "", p.title), el("p", "", p.desc), acts, p.live || p.github || p.title === (story || {}).title ? null : el("p", "quiet", "Пока только кадры: код закрыт."),
        add(el("div", "turn"), btn("arr prev", "", () => open("project", null, (i - 1 + n) % n), "Предыдущий проект"), el("span", "", `${i + 1} из ${n}`), btn("arr next", "", () => open("project", null, (i + 1) % n), "Следующий проект")));
      add(body, view, side); body.classList.add("split"); return p.title;
    },
    game(body, slot, _, win) {
      const film = () => { const v = el("video", "film"); v.controls = true; v.playsInline = true; v.preload = "metadata"; v.src = story.video; if (story.poster) v.poster = story.poster; if (story.blur) v.style.background = `#000 url("${story.blur}") center/contain no-repeat`; return v; };
      const made = () => {
        const w = el("div", "made"), left = el("div", "lead"), facts = el("dl", "facts");
        (story.facts || []).forEach(([a, b]) => add(facts, add(el("div"), el("dt", "", a), el("dd", "", b)))); add(left, el("p", "", story.intro), facts);
        const steps = el("ol", "steps"), text = el("div", "what"); 
        (story.steps || []).forEach((s, i) => { const b = btn("", undefined, () => { $$("button", steps).forEach((x, k) => { x.classList.toggle("on", x === b); x.classList.toggle("past", k < i); }); text.replaceChildren(el("h3", "", s.title), el("p", "", s.text)); if (!still) text.animate([{ opacity: 0, transform: "translateX(16px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "ease-out" }); }); add(b, el("i"), el("span", "", s.v)); steps.append(add(el("li"), b)); });
        add(w, left, add(el("div", "way"), steps, text)); const all = $$("button", steps); if (all.length) all[all.length - 1].click();
        win.turn = (d) => { const k = all.findIndex((b) => b.classList.contains("on")); (all[k + d] || {}).click?.(); }; return w;
      };
      const views = [story.video && ["Трейлер", film], ["Как создавалась", made], (story.shots || []).length && ["Кадры", () => gallery(win, story.title, story.shots, "wide")], story.note && ["Авторы", () => el("p", "note", story.note)]].filter(Boolean);
      win.leave = () => $$("video", body).forEach((v) => v.pause());
      tabs(slot, views.map((v) => v[0]), (i) => { win.leave && $$("video", body).forEach((v) => v.pause()); win.turn = null; body.replaceChildren(views[i][1]()); });
      return story.title;
    },
    goals(body, slot, _, win) {
      const names = el("div", "names"), big = el("div", "goal"); body.classList.add("aims");
      goals.forEach((g, i) => { const b = btn("", g.title, () => { $$("button", names).forEach((x) => x.classList.toggle("on", x === b)); big.replaceChildren(el("h3", "", g.title), el("p", "", g.text || "")); if (!still) big.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.16,1,.3,1)" }); }); if (g.done) b.classList.add("done"); names.append(b); });
      add(body, names, big); const all = $$("button", names); all[0].click(); win.turn = (d) => { const k = all.findIndex((b) => b.classList.contains("on")); all[(k + d + all.length) % all.length].click(); };
      return "Цели";
    },
    about(body) {
      body.classList.add("me"); const age = (S.headline.match(/\b1\d\b/) || [])[0];
      const facts = el("dl", "facts"); (S.facts || []).forEach(([a, b]) => add(facts, add(el("div"), el("dt", "", String(a)), el("dd", "", b))));
      add(body, age ? add(el("div", "age"), el("b", "", age), el("span", "", "лет")) : null, add(el("div", "txt"), el("p", "", S.about), facts, S.github ? add(el("div", "acts"), link(S.github, "Мой GitHub", "go")) : null));
      return "Обо мне";
    },
  };
  function swipe(node, fn) { let x = null, y = 0; node.addEventListener("touchstart", (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true }); node.addEventListener("touchend", (e) => { if (x === null) return; const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; x = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) fn(dx < 0 ? 1 : -1); }, { passive: true }); }

  // ---------- док
  const thumb = (n) => { const p = projects[n]; return p ? (p.shots.find((s) => !s.phone) || p.shots[0]).thumb : ""; };
  const SVG = { goals: '<svg viewBox="0 0 48 48"><path d="M14 40V9m0 2c8-5 13 5 22 0v16c-9 5-14-5-22 0"/></svg>', gh: '<svg viewBox="0 0 24 24" class="solid"><path d="M12 .8a11.4 11.4 0 0 0-3.6 22.2c.6.1.8-.2.8-.5v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.5-.3-5.2-1.3-5.2-5.6 0-1.3.4-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.1-1.2 3.1-1.2.7 1.6.3 2.8.2 3.1.7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.3-5.2 5.6.4.3.8 1 .8 2.1v3.1c0 .3.2.7.8.6A11.4 11.4 0 0 0 12 .8Z"/></svg>' };
  const ICONS = [{ id: "projects", name: "Проекты", pics: [thumb(3), thumb(2), thumb(1)].filter(Boolean) }, story && { id: "game", name: "Моя игра", pics: [thumb(0)] }, goals.length && { id: "goals", name: "Цели", svg: SVG.goals }, { id: "about", name: "Обо мне", word: (S.headline.match(/\b1\d\b/) || ["Я"])[0] }].filter(Boolean);
  const dock = $("#dock");
  for (const it of ICONS) {
    const face = el("span", "face " + it.id); if (it.pics) it.pics.forEach((s) => face.append(image(s, ""))); if (it.svg) face.innerHTML = it.svg; if (it.word) face.textContent = it.word;
    const b = add(btn("", undefined, () => { const w = wins.get(it.id); if (w && w.classList.contains("active")) close(it.id); else open(it.id, face); }), face, el("span", "nm", it.name)); b.dataset.id = it.id; dock.append(b);
  }
  if (S.github) { const a = link(S.github, undefined, ""), face = el("span", "face gh"); face.innerHTML = SVG.gh; add(a, face, el("span", "nm", "GitHub")); dock.append(a); }

  const want = S.sky === "day" ? 0 : S.sky === "sunset" ? .5 : 1;
  if (layers.length > 1) { setSky(want ? 0 : 1); setTimeout(() => sweep(want ? 0 : 1, want, 3200), 500); } else setSky(1);
  document.body.classList.add("ready"); route();
})();
