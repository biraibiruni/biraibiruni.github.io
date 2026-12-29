// ===== TEMİZ URL (hash yok) =====
// Bölümler /hakkimizda gibi yollarla, pencereler /sertifika ve /uyelik ile açılır
const SECTIONS = ["hakkimizda", "program", "arsiv", "ekip", "iletisim"];
const DIALOGS = { sertifika: ["#cert-modal", ".cert-scroll"], uyelik: ["#join-modal", ".join-scroll"] };
const isRoute = r => r === "" || SECTIONS.includes(r) || r in DIALOGS;
const routeOf = path => path.replace(/^\/+|\/+$/g, "").replace(/^index\.html$/, "");
const setUrl = (method, route, state = null) => {
  try { history[method](state, "", "/" + route); } catch (err) { console.warn(err); } // file:// ile açılırsa
};
history.scrollRestoration = "manual";

// Doğrulama linki: /sertifika/dogrulama/<KOD> veya ?dogrula=<KOD>
const startCode = (() => {
  const path = location.pathname.match(/^\/sertifika\/dogrulama\/([^/]+)\/?$/i);
  let code = path ? path[1] : new URLSearchParams(location.search).get("dogrula") || "";
  if (path) try { code = decodeURIComponent(code); } catch { /* bozuk kodlama: olduğu gibi */ }
  return code.trim().slice(0, 64);
})();

// İlk adres: 404.html'den gelen ?p=…, eski #bölüm bağlantıları veya doğrudan yol
const startRoute = (() => {
  const query = new URLSearchParams(location.search);
  const old = location.hash.slice(1);
  let route = query.get("p") ?? (old && isRoute(old) ? old : location.pathname);
  route = routeOf(route);
  // Adres /sertifika?dogrula=KOD olur: göreli dosya yolları (img/, data/) bozulmaz, F5 de çalışır
  if (startCode) { route = "sertifika"; query.set("dogrula", startCode); }
  if (route === "top" || !isRoute(route)) route = "";
  query.delete("p"); // utm vb. diğer parametreler korunur
  const rest = query.toString();
  if (location.protocol !== "file:") history.replaceState(null, "", "/" + route + (rest ? "?" + rest : ""));
  return route;
})();

// Açılışta ilgili bölüme (yoksa en üste) konumlan; kullanıcı kaydırmaya başladıysa karışma
let userMoved = false;
["wheel", "touchstart", "pointerdown", "keydown"].forEach(t =>
  window.addEventListener(t, () => { userMoved = true; }, { once: true, passive: true }));
const toStart = () => {
  if (userMoved) return;
  const section = SECTIONS.includes(startRoute) && document.getElementById(startRoute);
  if (section) section.scrollIntoView({ behavior: "instant" });
  else window.scrollTo({ top: 0, left: 0, behavior: "instant" });
};
toStart();
document.addEventListener("DOMContentLoaded", toStart);
window.addEventListener("load", toStart, { once: true });
(window.heroReady || Promise.resolve()).then(toStart); // yükleme ekranı solmaya başlarken

document.addEventListener("DOMContentLoaded", () => {

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const icon = n => `<svg class="i" aria-hidden="true"><use href="#${n}"/></svg>`;
const put = (s, list, fn) => { $(s).innerHTML = list.map(fn).join(""); };
// Fotoğrafı olmayan arşiv kartları: kategoriye göre renk ve ikon
const CAT_LOOK = { "Gezi": ["gezi", "compass"], "Zirve": ["zirve", "mic"], "Eğitim": ["egitim", "book"], "Kariyer": ["kariyer", "case"], "Tanıtım": ["tanitim", "users"] };
const catArt = cat => { const [tone, ic] = CAT_LOOK[cat] || ["egitim", "cal"]; return `<span class="cat-art cat-${tone}">${icon(ic)}</span>`; };
const pic = (img, text, extra = "") => `<div class="pic ${extra}">${img ? `<img src="${img}" alt="">` : text}</div>`;

// Görsellerde sağ tık menüsünü ve sürüklemeyi engelle (sonradan eklenen görseller dahil)
["contextmenu", "dragstart"].forEach(type => document.addEventListener(type, e => {
  if (e.target.tagName === "IMG") e.preventDefault();
}));

// Metin seçimi: yazı alanları dışında engelle (hedef düz metin düğümü de olabilir)
document.addEventListener("selectstart", e => {
  const el = e.target.nodeType === 1 ? e.target : e.target.parentElement;
  if (!el?.closest('input, textarea, [contenteditable="true"]')) e.preventDefault();
});

// Pencereler: yumuşak açılış ve kapanış (tüm <dialog>'lar bu iki fonksiyonu kullanır)
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const closeTimers = new WeakMap();
const opening = new WeakSet(); // açılış animasyonu süren pencereler
// Üst bar yalnızca Üyelik ve Sertifika pencereleri açıkken gizlenir
const syncHeader = () => document.querySelector("header").classList.toggle("navbar--hidden",
  !!document.querySelector("#join-modal.is-open, #cert-modal.is-open"));
function openDlg(d) {
  if (d.open && d.classList.contains("is-open")) return; // zaten açık
  clearTimeout(closeTimers.get(d));
  d.classList.remove("is-closing");
  opening.add(d);
  setTimeout(() => opening.delete(d), reduceMotion.matches ? 0 : 250);
  document.documentElement.classList.add("lock");
  d.dispatchEvent(new Event("dlg:opening"));
  if (!d.open) d.showModal();
  playSlides(); // pencere açıkken slayt durur
  // Tarayıcı ilk odağı kırmızı düğmeye verirse halka takılı kalır; odağı pencerenin kendisine al
  if (document.activeElement?.classList.contains("x-close")) { d.tabIndex = -1; d.focus({ preventScroll: true }); }
  void d.offsetWidth; // başlangıç durumunu uygulat ki geçiş çalışsın
  d.classList.add("is-open");
  syncHeader();
}
function closeDlg(d) {
  if (!d.open || d.classList.contains("is-closing")) return; // kapanış sürüyor
  d.classList.add("is-closing");
  clearTimeout(closeTimers.get(d));
  d.dispatchEvent(new Event("dlg:closing"));
  d.classList.remove("is-open");
  syncHeader(); // pencereyle aynı anda geri gelir
  leaveDialogUrl(d);
  closeTimers.set(d, setTimeout(() => d.close(), reduceMotion.matches ? 0 : 280));
}
// Tüm pencereler aynı dört yolla ve aynı animasyonla kapanır: kırmızı düğme, arka plan, Escape, "Kapat"
const outside = (d, ev) => {
  const r = d.getBoundingClientRect();
  return ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom;
};
$$("dialog").forEach(d => {
  let downOutside = false; // içeride başlayıp dışarıda biten sürükleme pencereyi kapatmasın
  d.addEventListener("pointerdown", ev => { downOutside = ev.target === d && outside(d, ev); });
  d.addEventListener("click", ev => {
    // Konum kontrolü: kaydırma çubuğuna tıklamak arka plan sayılmaz
    if (opening.has(d)) return; // çift tıklama koruması
    if (ev.target.closest("[data-close]") || (downOutside && ev.target === d && outside(d, ev))) closeDlg(d);
    downOutside = false;
  });
  d.addEventListener("keydown", ev => { if (ev.key === "Escape") { ev.preventDefault(); closeDlg(d); } });
  d.addEventListener("cancel", e => { e.preventDefault(); closeDlg(d); });
  d.addEventListener("submit", e => { if (e.target.method === "dialog") { e.preventDefault(); closeDlg(d); } }); // yalnızca "Kapat" formu
  d.addEventListener("close", () => {
    if (!d.open) d.classList.remove("is-open", "is-closing");
    syncHeader();
    if (!$("dialog[open]")) { document.documentElement.classList.remove("lock"); playSlides(); }
  });
});

// Ortak görsel hata yakalayıcı: konsola yazar, sonra temiz yedeği gösterir
function watch(img, fallback) {
  const fail = () => {
    console.warn("Görsel yüklenemedi:", img.src);
    if (img.isConnected) fallback(img);
  };
  if (img.complete && !img.naturalWidth) fail(); else img.addEventListener("error", fail, { once: true });
}

// Logo yüklenemezse kırık görsel yerine "BirAI" yazısı
$$("img.logo").forEach(img => {
  watch(img, () => { const s = document.createElement("span"); s.innerHTML = '<svg class="logo" viewBox="0 0 24 24" role="img" aria-label="BirAI"><path d="M12 2q2 8 10 10-8 2-10 10-2-8-10-10 8-2 10-10z" fill="#1062BD"/></svg>'; img.replaceWith(s.firstChild); });
});

// ===== KAYDIRMALI GALERİ (hero ve etkinlik penceresi ortak kullanır) =====
// Mevcut ve komşu fotoğraf yan yana kayar; sondan başa geçiş de tek adımdır.
function carousel(box, { onChange, onDragStart, onDragEnd, ready = () => true }) {
  let cells = [], index = 0, drag = null;
  const place = (cell, x, animate) => {
    cell.classList.add("show");
    cell.style.transition = animate ? "" : "none";
    cell.style.transform = `translate3d(${x},0,0)`;
  };
  const only = (...keep) => cells.forEach(c => { if (!keep.includes(c)) c.classList.remove("show"); });
  const settle = () => { if (!cells.length) return; only(cells[index]); place(cells[index], "0px", false); };
  const step = dir => { // hazır olan ilk komşu; yoksa null
    const n = cells.length;
    for (let k = 1; k < n; k++) {
      const j = (index + dir * k + n * n) % n;
      if (ready(j)) return j;
    }
    return null;
  };
  function go(i, dir) {
    const n = cells.length;
    if (!n || drag) return;
    i = (i + n) % n;
    if (i === index) return;
    dir ||= i > index ? 1 : -1;
    settle();
    const from = cells[index], to = cells[i];
    place(to, `${dir * 100}%`, false);
    void box.offsetWidth; // başlangıç konumunu uygulat ki geçiş çalışsın
    place(from, `${-dir * 100}%`, true);
    place(to, "0px", true);
    index = i;
    onChange(i);
  }
  function set(list, i = 0) {
    cells = list; index = i; drag = null;
    box.classList.remove("dragging");
    box.classList.toggle("swipeable", list.length > 1);
    if (!list.length) return;
    box.replaceChildren(...list);
    settle();
    onChange(index);
  }
  box.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0 || cells.length < 2) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, locked: false, next: null, dir: 1 };
    box.setPointerCapture(e.pointerId); // fare dışarıda bırakılsa da yakalanır
    box.classList.add("dragging");
    settle();
    onDragStart?.();
  });
  box.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.locked) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) return finish(e); // dikey hareket: sayfaya bırak
      drag.locked = true;
    }
    drag.dx = dx;
    drag.dir = dx < 0 ? 1 : -1;
    drag.next = step(drag.dir);
    if (drag.next === null) return;
    only(cells[index], cells[drag.next]);
    place(cells[index], `${dx}px`, false);
    place(cells[drag.next], `calc(${drag.dir * 100}% + ${dx}px)`, false);
  });
  function finish(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { locked, next, dir, dx } = drag;
    drag = null;
    box.classList.remove("dragging");
    if (locked && next !== null) {
      const passed = e.type === "pointerup" && Math.abs(dx) >= Math.min(50, box.clientWidth * .15) && Math.sign(dx) === -dir;
      void box.offsetWidth;
      place(cells[index], passed ? `${-dir * 100}%` : "0px", true);
      place(cells[next], passed ? "0px" : `${dir * 100}%`, true);
      if (passed) { index = next; onChange(index); }
    }
    onDragEnd?.(e);
  }
  box.addEventListener("pointerup", finish);
  box.addEventListener("pointercancel", finish);
  return { set, go, step };
}
const makeCell = img => {
  const cell = document.createElement("div");
  cell.className = "cell";
  img.draggable = false;
  cell.append(img);
  return cell;
};

