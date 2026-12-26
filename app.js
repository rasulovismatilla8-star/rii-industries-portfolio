// Сайт-портфолио: всё содержимое приходит из data.js, его собирает U.L.T.R.O.N.
(() => {
  "use strict";
  const S = window.SITE, $ = (q, r = document) => r.querySelector(q);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (v) => Math.max(0, Math.min(1, v)), ease = (t) => 1 - Math.pow(1 - t, 3);
  const narrow = () => innerWidth <= 760;

  document.title = `${S.brand} — портфолио`;
  $(".brand").textContent = S.brand;
  document.querySelectorAll("a.gh").forEach((a) => { if (S.github) a.href = S.github; else a.remove(); });
  S.headline.split(" ").forEach((w, i) => { const s = el("span", "w", w); s.style.setProperty("--i", i); $(".head").append(s, " "); });
  $(".sub").textContent = S.sub;
  $(".foot").textContent = `${S.brand}, ${new Date().getFullYear()}`;
  S.about.split(" ").forEach((w) => $("#lead").append(el("span", "", w), " "));
  for (const [n, label] of S.facts) { const d = el("div"); d.append(el("dt", "", String(n)), el("dd", "", label)); $("#facts").append(d); }
  if (S.soon) { const s = $("#soon"); s.hidden = false; $(".soon-tag", s).textContent = S.soon.tag; $("h2", s).textContent = S.soon.title; $(".soon-text", s).textContent = S.soon.text; }

  const link = (p, cls) => {
    if (!p.github) return el("span", "lock", "Код закрыт");
    const a = el("a", cls, cls === "pill" ? "Код на GitHub" : "Код на GitHub ↗"); a.href = p.github; a.target = "_blank"; a.rel = "noopener"; return a;
  };

  // ---------- просмотр кадра на весь экран
  const box = $("#box"); let shots = [], at = 0, title = "";
  const show = (i) => { at = (i + shots.length) % shots.length; $("img", box).src = shots[at].src; $("img", box).alt = `${title}: ${shots[at].label}`; $("p", box).textContent = `${title}. ${shots[at].label}`; };
  const open = (p, i) => { shots = p.shots; title = p.title; show(i); box.showModal(); };
  $(".x", box).onclick = () => box.close(); $(".prev", box).onclick = () => show(at - 1); $(".next", box).onclick = () => show(at + 1);
  box.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });

  // ---------- стена кадров на первом экране
  const wallShots = S.projects.map((p) => p.shots[0]).filter((s) => s && !s.phone).slice(0, 10);
  const SPOTS = [[-.40, -.34], [.40, -.36], [-.46, .10], [.45, .06], [-.30, .40], [.31, .41], [-.02, -.46], [.03, .47], [-.66, -.14], [.66, .22]];
  const wall = wallShots.map((s) => { const i = el("img"); i.src = s.thumb; i.alt = ""; $("#wall").append(i); return i; });

  // ---------- большие проекты
  const bigs = S.projects.filter((p) => p.big).map((p) => {
    const sec = el("section", "big"), pin = el("div", "pin"), head = el("header"), screen = el("div", "screen"), foot = el("footer"), cap = el("span", "cap"), dots = el("span", "dots");
    sec.style.setProperty("--n", p.shots.length); sec.dataset.theme = p.light ? "light" : "dark";
    head.append(el("h2", "", p.title), el("p", "", p.desc));
    const imgs = p.shots.map((s) => { const i = el("img", s.phone ? "phone" : ""); i.src = s.src; i.alt = `${p.title}: ${s.label}`; i.loading = "lazy"; screen.append(i); dots.append(el("i")); return i; });
    foot.append(cap, dots, link(p, "pill"));
    pin.append(head, screen, foot); sec.append(pin); $("#work").append(sec);
    const st = { sec, screen, imgs, cap, dots: [...dots.children], p, k: -1 };
    screen.onclick = () => open(p, Math.max(0, st.k));
    return st;
  });

  // ---------- лента остальных работ
  const rail = $("#rail"), more = $("#more");
  for (const p of S.projects.filter((x) => !x.big)) {
    const it = el("article", "item"), b = el("button"), i = el("img"); b.type = "button"; b.setAttribute("aria-label", `Кадры проекта ${p.title}`);
    i.src = p.shots[0].thumb; i.alt = p.title; i.loading = "lazy"; b.append(i); b.onclick = () => open(p, 0);
    it.append(b, el("h3", "", p.title), el("p", "", p.desc), link(p, "")); rail.append(it);
  }
  if (!rail.children.length) more.hidden = true;

  const seen = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: .2 });
  document.querySelectorAll(".soon > *, .facts div, .end > *").forEach((e) => { e.classList.add("reveal"); seen.observe(e); });

  // ---------- прокрутка: считаем один раз за кадр
  const words = [...$("#lead").children], hero = $("#hero");
  let span = 0, queued = false;
  const measure = () => {
    if (narrow()) more.style.height = "";
    else { span = Math.max(0, rail.scrollWidth - innerWidth); more.style.height = `${innerHeight + span}px`; }
  };
  const progress = (sec) => clamp(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight - innerHeight));
  function frame() {
    queued = false;
    const h = innerHeight, w = innerWidth, hp = still ? 0 : ease(progress(hero));
    wall.forEach((img, i) => {
      const [x, y] = SPOTS[i % SPOTS.length], k = narrow() ? 1.25 : 1;
      const out = .9 + hp * .75;
      img.style.transform = `translate(-50%, -50%) translate3d(${x * w * out}px, ${y * h * out * k}px, ${-520 + hp * 520 + (i % 3) * 40}px) rotateY(${-x * 26 * (1 - hp)}deg) rotateX(${y * 18 * (1 - hp)}deg)`;
      img.style.opacity = (.34 + hp * .5) * (1 - clamp((progress(hero) - .82) / .18));
    });
    const lr = $("#lead").getBoundingClientRect(), lit = Math.round(clamp((h * .82 - lr.top) / (lr.height + h * .3)) * words.length);
    words.forEach((s, i) => s.classList.toggle("on", still || i < lit));
    let light = false;
    for (const b of bigs) {
      const r = b.sec.getBoundingClientRect();
      if (r.top < h * .5 && r.bottom > h * .5) light = !!b.p.light;
      if (r.bottom < -h || r.top > h * 2) continue;
      const enter = still ? 1 : ease(clamp((h - r.top) / h));
      b.screen.style.transform = `scale(${.82 + .18 * enter})`;
      const k = Math.min(b.imgs.length - 1, Math.floor(clamp(progress(b.sec) * 1.08 - .03) * b.imgs.length));
      if (k !== b.k) { b.k = k; b.imgs.forEach((im, i) => im.classList.toggle("on", i === k)); b.dots.forEach((d, i) => d.classList.toggle("on", i === k)); b.cap.textContent = b.p.shots[k].label; }
    }
    document.body.classList.toggle("light", light);
    if (!narrow()) rail.style.transform = `translate3d(${-progress(more) * span}px, 0, 0)`;
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", () => { measure(); ask(); });
  rail.addEventListener("focusin", (e) => { if (!narrow() && span) { const item = e.target.closest(".item"); if (item) scrollTo({ top: more.offsetTop + Math.min(span, Math.max(0, item.offsetLeft - innerWidth / 3)), behavior: "auto" }); } });
  measure(); frame();
  addEventListener("load", () => { measure(); ask(); });
})();