// Hero slaytı: 4 saniyede bir kayar, fare üzerindeyken durur
const slideBox = $("#slides"), dotBox = $("#dots");
let slides = [], slide = 0, slideTimer, slidePaused = false;
const hero = carousel(slideBox, {
  ready: i => slides[i].img.naturalWidth > 0, // yüklenmemiş fotoğraf atlanır
  onChange: i => {
    slide = i;
    slides.forEach((s, j) => {
      s.img.setAttribute("aria-hidden", j !== i);
      s.dot.setAttribute("aria-current", j === i);
    });
  },
  onDragStart: () => clearInterval(slideTimer),
  onDragEnd: e => { if (e.pointerType !== "mouse") slidePaused = false; playSlides(); } // süre baştan başlar
});
function nextSlide() {
  const j = hero.step(1);
  if (j !== null) hero.go(j, 1);
}
function playSlides() {
  clearInterval(slideTimer);
  if (!slidePaused && !$("dialog[open]") && !slideBox.classList.contains("dragging") && slides.length > 1) slideTimer = setInterval(nextSlide, 4000);
}
function removeSlide(item) {
  const i = slides.indexOf(item);
  slides.splice(i, 1);
  item.cell.remove(); item.dot.remove();
  dotBox.hidden = slides.length < 2;
  if (!slides.length) {
    clearInterval(slideTimer);
    hero.set([]);
    slideBox.innerHTML = `<div class="ph">${icon("photo")}<span>Görsel yüklenemedi</span></div>`;
    return;
  }
  hero.set(slides.map(s => s.cell), i < slide ? slide - 1 : slide % slides.length);
  playSlides();
}
const heroList = BIRAI_DATA.heroImages?.length ? BIRAI_DATA.heroImages : [BIRAI_DATA.images.hero];
slides = heroList.map((src, i) => {
  const img = document.createElement("img"), dot = document.createElement("button");
  img.src = src; img.alt = `BirAI ekip ve etkinlik fotoğrafı ${i + 1}`;
  dot.type = "button"; dot.setAttribute("aria-label", `Fotoğraf ${i + 1}`);
  const item = { img, dot, cell: makeCell(img) };
  dot.addEventListener("click", () => { hero.go(slides.indexOf(item)); playSlides(); });
  dotBox.append(dot);
  return item;
});
dotBox.hidden = slides.length < 2;
hero.set(slides.map(s => s.cell));
[...slides].forEach(item => watch(item.img, () => removeSlide(item)));
const heroWin = slideBox.closest(".win");
heroWin.addEventListener("mouseenter", () => { slidePaused = true; playSlides(); });
heroWin.addEventListener("mouseleave", () => { slidePaused = false; playSlides(); });
playSlides();

Object.entries(BIRAI_DATA.socialNames).forEach(([k, v]) => { $(`[data-name="${k}"]`).textContent = v; });
$("#manifesto").textContent = BIRAI_DATA.manifesto;
// Değeri boş istatistik, data.js'teki toplam benzersiz ekip üyesi sayısıyla dolar
const teamTotal = new Set([...BIRAI_DATA.coreTeam, ...BIRAI_DATA.departments.flatMap(d => d.members)].map(m => m.name)).size;
put("#stats", BIRAI_DATA.stats, ([v, l]) => `<div><b>${v || teamTotal + "+"}</b><span class="mono">${l}</span></div>`);
put("#pillars", BIRAI_DATA.pillars, ([t, d], i) => `<div class="card"><span class="num mono">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`);
// Başlık ve sayaç, yükleme ekranı kalkana kadar başlangıç halinde bekler
const heroReady = window.heroReady || Promise.resolve();

// Hero başlığı: her görünür olduğunda yeniden oynar (unobserve yok)
const title = $("h1");
if (title && "IntersectionObserver" in window) {
  title.classList.add("reveal");
  const titleObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) title.classList.remove("is-visible");
    else if (entry.intersectionRatio >= 0.3) title.classList.add("is-visible");
  }, { threshold: [0, 0.3], rootMargin: "-70px 0px 0px" });
  heroReady.then(() => titleObserver.observe(title));
}

// Sistem Monitörü: görünür olunca 0'dan sayar, ekrandan çıkınca sıfırlanır
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const DURATION = 1400;
  const TYPE_DELAY = 130; // harf arası (ms)
  const counters = [], words = [];
  $$("#stats b").forEach(el => {
    const text = el.textContent.trim();
    if (/^[\d.]+\+$/.test(text)) counters.push({ el, target: Number(text.replace(/\D/g, "")) });
    else words.push({ el, letters: Array.from(text) });
  });
  const draw = progress => counters.forEach(({ el, target }) => {
    el.textContent = Math.round(target * progress).toLocaleString("tr-TR") + "+";
  });
  // Yazılmamış harfler görünmez olarak yerinde durur; yazı ortada kaymaz, kutu zıplamaz
  const type = count => words.forEach(({ el, letters }) => {
    const rest = document.createElement("i");
    rest.className = "rest";
    rest.textContent = letters.slice(count).join("");
    el.replaceChildren(letters.slice(0, count).join(""), rest);
  });
  const longest = Math.max(0, ...words.map(w => w.letters.length));
  let frame = 0, typeTimer, playing = false;
  const reset = () => {
    cancelAnimationFrame(frame);
    clearTimeout(typeTimer);
    playing = false;
    draw(0);
    type(0);
  };
  const play = () => {
    playing = true;
    let count = 0;
    const typeNext = () => {
      type(++count);
      if (count < longest) typeTimer = setTimeout(typeNext, TYPE_DELAY);
    };
    if (longest) typeNext(); // ilk harf beklemeden
    let start;
    const tick = now => {
      start ??= now;
      const t = Math.min((now - start) / DURATION, 1);
      draw(1 - (1 - t) ** 3); // ease-out
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  reset();
  // unobserve yok: her görünüşte yeniden oynar. Üstteki 70px yapışkan menünün altında kalır.
  const statsObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) reset();
    else if (!playing && entry.intersectionRatio >= 0.3) play();
  }, { threshold: [0, 0.3], rootMargin: "-70px 0px 0px" });
  heroReady.then(() => statsObserver.observe($("#stats")));
}
const initials = n => n.split(" ").map(w => w[0]).join("");
const coreNames = new Set(BIRAI_DATA.coreTeam.map(m => m.name));
const others = new Set(BIRAI_DATA.departments.flatMap(d => d.members.map(m => m.name)).filter(n => !coreNames.has(n))).size;
put("#team", BIRAI_DATA.coreTeam, m => `<div class="card member">${pic(m.photo, `<span class="orb">${initials(m.name)}</span>`, "portrait")}<h3 class="text-lg font-bold">${m.name}</h3><p class="meta role text-sm font-semibold">${icon("case")}<span>${m.role}</span></p><p class="meta text-xs text-slate-500">${icon("cap")}<span>${m.dept.replace("Mühendisliği", '<span class="d-full">Mühendisliği</span><span class="d-short">Müh.</span>')}</span></p></div>`);
$$("#team .portrait img").forEach(img => watch(img, el => {
  el.outerHTML = `<span class="orb">${initials(el.closest(".member").querySelector("h3").textContent)}</span>`;
}));
// Klasör kartı
const folder = `<svg class="folder" viewBox="0 0 96 76" aria-hidden="true"><defs><linearGradient id="fold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#A9DCFF"/><stop offset="1" stop-color="#2F7FD8"/></linearGradient></defs><path fill="#3B82CF" d="M4 12q0-7 7-7h23q4 0 7 4l4 5h40q7 0 7 7v45H4z"/><rect x="2" y="21" width="92" height="53" rx="6" fill="url(#fold)" stroke="#1F62AE"/><path d="M6 23.5h84" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/></svg>`;
$("#team").insertAdjacentHTML("beforeend", `<button type="button" class="card more-team" id="open-team" aria-haspopup="dialog">${folder}<span class="mt-text"><strong>+${others} Ekip Üyesi</strong><small>${BIRAI_DATA.departments.length} Departman</small></span><span class="btn aqua">Tüm Ekibi Gör${icon("next")}</span></button>`);
// Departman penceresi: solda ad + rol, sağda bölüm · sınıf. "Üye" rozetsiz, soluk yazılır
const memberRow = m => `<li><span class="m-who"><b>${m.name}</b><span class="${m.role === "Üye" ? "m-tag" : "m-role"}">${m.role}</span></span><span class="m-dept">${m.dept.replace("•", "·")}</span></li>`;
put("#departments", BIRAI_DATA.departments, (d, i) => {
  const members = i === 0 ? [...BIRAI_DATA.coreTeam, ...d.members] : d.members;
  return `<div class="dept"><button type="button" class="d-head" id="d-head-${i}" aria-expanded="false" aria-controls="d-body-${i}">${icon("next")}<span class="d-name">${d.name}</span><span class="count">${members.length}</span></button><div class="d-body" id="d-body-${i}" role="region" aria-labelledby="d-head-${i}"><ul>${members.map(memberRow).join("")}</ul></div></div>`;
});
// Akordiyon: aynı anda tek departman açık kalır
$("#departments").addEventListener("click", ev => {
  const head = ev.target.closest(".d-head");
  if (!head) return;
  const willOpen = !head.parentElement.classList.contains("open");
  $$("#departments .dept").forEach(dept => {
    const on = willOpen && dept === head.parentElement;
    dept.classList.toggle("open", on);
    dept.firstElementChild.setAttribute("aria-expanded", on);
  });
});
const teamModal = $("#team-modal");
$("#open-team").addEventListener("click", () => {
  // Pencere her açılışta tüm departmanlar kapalı başlar
  $$("#departments .dept").forEach(dept => {
    dept.classList.remove("open");
    dept.firstElementChild.setAttribute("aria-expanded", false);
  });
  openDlg(teamModal);
});
// İletişim linkleri data.js'ten bağlanır
$$("a[data-link]").forEach(el => {
  const url = BIRAI_DATA.links[el.dataset.link];
  if (url) { el.href = url; el.target = "_blank"; el.rel = "noopener noreferrer"; }
});
$$("a[data-mail]").forEach(el => { el.href = "mailto:" + BIRAI_DATA.email; });
$("#email").textContent = BIRAI_DATA.email;

const state = { upcoming: "Tümü", past: "Tümü" };
const LIMIT = 6;
let expanded = false;
let isAnimating = false; // aç/kapat sürerken tıklama kilitli
function updateMore(count) {
  const more = $("#more");
  more.innerHTML = `<span>${expanded ? "Daha Az Göster" : `Daha Fazla Göster (+${count})`}</span>${icon("up")}`;
  more.setAttribute("aria-expanded", expanded);
}
const mobileView = window.matchMedia("(max-width: 768px)"); // mobilde arşivin tamamı yatay şeritte
function render(k) {
  const list = BIRAI_DATA[k].map((e, i) => ({ ...e, i }))
    .filter(e => state[k] === "Tümü" || e.cat === state[k]);
  const shown = list;
  if (k === "past") {
    $("#more").hidden = list.length <= LIMIT;
    updateMore(list.length - LIMIT);
  }
  put("#" + k, shown, e => `<article class="card ev${k === "past" ? " clickable" : ""}"${k === "past" ? ` data-past="${e.i}"` : ""}><span class="status mono">${e.date}</span>${k === "past" ? pic(e.img || e.images?.[0], catArt(e.cat)) : ""}<span class="mono">${icon("cal")}${e.cat}</span><h3>${e.title}</h3><p>${e.desc}</p><p class="place">${e.place ? icon("pin") + e.place : ""}</p>${k === "upcoming" ? `<button class="btn aqua" data-event="${e.i}">Detaylar ${icon("next")}</button>` : `<button type="button" class="ev-open" aria-haspopup="dialog">Fotoğrafları &amp; Detayları Gör ${icon("next")}</button>`}</article>`);
  $$(`#${k} .pic img`).forEach(img => watch(img, el => { el.outerHTML = catArt(BIRAI_DATA[k][el.closest("[data-past]").dataset.past].cat); }));
  // Masaüstü/tablet: LIMIT sonrası kartlar ayrı bir kapsayıcıda; ilk kartlara bir daha dokunulmaz
  if (k === "past" && !mobileView.matches && list.length > LIMIT) {
    const extra = Object.assign(document.createElement("div"), { id: "archive-extra-grid", className: "g3", hidden: !expanded });
    extra.append(...[...$("#past").children].slice(LIMIT));
    $("#past").append(extra);
  }
  const empty = !list.length;
  if (empty) $("#" + k).innerHTML = k === "upcoming" ? "" : "<p>Bu seçime uygun kayıt yok. Başka bir kategori deneyin.</p>";
  // Yaklaşan programın sonunda öneri kartı; kategori boşsa tek başına, ortada durur
  if (k === "upcoming") {
    const subject = encodeURIComponent("Etkinlik / konuşmacı önerisi");
    $("#upcoming").insertAdjacentHTML("beforeend", `<a class="idea${empty ? " is-empty" : ""}" href="mailto:${BIRAI_DATA.email}?subject=${subject}">${empty ? `<small>Bu kategoride henüz planlanan etkinlik yok.</small>` : ""}<span class="idea-plus" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span><strong>Sıradaki Sayfa Boş.</strong><span>Bir sonraki fikri birlikte yazalım.</span><em>Bize yaz ${icon("next")}</em></a>`);
  }
}
// Kategori geçişi: eski kartlar 150ms'de söner, yenileri aşağıdan süzülür
const swapTimers = {};
function swap(k) {
  clearTimeout(swapTimers[k]);
  const box = $("#" + k);
  if (reduceMotion.matches) { render(k); box.scrollLeft = 0; return; }
  box.classList.add("fading");
  swapTimers[k] = setTimeout(() => {
    render(k);
    box.scrollLeft = 0; // mobil yatay şerit başa döner
    box.classList.remove("fading");
    [...box.children].filter(el => !el.hidden).forEach(el => {
      el.classList.add("swap-in");
      el.addEventListener("animationend", () => el.classList.remove("swap-in"), { once: true });
    });
  }, 150);
}
$$("[data-filter]").forEach(box => {
  const k = box.dataset.filter;
  (k === "upcoming"
    ? ["Tümü","Program","Eğitim","Zirve","Gezi","Kariyer"]
    : ["Tümü","Eğitim","Zirve","Gezi","Kariyer","Tanıtım"]).forEach((c, i) => {
    const b = document.createElement("button");
    b.className = "f" + (i ? "" : " on"); b.textContent = c; b.setAttribute("aria-pressed", !i);
    b.addEventListener("click", () => {
      if (state[k] === c) return; // aynı sekmeye tekrar basınca yanıp sönmesin
      state[k] = c;
      if (k === "past") expanded = false;
      [...box.children].forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      swap(k);
    });
    box.append(b);
  });
  render(k);
});
// Ekran mobil sınırını geçince arşiv yeniden çizilir (ör. tableti döndürme)
mobileView.addEventListener("change", () => render("past"));
$("#more").addEventListener("click", async () => {
  const extra = $("#archive-extra-grid");
  if (isAnimating || !extra) return;
  const opening = !expanded;
  const count = extra.children.length;
  expanded = opening;
  if (reduceMotion.matches) {
    extra.hidden = !opening;
    updateMore(count);
    return;
  }
  isAnimating = true;
  extra.hidden = false;
  extra.classList.add("animating");
  const gap = parseFloat(getComputedStyle($("#past")).rowGap) || 0;
  // Kapalı hâlde satır aralığı da geri alınır; sonda sıçrama olmaz
  const closed = { height: "0px", marginTop: `${-gap}px`, opacity: 0, transform: `translateY(${opening ? 12 : -8}px)` };
  const open = { height: `${extra.offsetHeight}px`, marginTop: "0px", opacity: 1, transform: "translateY(0)" };
  const anim = extra.animate(opening ? [closed, open] : [open, closed], { duration: 280, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
  await anim.finished.catch(() => {});
  if (extra.isConnected) { // bu sırada filtre değiştiyse liste zaten yenilendi
    extra.hidden = !expanded;
    updateMore(count);
  }
  anim.cancel();
  extra.classList.remove("animating");
  isAnimating = false;
});

// Etkinlik detay penceresi
const evModal = $("#event-modal");
let photos = [], current = 0, evTitle = "";
const placeholder = text => `<div class="ph">${icon("photo")}<span>${text}</span></div>`;
const gallery = carousel($("#g-stage"), {
  onChange: i => {
    current = i;
    $("#g-count").textContent = `${i + 1}/${photos.length}`;
    $$("#g-thumbs button").forEach((b, j) => b.setAttribute("aria-current", j === i));
    $("#g-thumbs button[aria-current=true]")?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }
});
const showPhoto = (i, dir) => gallery.go(i, dir);
function loadGallery() {
  current = 0;
  const cells = photos.map((src, i) => {
    const img = document.createElement("img");
    img.src = src; img.alt = `${evTitle} fotoğrafı ${i + 1}`;
    return makeCell(img);
  });
  gallery.set(cells);
  if (!cells.length) $("#g-stage").innerHTML = placeholder("Fotoğraflar henüz eklenmedi");
  cells.forEach(c => watch(c.firstChild, () => { c.innerHTML = placeholder("Bu fotoğraf yüklenemedi"); }));
}
const SPEAKER_LIMIT = 4;
let hiddenCount = 0;
function setSpeakers(open) {
  const btn = $("#e-toggle");
  $("#e-extra").classList.toggle("open", open);
  btn.setAttribute("aria-expanded", open);
  btn.innerHTML = `<span>${open ? "Daha Az Göster" : `Daha Fazla Göster (+${hiddenCount})`}</span>${icon("up")}`;
}
$("#e-toggle").addEventListener("click", () => {
  const open = $("#e-toggle").getAttribute("aria-expanded") !== "true";
  setSpeakers(open);
  // Kapanınca buton ekranın dışında kalmasın
  if (!open) setTimeout(() => $("#e-toggle").scrollIntoView({ block: "nearest", behavior: reduceMotion.matches ? "auto" : "smooth" }), reduceMotion.matches ? 0 : 420);
});
function openEvent(e) {
  photos = e.images || []; evTitle = e.title;
  $("#g-bar").hidden = photos.length < 2;
  $("#g-thumbs").hidden = photos.length < 2;
  put("#g-thumbs", photos, (src, i) => `<button type="button" data-photo="${i}" aria-label="Fotoğraf ${i + 1}"><img src="${src}" alt=""></button>`);
  $$("#g-thumbs img").forEach(img => watch(img, el => { el.outerHTML = icon("photo"); }));
  loadGallery(); // thumbnail'lardan sonra: aktif çerçeve de işaretlenir
  put("#e-badges", [["cal", e.date], ["users", e.participants], ["tag", e.cat]].filter(b => b[1]), ([n, t]) => `<span class="pill">${icon(n)}${t}</span>`);
  $("#e-title").textContent = e.title;
  $("#e-sub").textContent = e.subtitle || e.desc;
  $("#e-place").innerHTML = e.place ? icon("pin") + e.place : "";
  $("#e-summary").textContent = e.summary || e.desc;
  $("#e-high-box").hidden = !e.highlights?.length;
  put("#e-high", e.highlights || [], h => `<li>${icon("check")}<span>${h}</span></li>`);
  $("#e-speak-box").hidden = !e.speakers?.length;
  const speakers = e.speakers || [];
  const speakerCard = s => `<li><span class="who"><b>${s.name}</b>${s.role ? `<small>${s.role}</small>` : ""}</span>${s.linkedin ? `<a href="${s.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="${s.name} LinkedIn profili">${icon("linkedin")}</a>` : ""}</li>`;
  put("#e-speakers", speakers.slice(0, SPEAKER_LIMIT), speakerCard);
  put("#e-speakers-more", speakers.slice(SPEAKER_LIMIT), speakerCard);
  $$("#e-speakers-more li").forEach((li, i) => li.style.setProperty("--d", `${Math.min(i * 40, 240)}ms`));
  hiddenCount = Math.max(0, speakers.length - SPEAKER_LIMIT);
  $("#e-toggle").hidden = !hiddenCount;
  setSpeakers(false); // pencere her açılışta ilk 4 kişiyle başlar
  openDlg(evModal);
  evModal.scrollTop = 0;
}
$("#past").addEventListener("click", ev => {
  const card = ev.target.closest("[data-past]");
  if (card) openEvent(BIRAI_DATA.past[card.dataset.past]);
});
$("#g-prev").addEventListener("click", () => showPhoto(current - 1, -1));
$("#g-next").addEventListener("click", () => showPhoto(current + 1, 1));
$("#g-thumbs").addEventListener("click", ev => {
  const b = ev.target.closest("[data-photo]");
  if (b) showPhoto(+b.dataset.photo);
});
evModal.addEventListener("keydown", ev => {
  if (photos.length < 2 || (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight")) return;
  ev.preventDefault();
  const dir = ev.key === "ArrowLeft" ? -1 : 1;
  showPhoto(current + dir, dir);
});

function openModal(title, text, link, meta) {
  $("#mtitle").textContent = title; $("#mtext").textContent = text;
  // Rozet ve konum satırı yalnızca etkinlik bilgisinde görünür
  $("#mmeta").hidden = !meta;
  if (meta) {
    $("#mstatus").hidden = !meta.date;
    $("#mstatus").innerHTML = icon("cal") + meta.date;
    $("#mplace").hidden = !meta.place;
    $("#mplace").innerHTML = icon("pin") + meta.place;
  }
  // Ek detaylar yalnızca data.js'te kapsamı olan etkinliklerde görünür
  $("#mextra").hidden = !meta?.scope?.length;
  if (meta?.scope?.length) {
    $("#mscope-title").textContent = meta.scopeTitle;
    put("#mscope", meta.scope, item => `<li>${icon("check")}<span>${item}</span></li>`);
    $("#mnote").textContent = meta.note || "";
  }
  const a = $("#mlink"); a.hidden = !link; a.style.display = link ? "" : "none";
  if (link) a.href = link; else a.removeAttribute("href");
  openDlg($("#modal"));
}
document.addEventListener("click", ev => {
  const d = ev.target.closest("[data-event]"), l = ev.target.closest("[data-link]");
  if (d) {
    const e = BIRAI_DATA.upcoming[d.dataset.event];
    openModal(e.title, e.desc, e.link, e);
  }
  if (l && !BIRAI_DATA.links[l.dataset.link]) {
    ev.preventDefault();
    openModal("Yakında", "Bu bağlantı henüz eklenmedi.");
  }
});
let copyTimer;
$("#copy").addEventListener("click", async () => {
  const button = $("#copy");
  try {
    await navigator.clipboard.writeText(BIRAI_DATA.email);
    button.textContent = "Kopyalandı";
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { button.textContent = "Kopyala"; }, 2000);
  } catch {
    getSelection().selectAllChildren($("#email")); // pano kapalıysa adres elle kopyalanabilsin
  }
});

// Üyelik penceresi
put("#join-steps", BIRAI_DATA.membership, (s, i) => `<li><div class="join-label"><span aria-hidden="true">${i + 1}</span><p>${s.text}</p></div><img class="join-shot" src="${s.img}" alt="Üyelik rehberi, ${i + 1}. adım"></li>`);
$$("#join-steps img").forEach(img => watch(img, el => { el.outerHTML = '<p class="join-shot">Görsel yüklenemedi</p>'; }));

const menu = $("#menu"), nav = $("#nav");
const phone = window.matchMedia("(max-width: 600px)");
let navTimer;
function setMenu(open) {
  if (open === nav.classList.contains("open")) return;
  clearTimeout(navTimer);
  nav.classList.toggle("open", open);
  nav.classList.toggle("closing", !open); // kapanış: 200ms, -10px
  if (!open) navTimer = setTimeout(() => nav.classList.remove("closing"), 200);
  menu.setAttribute("aria-expanded", open);
  document.documentElement.classList.toggle("menu-lock", open && phone.matches);
}
const closeMenu = () => setMenu(false);
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) closeMenu(); }); // kilit, kaydırmadan önce açılır
nav.addEventListener("touchstart", () => {}, { passive: true }); // iOS: :active çalışsın
phone.addEventListener("change", closeMenu);
// Mobil: menü dışına dokununca veya Escape ile kapanır
$("#nav-backdrop").addEventListener("click", closeMenu); // tıklamada kapanır: dokunuş arkadaki öğeye geçmez
// pointerdown: iOS Safari boş alana dokunuşta document'a "click" göndermeyebilir
document.addEventListener("pointerdown", e => {
  if (window.matchMedia("(max-width: 768px)").matches && !e.target.closest("#nav, #menu, #nav-backdrop")) closeMenu();
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) closeMenu(); });
// ===== YÖNLENDİRME =====
let underRoute = SECTIONS.includes(startRoute) ? startRoute : ""; // pencerenin altındaki sayfa yolu
// Programlı kaydırma sürerken aradaki bölümler adresi değiştirmesin
let spyLocked = true, spyTimer;
const releaseSpy = () => { clearTimeout(spyTimer); spyTimer = setTimeout(() => { spyLocked = false; }, 200); };
const lockSpy = () => { spyLocked = true; releaseSpy(); };
window.addEventListener("scroll", () => { if (spyLocked && spyTimer) releaseSpy(); }, { passive: true });
heroReady.then(lockSpy);

const markNav = id => $$("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "/" + id));

function goTo(route) {
  lockSpy();
  underRoute = route;
  if (route) document.getElementById(route).scrollIntoView(); // yumuşaklık style.css'ten gelir
  else window.scrollTo({ top: 0 });
}
let dialogTimer;
function showDialog(route, delay = 0) {
  clearTimeout(dialogTimer);
  const show = () => {
    const [id, scroller] = DIALOGS[route], d = $(id);
    const wasOpen = d.open && d.classList.contains("is-open");
    openDlg(d);
    if (!wasOpen) $(scroller).scrollTop = 0;
  };
  if (delay) dialogTimer = setTimeout(show, delay);
  else show();
}
// Sertifika / Üyelik kapanınca adres alttaki sayfaya döner
function leaveDialogUrl(d) {
  const route = routeOf(location.pathname);
  if (!DIALOGS[route] || DIALOGS[route][0] !== "#" + d.id) return;
  if (history.state?.dialog) history.back(); // bizim eklediğimiz kayıt
  else setUrl("replaceState", underRoute);   // doğrudan girilmişti
}

// Site içi bağlantılar: sayfa yenilenmez. Ctrl/⌘ tıklaması yeni sekmede açar (404.html karşılar)
document.addEventListener("click", e => {
  const link = e.target.closest('a[href^="/"]');
  if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const route = routeOf(link.getAttribute("href"));
  if (!isRoute(route)) return;
  e.preventDefault();
  const same = route === routeOf(location.pathname);
  if (DIALOGS[route]) {
    if (!same) setUrl("pushState", route, { dialog: true });
    // Telefon menüsünden Sertifika: önce menü kapanır, 100ms sonra pencere gelir
    const wait = route === "sertifika" && link.closest("#nav") && phone.matches && !reduceMotion.matches;
    showDialog(route, wait ? 100 : 0);
  } else {
    if (!same) setUrl("pushState", route);
    goTo(route);
  }
});

// Tarayıcının geri / ileri düğmeleri
window.addEventListener("popstate", () => {
  clearTimeout(dialogTimer);
  closeMenu();
  let route = routeOf(location.pathname);
  if (!isRoute(route)) route = "";
  const target = DIALOGS[route] && $(DIALOGS[route][0]);
  const open = $$("dialog[open]");
  open.forEach(d => { if (d !== target) closeDlg(d); });
  if (target) showDialog(route);
  else if (!open.length) goTo(route); // yalnızca pencere kapandıysa sayfa yerinde kalır
});

// Kaydırdıkça aktif sekme ve adres güncellenir (geçmişe yeni kayıt eklemeden)
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const { id } = e.target;
  markNav(id);
  if (spyLocked || $("dialog[open]")) return;
  // Kimliksiz bölümler: Hakkımızda'nın üstündekiler ana sayfa; aşağıdaki CTA adresi değiştirmez
  const aboveAll = e.target.compareDocumentPosition($("#hakkimizda")) & Node.DOCUMENT_POSITION_FOLLOWING;
  if (!id && !aboveAll) return;
  underRoute = id;
  if (routeOf(location.pathname) !== id) setUrl("replaceState", id);
}), { rootMargin: "-40% 0px -55%" });
$$("section").forEach(s => spy.observe(s));

if (DIALOGS[startRoute]) showDialog(startRoute); // /sertifika veya /uyelik ile gelindi

// Dock büyütme dalgası (macOS magnification): yalnızca fare olan cihazlarda
const dock = $(".dock-items"), dockLinks = $$(".dock-items .dk");
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
const MAX_SCALE = 1.35, LIFT = 8, REACH = 2.5; // REACH: dalganın kaç ikon öteye uzandığı
// Ölçümler li üzerinden yapılır; li dönüşmediği için dalga titremez
const center = a => { const r = a.parentElement.getBoundingClientRect(); return r.left + r.width / 2; };
function magnify(x) {
  if (x === null) {
    dockLinks.forEach(a => ["--s", "--y", "--x"].forEach(p => a.style.removeProperty(p)));
    return;
  }
  const size = dockLinks[0].parentElement.offsetWidth;
  const reach = size * REACH;
  const waves = dockLinks.map(a => {
    const d = Math.abs(x - center(a));
    return d < reach ? Math.cos((d / reach) * (Math.PI / 2)) ** 3 : 0;
  });
  // Büyüyen ikonlar üst üste binmesin diye komşular yana kayar
  const extra = waves.map(w => w * (MAX_SCALE - 1) * size);
  const total = extra.reduce((sum, v) => sum + v, 0);
  let before = 0;
  dockLinks.forEach((a, i) => {
    a.style.setProperty("--s", 1 + waves[i] * (MAX_SCALE - 1));
    a.style.setProperty("--y", `${-LIFT * waves[i]}px`);
    a.style.setProperty("--x", `${before + extra[i] / 2 - total / 2}px`);
    before += extra[i];
  });
}
dock.addEventListener("pointermove", e => {
  if (!canHover.matches) return;
  // Bir ikonun üzerindeyken o ikon tam boya (1.35) ulaşır
  const link = e.target.closest(".dk");
  magnify(link ? center(link) : e.clientX);
});
dock.addEventListener("pointerleave", () => magnify(null));
dock.addEventListener("focusin", e => {
  if (canHover.matches && e.target.matches(":focus-visible")) magnify(center(e.target));
});
dock.addEventListener("focusout", () => magnify(null));

// ===== GÖRSEL YÜKLEME =====
// Yüklenen görsel: gri shimmer, gelince yumuşak fade-in (logolar hariç)
function softLoad(img) {
  if (img.complete || img.classList.contains("logo")) return;
  img.classList.add("img-wait");
  const done = ok => {
    img.classList.remove("img-wait");
    if (ok) img.classList.add("img-in");
  };
  img.addEventListener("load", () => done(true), { once: true });
  img.addEventListener("error", () => done(false), { once: true });
}
$$("img").forEach(softLoad);
// Sonradan eklenen görseller (filtre, pencereler) de aynı geçişi alır
new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(node => {
  if (node.nodeType !== 1) return;
  if (node.tagName === "IMG") softLoad(node);
  else node.querySelectorAll("img").forEach(softLoad);
}))).observe(document.body, { childList: true, subtree: true });

// Yükleme ekranı: sayfadaki tüm görseller + üyelik görselleri + yazı tipleri
const waitImage = img => new Promise((resolve, reject) => {
  const check = () => img.naturalWidth > 0 ? resolve() : reject(img.src);
  if (img.complete) return check();
  img.addEventListener("load", check, { once: true });
  img.addEventListener("error", check, { once: true });
});
const critical = BIRAI_DATA.membership.map(s => {
  const img = new Image();
  img.src = s.img;
  return img;
});
const fonts = ['400 1em "Plus Jakarta Sans"', '800 1em "Plus Jakarta Sans"', '400 1em "JetBrains Mono"'];
Promise.allSettled([
  ...[...document.images, ...critical].map(waitImage),
  Promise.allSettled(fonts.map(f => document.fonts.load(f, "Aağışİ"))).then(() => document.fonts.ready)
]).then(() => window.finishPreloader?.());
});

// ===== SERTİFİKA SİSTEMİ =====
document.addEventListener("DOMContentLoaded", () => {
  const $ = s => document.querySelector(s);
  const modal = $("#cert-modal");
  // Etkinlikler data.js'teki sıraya bakılmadan tarihe (GG.AA.YYYY) göre dizilir
  const NEWEST_FIRST = true; // en eski üstte olsun istenirse: false
  const dayKey = ev => ev.date.split(".").reverse().join("");
  const events = [...CERTIFICATE_CONFIG.events].sort((a, b) => dayKey(a).localeCompare(dayKey(b)) * (NEWEST_FIRST ? -1 : 1));
  const msg = $("#cert-msg"), result = $("#cert-result"), canvas = $("#cert-canvas");
  const forms = { get: $("#cert-get"), check: $("#cert-check") };
  const card = $("#cert-verify"), cardCanvas = $("#cv-canvas");
  const linkedin = $("#cert-li"), tip = $("#cert-tip");
  const JSPDF = "https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js";
  let fileName = "sertifika", request = 0; // request: eski bir aramanın geç gelen sonucu yok sayılır

  events.forEach((ev, i) => $("#cert-event").add(new Option(ev.title, i)));
  macSelect($("#cert-event"), events.map(ev => ev.date));

  // Büyük/küçük harf, fazla boşluk ve Türkçe karakter farkı eşleşmeyi bozmasın
  const fold = s => s.toLocaleLowerCase("tr-TR").replace(/ı/g, "i").normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, " ").trim();
  const cleanMail = s => s.trim().replace(/[İı]/g, "i").toLowerCase(); // Türkçe klavyede büyük harf farkı
  // Türkçe klavyeden gelen İ/ı, e-posta alanını "geçersiz" yapmasın
  $("#cert-mail").addEventListener("input", e => {
    if (/[İı]/.test(e.target.value)) e.target.value = e.target.value.replace(/[İı]/g, "i");
  });
  const hash = async mail => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(cleanMail(mail))))]
    .map(b => b.toString(16).padStart(2, "0")).join("");
  window.BiraiCert = { hash };

  async function participants(ev) {
    const res = await fetch(ev.participants, { cache: "no-cache" });
    if (!res.ok) throw new Error(`${ev.participants}: ${res.status}`);
    return (await res.text()).split(/\r?\n/).map(l => l.trim())
      .filter(l => l && !l.startsWith("#"))
      .map(l => l.split(",").map(p => p.trim()))
      .filter(p => p.length >= 3)
      .map(p => ({ code: p.pop(), mail: p.pop(), name: p.join(", ") }));
  }

  const say = (text, error = false) => { msg.textContent = text; msg.classList.toggle("is-error", error); };
  const clear = () => { request++; say(""); result.hidden = card.hidden = tip.hidden = true; };

  function setTab(tab) {
    clear();
    modal.querySelectorAll("[data-tab]").forEach(b => {
      b.classList.toggle("on", b.dataset.tab === tab);
      b.setAttribute("aria-pressed", b.dataset.tab === tab);
    });
    Object.entries(forms).forEach(([k, f]) => { f.hidden = k !== tab; });
  }
  modal.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => setTab(b.dataset.tab)));
  Object.values(forms).forEach(f => f.addEventListener("input", clear));

  const loadImage = src => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Şablon yüklenemedi: " + src));
    img.src = src;
  });

  // Çizim ayrı bir tuvalde yapılır; geç biten eski bir istek ekrandakini ezmez
  async function draw(ev, name, code) {
    const fields = [[ev.name, (ev.name.prefix || "") + name], [ev.code, code]];
    const lines = (ev.lines || []).map(l => ({ ...l, parts: l.parts.map(p => ({
      bold: !!p.b, text: (p.b || p).replace("{date}", ev.date).replace("{title}", ev.title) })) }));
    const lineFont = (l, p, size) => `italic ${p.bold ? 700 : 400} ${size}px "${l.family}", sans-serif`;
    const [img] = await Promise.all([
      loadImage(ev.imageUrl),
      // yazı tipi gelmezse sistem yazı tipiyle devam edilir
      ...fields.map(([f, text]) => document.fonts.load(`${f.weight} ${f.size}px "${f.family}"`, text).catch(() => {})),
      ...lines.flatMap(l => l.parts.map(p => document.fonts.load(lineFont(l, p, l.size), p.text).catch(() => {})))
    ]);
    const sheet = document.createElement("canvas");
    sheet.width = img.naturalWidth;
    sheet.height = img.naturalHeight;
    const ctx = sheet.getContext("2d");
    ctx.drawImage(img, 0, 0);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    lines.forEach(l => {
      let size = l.size, widths;
      const measure = () => {
        widths = l.parts.map(p => { ctx.font = lineFont(l, p, size); return ctx.measureText(p.text).width; });
        return widths.reduce((a, b) => a + b, 0);
      };
      let total = measure();
      if (total > l.maxWidth) { size *= l.maxWidth / total; total = measure(); }
      let x = l.x - total / 2;
      ctx.fillStyle = l.color;
      l.parts.forEach((p, i) => { ctx.font = lineFont(l, p, size); ctx.fillText(p.text, x, l.y); x += widths[i]; });
    });
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    fields.forEach(([f, text]) => {
      let size = f.size;
      const font = () => { ctx.font = `${f.weight} ${size}px "${f.family}", sans-serif`; };
      font();
      while (size > f.minSize && ctx.measureText(text).width > f.maxWidth) { size -= 2; font(); }
      ctx.fillStyle = f.color;
      ctx.fillText(text, f.x, f.y, f.maxWidth);
    });
    return sheet;
  }
  const show = (target, sheet) => {
    target.width = sheet.width;
    target.height = sheet.height;
    target.getContext("2d").drawImage(sheet, 0, 0);
  };

  // LinkedIn "Lisanslar ve sertifikalar" formunu dolu açan adres
  const linkedinUrl = (ev, code) => {
    const [, month, year] = ev.date.split("."); // GG.AA.YYYY
    const fields = { name: ev.title, organizationId: CERTIFICATE_CONFIG.linkedinOrgId, issueYear: year,
      issueMonth: Number(month), certId: code, certUrl: CERTIFICATE_CONFIG.verifyBase + encodeURIComponent(code) };
    return "https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&" +
      Object.entries(fields).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
  };

  forms.get.addEventListener("submit", async e => {
    e.preventDefault();
    clear();
    const id = request, ev = events[$("#cert-event").value];
    const name = fold($("#cert-name").value), mail = cleanMail($("#cert-mail").value);
    say("Kontrol ediliyor…");
    try {
      const [list, digest] = await Promise.all([participants(ev), crypto.subtle ? hash(mail) : ""]);
      const p = list.find(x => fold(x.name) === name && (cleanMail(x.mail) === mail || cleanMail(x.mail) === digest));
      if (id !== request) return;
      if (!p) { say("Kayıt bulunamadı. Ad soyad ve e-postanı kayıttaki gibi yazdığından emin ol."); return; }
      const sheet = await draw(ev, p.name, p.code);
      if (id !== request) return;
      show(canvas, sheet);
      linkedin.href = linkedinUrl(ev, p.code);
      fileName = `BirAI-${p.code}`.replace(/[^\w-]+/g, "-");
      $("#cert-code").value = p.code;
      $("#cert-copy").textContent = "Kopyala";
      say("Sertifikan hazır.");
      result.hidden = false;
      result.scrollIntoView({ block: "nearest" });
    } catch (err) {
      console.error(err);
      if (id === request) say("Sertifika hazırlanamadı. Bağlantını kontrol edip tekrar dene.", true);
    }
  });

  forms.check.addEventListener("submit", async e => {
    e.preventDefault();
    clear();
    const id = request, code = fold($("#cert-query").value);
    say("Kontrol ediliyor…");
    let ev, p;
    try {
      const lists = await Promise.all(events.map(async ev => (await participants(ev)).map(p => ({ ev, p }))));
      if (id !== request) return;
      ({ ev, p } = lists.flat().find(x => fold(x.p.code) === code) || {});
    } catch (err) {
      console.error(err);
      if (id === request) say("Liste yüklenemedi. Daha sonra tekrar dene.", true);
      return;
    }
    if (!p) return say("Geçersiz sertifika kodu", true);
    let sheet;
    try { sheet = await draw(ev, p.name, p.code); } catch (err) { console.error(err); }
    if (id !== request) return;
    $("#cv-code").textContent = p.code;
    $("#cv-date").textContent = ev.date;
    $("#cv-name").textContent = p.name;
    $("#cv-title").textContent = ev.title;
    cardCanvas.hidden = !sheet;
    if (sheet) {
      show(cardCanvas, sheet);
      cardCanvas.setAttribute("aria-label", `${p.name} adına düzenlenen sertifika, kod ${p.code}`);
    }
    say(sheet ? "" : "Kod geçerli, ancak sertifika görseli yüklenemedi.");
    card.hidden = false;
  });

  $("#cert-copy").addEventListener("click", async () => {
    const field = $("#cert-code");
    try { await navigator.clipboard.writeText(field.value); $("#cert-copy").textContent = "Kopyalandı"; }
    catch { field.select(); }
  });

  // Bağlantı yeni sekmeyi kendisi açar (açılır pencere engeline takılmaz); burada yalnızca ipucu gösterilir
  linkedin.addEventListener("click", () => {
    tip.hidden = false;
    tip.scrollIntoView({ block: "nearest" });
  });
  $("#cert-tip-png").addEventListener("click", () => $("#cert-png").click());

  $("#cert-png").addEventListener("click", () => canvas.toBlob(blob => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fileName + ".png";
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }, "image/png"));

  // jsPDF yalnızca ilk PDF isteğinde indirilir
  const loadPdf = () => window.jspdf ? Promise.resolve() : new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = JSPDF; s.onload = resolve;
    s.onerror = () => { s.remove(); reject(new Error("jsPDF yüklenemedi")); };
    document.head.append(s);
  });
  $("#cert-pdf").addEventListener("click", async () => {
    try {
      await loadPdf();
      const { width: w, height: h } = canvas;
      const pdf = new window.jspdf.jsPDF({ orientation: w > h ? "landscape" : "portrait", unit: "px", format: [w, h], hotfixes: ["px_scaling"] });
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, w, h);
      pdf.save(fileName + ".pdf");
    } catch (err) {
      console.error(err);
      say("PDF oluşturulamadı. PNG olarak indirebilirsin.", true);
    }
  });

  // Önizleme görselleri sağ tıkla veya sürüklenerek kaydedilemesin
  modal.querySelectorAll(".cert-shot").forEach(box =>
    ["contextmenu", "dragstart"].forEach(type => box.addEventListener(type, e => e.preventDefault())));

  // Pencere kapanınca her şey ilk haline döner. Temizlik kapanış animasyonundan sonra yapılır;
  // kapanırken hemen yeniden açılırsa açılışta yapılır.
  let dirty = false;
  const reset = () => {
    if (!dirty) return;
    dirty = false;
    Object.values(forms).forEach(f => f.reset()); // etkinlik seçimi de varsayılana döner
    setTab("get");
    canvas.width = canvas.height = cardCanvas.width = cardCanvas.height = 0;
    cardCanvas.removeAttribute("aria-label");
    ["#cv-code", "#cv-date", "#cv-name", "#cv-title"].forEach(s => { $(s).textContent = ""; });
    $("#cert-code").value = "";
    $("#cert-copy").textContent = "Kopyala";
    linkedin.removeAttribute("href");
    fileName = "sertifika";
  };
  modal.addEventListener("dlg:closing", () => { dirty = true; request++; }); // bekleyen sonuçlar yok sayılır
  modal.addEventListener("dlg:opening", reset);
  modal.addEventListener("close", () => { if (!modal.open) reset(); });

  // Doğrulama linkiyle gelindiyse (pencereyi yönlendirme açtı): sekmeyi seç, kodu yaz, doğrula
  if (startCode) {
    setTab("check");
    $("#cert-query").value = startCode;
    forms.check.requestSubmit();
  }

  // Mobil klavye açıkken pencere görünen alanın üstüne oturur (style.css: #cert-modal.kb)
  const vv = window.visualViewport;
  vv?.addEventListener("resize", () => {
    modal.style.setProperty("--vv-top", vv.offsetTop + "px");
    modal.style.setProperty("--vv-h", vv.height + "px");
    modal.classList.toggle("kb", window.innerHeight - vv.height > 150);
  });
});

// ===== macOS TARZI AÇILIR MENÜ =====
// Gizlenen <select> değeri tutmaya devam eder; form, doğrulama ve sıfırlama aynı kalır.
// Popover desteği olmayan eski tarayıcılarda normal <select> görünür.
function macSelect(select, notes) {
  if (!HTMLElement.prototype.showPopover) return;
  const make = (tag, cls, text = "") => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    return el;
  };
  const dialog = select.closest("dialog"), row = select.parentElement;
  const button = make("button", "dd-btn"), value = make("span", "dd-value"), list = make("div", "dd-list");
  value.id = select.id + "-value";
  list.id = select.id + "-list";
  list.popover = "manual"; // üst katmanda açılır: pencerenin kenarında kesilmez
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-labelledby", select.getAttribute("aria-labelledby"));
  button.type = "button";
  Object.entries({ role: "combobox", "aria-haspopup": "listbox", "aria-expanded": "false", "aria-controls": list.id,
    "aria-labelledby": `${select.getAttribute("aria-labelledby")} ${value.id}` }).forEach(([k, v]) => button.setAttribute(k, v));
  button.append(value);

  const options = [...select.options].map((o, i) => {
    const item = make("div", "dd-option"), text = make("span", "dd-text", o.text);
    item.id = `${select.id}-option-${i}`;
    item.setAttribute("role", "option");
    text.append(make("small", "", notes[i]));
    item.append(text);
    item.addEventListener("pointermove", () => highlight(i));
    item.addEventListener("click", () => choose(i));
    list.append(item);
    return item;
  });
  select.classList.add("dd-native");
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");
  select.after(button, list);

  let active = 0;
  const isOpen = () => button.getAttribute("aria-expanded") === "true";
  const sync = () => {
    value.textContent = select.options[select.selectedIndex]?.text || "";
    options.forEach((o, i) => o.setAttribute("aria-selected", i === select.selectedIndex));
  };
  function highlight(i) {
    active = Math.max(0, Math.min(options.length - 1, i));
    options.forEach((o, j) => o.classList.toggle("active", j === active));
    button.setAttribute("aria-activedescendant", options[active].id);
  }
  // Satırın altında açılır; yer dar ve üstte daha çoksa yukarı açılır, ekrandan taşmaz
  function place() {
    const r = row.getBoundingClientRect(), vv = window.visualViewport;
    const top = vv?.offsetTop || 0, bottom = top + (vv?.height || window.innerHeight);
    list.style.width = r.width - 12 + "px";
    list.style.left = r.left + 6 + "px";
    list.style.maxHeight = "none";
    const need = list.scrollHeight + 2, below = bottom - r.bottom - 8, above = r.top - top - 8;
    const up = need > below && above > below;
    const height = Math.min(need, up ? above : below);
    list.style.maxHeight = height + "px";
    list.style.top = (up ? r.top - height - 2 : r.bottom + 2) + "px";
  }
  function open() {
    if (isOpen()) return;
    button.setAttribute("aria-expanded", "true");
    list.showPopover();
    place();
    highlight(select.selectedIndex);
    options[active].scrollIntoView({ block: "nearest" });
  }
  function close() {
    if (!isOpen()) return;
    button.setAttribute("aria-expanded", "false");
    button.removeAttribute("aria-activedescendant");
    list.hidePopover();
  }
  function choose(i) {
    const changed = i !== select.selectedIndex;
    select.selectedIndex = i;
    sync();
    close();
    button.focus({ preventScroll: true });
    if (changed) select.dispatchEvent(new Event("input", { bubbles: true })); // eski sonuç temizlenir
  }

  button.addEventListener("click", () => {
    button.focus({ preventScroll: true }); // Safari tıklamada odak vermez
    isOpen() ? close() : open();
  });
  button.addEventListener("keydown", e => {
    const moves = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: options.length - 1 };
    if (!isOpen()) {
      if (!["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) return; // Escape pencereyi kapatır
      e.preventDefault();
      return open();
    }
    if (e.key === "Tab") return close();
    if (!(e.key in moves) && !["Enter", " ", "Escape"].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation(); // menü açıkken Escape yalnızca menüyü kapatır
    if (e.key === "Escape") close();
    else if (e.key === "Enter" || e.key === " ") choose(active);
    else { highlight(moves[e.key]); options[active].scrollIntoView({ block: "nearest" }); }
  });
  list.addEventListener("pointerdown", e => e.preventDefault()); // odak düğmede kalsın
  document.addEventListener("pointerdown", e => { if (!button.contains(e.target) && !list.contains(e.target)) close(); }, true);
  const follow = () => { if (isOpen()) place(); };
  window.addEventListener("resize", follow);
  window.visualViewport?.addEventListener("resize", follow);
  dialog.addEventListener("scroll", follow, { capture: true, passive: true });
  dialog.addEventListener("dlg:closing", close);
  dialog.addEventListener("close", close);
  select.form.addEventListener("reset", () => setTimeout(sync)); // değer, olaydan sonra sıfırlanır
  sync();
}

/* ===== MOBİL ŞERİT KAYDIRMA ÇUBUĞU ===== */
["upcoming", "past"].forEach(id => {
  const strip = document.getElementById(id);
  const bar = document.createElement("div");
  bar.className = "hbar";
  bar.setAttribute("aria-hidden", "true");
  bar.innerHTML = '<div class="hbar-track"><div class="hbar-thumb"></div></div>';
  strip.after(bar);
  strip.classList.add("has-hbar");
  const track = bar.firstChild, thumb = track.firstChild;

  const update = () => {
    const max = strip.scrollWidth - strip.clientWidth;
    bar.hidden = max <= 1; // kaydırılacak bir şey yoksa çubuk da yok
    if (bar.hidden || !track.clientWidth) return;
    const inner = track.clientWidth - 4;
    const size = Math.max(40, inner * strip.clientWidth / strip.scrollWidth);
    thumb.style.width = size + "px";
    thumb.style.transform = `translateX(${2 + (inner - size) * Math.min(1, Math.max(0, strip.scrollLeft / max))}px)`;
  };

  // Çubuğa dokunma ve sürükleme
  const move = e => {
    const r = track.getBoundingClientRect(), size = thumb.offsetWidth;
    const ratio = (e.clientX - r.left - size / 2) / (r.width - size);
    strip.scrollLeft = Math.min(1, Math.max(0, ratio)) * (strip.scrollWidth - strip.clientWidth);
  };
  bar.addEventListener("pointerdown", e => {
    bar.setPointerCapture(e.pointerId);
    strip.style.scrollSnapType = "none";
    move(e);
  });
  bar.addEventListener("pointermove", e => { if (bar.hasPointerCapture(e.pointerId)) move(e); });
  bar.addEventListener("lostpointercapture", () => { strip.style.scrollSnapType = ""; });

  strip.addEventListener("scroll", update, { passive: true });
  new MutationObserver(update).observe(strip, { childList: true }); // filtre değişince
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(update);
    ro.observe(strip);
    ro.observe(track);
  } else window.addEventListener("resize", update);
  update();
});
