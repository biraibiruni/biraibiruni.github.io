// Sayfa her yenilemede en üstten başlar (DOMContentLoaded beklenmez)
history.scrollRestoration = "manual";
// Yenilemede adresteki #bölüm silinir, yoksa tarayıcı yine o bölüme atlar
if (location.hash && performance.getEntriesByType("navigation")[0]?.type === "reload") {
  history.replaceState(null, "", location.pathname + location.search);
}
// Paylaşılan #bölüm bağlantıları ilk girişte çalışmaya devam eder
const toTop = () => { if (!location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" }); };
toTop();
document.addEventListener("DOMContentLoaded", toTop);
window.addEventListener("load", toTop, { once: true });
(window.heroReady || Promise.resolve()).then(toTop); // yükleme ekranı solmaya başlarken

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
// Üst bar yalnızca Üyelik ve Sertifika pencereleri açıkken gizlenir
const syncHeader = () => document.querySelector("header").classList.toggle("navbar--hidden",
  !!document.querySelector("#join-modal.is-open, #cert-modal.is-open"));
function openDlg(d) {
  clearTimeout(closeTimers.get(d));
  document.documentElement.classList.add("lock");
  if (!d.open) d.showModal();
  playSlides(); // pencere açıkken slayt durur
  // Tarayıcı ilk odağı kırmızı düğmeye verirse halka takılı kalır; odağı pencerenin kendisine al
  if (document.activeElement?.classList.contains("x-close")) { d.tabIndex = -1; d.focus({ preventScroll: true }); }
  void d.offsetWidth; // başlangıç durumunu uygulat ki geçiş çalışsın
  d.classList.add("is-open");
  syncHeader();
}
function closeDlg(d) {
  if (!d.open) return;
  clearTimeout(closeTimers.get(d));
  d.classList.remove("is-open");
  syncHeader(); // pencereyle aynı anda geri gelir
  closeTimers.set(d, setTimeout(() => d.close(), reduceMotion.matches ? 0 : 280));
}
window.openDlg = openDlg; // aşağıdaki Sertifika bölümü de kullanır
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
    if (ev.target.closest("[data-close]") || (downOutside && ev.target === d && outside(d, ev))) closeDlg(d);
    downOutside = false;
  });
  d.addEventListener("keydown", ev => { if (ev.key === "Escape") { ev.preventDefault(); closeDlg(d); } });
  d.addEventListener("cancel", e => { e.preventDefault(); closeDlg(d); });
  d.addEventListener("submit", e => { e.preventDefault(); closeDlg(d); }); // "Kapat" formu
  d.addEventListener("close", () => {
    if (!d.open) d.classList.remove("is-open");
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
const avatar = name => `<span class="ava" aria-hidden="true">${initials(name)}</span>`;

// Logo yüklenemezse kırık görsel yerine "BirAI" yazısı
$$("img.logo").forEach(img => {
  watch(img, () => { const s = document.createElement("span"); s.innerHTML = '<svg class="logo" viewBox="0 0 24 24" role="img" aria-label="BirAI"><path d="M12 2q2 8 10 10-8 2-10 10-2-8-10-10 8-2 10-10z" fill="#1062BD"/></svg>'; img.replaceWith(s.firstChild); });
});

// Hero slaytı: 4 saniyede bir crossfade, fare üzerindeyken durur
const slideBox = $("#slides"), dotBox = $("#dots");
let slides = [], slide = 0, slideTimer, slidePaused = false;
function showSlide(i) {
  slide = i;
  slides.forEach((s, j) => {
    s.img.classList.toggle("on", j === i);
    s.img.setAttribute("aria-hidden", j !== i);
    s.dot.setAttribute("aria-current", j === i);
  });
}
function nextSlide() {
  // Henüz yüklenmemiş fotoğrafları atlar, boş kare görünmez
  for (let step = 1; step < slides.length; step++) {
    const j = (slide + step) % slides.length;
    if (slides[j].img.naturalWidth) return showSlide(j);
  }
}
function playSlides() {
  clearInterval(slideTimer);
  if (!slidePaused && !$("dialog[open]") && slides.length > 1) slideTimer = setInterval(nextSlide, 4000);
}
function removeSlide(item) {
  const i = slides.indexOf(item);
  slides.splice(i, 1);
  item.img.remove(); item.dot.remove();
  dotBox.hidden = slides.length < 2;
  if (!slides.length) {
    clearInterval(slideTimer);
    slideBox.innerHTML = `<div class="ph">${icon("photo")}<span>Görsel yüklenemedi</span></div>`;
    return;
  }
  showSlide(i < slide ? slide - 1 : slide % slides.length);
  playSlides();
}
const heroList = BIRAI_DATA.heroImages?.length ? BIRAI_DATA.heroImages : [BIRAI_DATA.images.hero];
slides = heroList.map((src, i) => {
  const img = document.createElement("img"), dot = document.createElement("button");
  img.src = src; img.alt = `BirAI ekip ve etkinlik fotoğrafı ${i + 1}`;
  dot.type = "button"; dot.setAttribute("aria-label", `Fotoğraf ${i + 1}`);
  const item = { img, dot };
  dot.addEventListener("click", () => { showSlide(slides.indexOf(item)); playSlides(); });
  slideBox.append(img); dotBox.append(dot);
  return item;
});
dotBox.hidden = slides.length < 2;
showSlide(0);
[...slides].forEach(item => watch(item.img, () => removeSlide(item)));
const heroWin = slideBox.closest(".win");
heroWin.addEventListener("mouseenter", () => { slidePaused = true; playSlides(); });
heroWin.addEventListener("mouseleave", () => { slidePaused = false; playSlides(); });
playSlides();

Object.entries(BIRAI_DATA.socialNames).forEach(([k, v]) => { $(`[data-name="${k}"]`).textContent = v; });
$("#manifesto").textContent = BIRAI_DATA.manifesto;
put("#stats", BIRAI_DATA.stats, ([v, l]) => `<div><b>${v}</b><span class="mono">${l}</span></div>`);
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
put("#team", BIRAI_DATA.coreTeam, m => `<div class="card member">${pic(m.photo, `<span class="orb">${initials(m.name)}</span>`, "portrait")}<h3 class="text-lg font-bold">${m.name}</h3><p class="meta role text-sm font-semibold">${icon("case")}<span>${m.role}</span></p><p class="meta text-xs text-slate-500">${icon("cap")}<span>${m.dept}</span></p></div>`);
$$("#team .portrait img").forEach(img => watch(img, el => {
  el.outerHTML = `<span class="orb">${initials(el.closest(".member").querySelector("h3").textContent)}</span>`;
}));
$("#team").insertAdjacentHTML("beforeend", `<button type="button" class="card more-team" id="open-team" aria-haspopup="dialog"><span class="orb">+${others}</span><strong>Daha Fazla</strong><span class="btn aqua">Tüm Ekibi Gör</span></button>`);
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
const mobileView = window.matchMedia("(max-width: 768px)"); // mobilde arşivin tamamı yatay şeritte
function render(k) {
  const list = BIRAI_DATA[k].map((e, i) => ({ ...e, i }))
    .filter(e => state[k] === "Tümü" || e.cat === state[k]);
  const shown = k === "past" && !expanded && !mobileView.matches ? list.slice(0, LIMIT) : list;
  if (k === "past") {
    const more = $("#more");
    more.hidden = list.length <= LIMIT;
    more.textContent = expanded ? "Daha Az Göster" : "Daha Fazla Göster";
    more.setAttribute("aria-expanded", expanded);
  }
  put("#" + k, shown, e => `<article class="card ev${k === "past" ? " clickable" : ""}"${k === "past" ? ` data-past="${e.i}"` : ""}><span class="status mono">${e.date}</span>${k === "past" ? pic(e.img || e.images?.[0], catArt(e.cat)) : ""}<span class="mono">${icon("cal")}${e.cat}</span><h3>${e.title}</h3><p>${e.desc}</p><p class="place">${e.place ? icon("pin") + e.place : ""}</p>${k === "upcoming" ? `<button class="btn aqua" data-event="${e.i}">Detaylar ${icon("next")}</button>` : `<button type="button" class="ev-open" aria-haspopup="dialog">Fotoğrafları &amp; Detayları Gör ${icon("next")}</button>`}</article>`);
  $$(`#${k} .pic img`).forEach(img => watch(img, el => { el.outerHTML = catArt(BIRAI_DATA[k][el.closest("[data-past]").dataset.past].cat); }));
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
    [...box.children].forEach(el => {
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
$("#more").addEventListener("click", () => {
  expanded = !expanded;
  render("past");
  if (!expanded) return $("#more").scrollIntoView({ block: "nearest" });
  // Yeni gelen kartlar sırayla aşağıdan yukarı belirir
  $$("#past .ev").slice(LIMIT).forEach((card, i) => {
    card.style.animationDelay = `${i * 80}ms`;
    card.classList.add("enter");
    card.addEventListener("animationend", () => { card.classList.remove("enter"); card.style.animationDelay = ""; }, { once: true });
  });
});

// Etkinlik detay penceresi
const evModal = $("#event-modal");
let photos = [], current = 0, evTitle = "";
const placeholder = text => `<div class="ph">${icon("photo")}<span>${text}</span></div>`;
function showPhoto(i) {
  const n = photos.length;
  current = n ? (i + n) % n : 0;
  $("#g-stage").innerHTML = n ? `<img decoding="async" src="${photos[current]}" alt="${evTitle} fotoğrafı ${current + 1}">` : placeholder("Fotoğraflar henüz eklenmedi");
  const img = $("#g-stage img");
  if (img) watch(img, () => { $("#g-stage").innerHTML = placeholder("Bu fotoğraf yüklenemedi"); });
  $("#g-count").textContent = `${current + 1}/${n}`;
  $$("#g-thumbs button").forEach((b, j) => b.setAttribute("aria-current", j === current));
  $("#g-thumbs button[aria-current=true]")?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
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
  put("#g-thumbs", photos, (src, i) => `<button type="button" data-photo="${i}" aria-label="Fotoğraf ${i + 1}"><img decoding="async" loading="lazy" src="${src}" alt=""></button>`);
  $$("#g-thumbs img").forEach(img => watch(img, el => { el.outerHTML = icon("photo"); }));
  showPhoto(0);
  put("#e-badges", [["cal", e.date], ["users", e.participants], ["tag", e.cat]].filter(b => b[1]), ([n, t]) => `<span class="pill">${icon(n)}${t}</span>`);
  $("#e-title").textContent = e.title;
  $("#e-sub").textContent = e.subtitle || e.desc;
  $("#e-place").innerHTML = e.place ? icon("pin") + e.place : "";
  $("#e-summary").textContent = e.summary || e.desc;
  $("#e-high-box").hidden = !e.highlights?.length;
  put("#e-high", e.highlights || [], h => `<li>${icon("check")}<span>${h}</span></li>`);
  $("#e-speak-box").hidden = !e.speakers?.length;
  const speakers = e.speakers || [];
  const speakerCard = s => `<li>${s.photo ? `<img class="ava" decoding="async" loading="lazy" src="${s.photo}" data-name="${s.name}" alt="">` : avatar(s.name)}<span class="who"><b>${s.name}</b>${s.role ? `<small>${s.role}</small>` : ""}</span>${s.linkedin ? `<a href="${s.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="${s.name} LinkedIn profili">${icon("linkedin")}</a>` : ""}</li>`;
  put("#e-speakers", speakers.slice(0, SPEAKER_LIMIT), speakerCard);
  put("#e-speakers-more", speakers.slice(SPEAKER_LIMIT), speakerCard);
  $$("#e-speakers-more li").forEach((li, i) => li.style.setProperty("--d", `${Math.min(i * 40, 240)}ms`));
  hiddenCount = Math.max(0, speakers.length - SPEAKER_LIMIT);
  $("#e-toggle").hidden = !hiddenCount;
  setSpeakers(false); // pencere her açılışta ilk 4 kişiyle başlar
  // Fotoğraf yüklenemezse baş harf avatarına dön
  $$("#e-speak-box img.ava").forEach(img => watch(img, el => { el.outerHTML = avatar(el.dataset.name); }));
  openDlg(evModal);
  evModal.scrollTop = 0;
}
$("#past").addEventListener("click", ev => {
  const card = ev.target.closest("[data-past]");
  if (card) openEvent(BIRAI_DATA.past[card.dataset.past]);
});
$("#g-prev").addEventListener("click", () => showPhoto(current - 1));
$("#g-next").addEventListener("click", () => showPhoto(current + 1));
$("#g-thumbs").addEventListener("click", ev => {
  const b = ev.target.closest("[data-photo]");
  if (b) showPhoto(+b.dataset.photo);
});
evModal.addEventListener("keydown", ev => {
  if (photos.length < 2 || (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight")) return;
  ev.preventDefault();
  showPhoto(current + (ev.key === "ArrowLeft" ? -1 : 1));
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
$("#copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(BIRAI_DATA.email); openModal("Kopyalandı", BIRAI_DATA.email); }
  catch { openModal("E-posta", BIRAI_DATA.email); }
});

// Üyelik penceresi
put("#join-steps", BIRAI_DATA.membership, (s, i) => `<li><div class="join-label"><span aria-hidden="true">${i + 1}</span><p>${s.text}</p></div><img class="join-shot" src="${s.img}" alt="Üyelik rehberi, ${i + 1}. adım" loading="lazy" decoding="async"></li>`);
$$("#join-steps img").forEach(img => watch(img, el => { el.outerHTML = '<p class="join-shot">Görsel yüklenemedi</p>'; }));
$$("[data-join]").forEach(a => a.addEventListener("click", e => {
  e.preventDefault();
  openDlg($("#join-modal"));
  $(".join-scroll").scrollTop = 0;
}));

const menu = $("#menu"), nav = $("#nav");
menu.addEventListener("click", () => menu.setAttribute("aria-expanded", nav.classList.toggle("open")));
const closeMenu = () => { nav.classList.remove("open"); menu.setAttribute("aria-expanded", false); };
nav.addEventListener("click", closeMenu);
// Mobil: menü dışına dokununca veya Escape ile kapanır
// pointerdown: iOS Safari boş alana dokunuşta document'a "click" göndermeyebilir
document.addEventListener("pointerdown", e => {
  if (window.matchMedia("(max-width: 768px)").matches && !e.target.closest("#nav, #menu")) closeMenu();
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) closeMenu(); });
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$("#nav a").forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id));
}), { rootMargin: "-40% 0px -55%" });
$$("section").forEach(s => spy.observe(s));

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
});

/* ===== SERTİFİKA SİSTEMİ (ayarlar: data.js > CERTIFICATE_CONFIG) ===== */
document.addEventListener("DOMContentLoaded", () => {
  const $ = s => document.querySelector(s);
  const modal = $("#cert-modal"), canvas = $("#cert-canvas"), msg = $("#cert-msg"), result = $("#cert-result");
  const select = $("#cert-event");
  const JSPDF = "https://cdn.jsdelivr.net/npm/jspdf@3.0.3/dist/jspdf.umd.min.js";
  let current = null, request = 0;

  CERTIFICATE_CONFIG.events.forEach(ev => select.add(new Option(ev.title, ev.id)));

  // Büyük/küçük harf, Türkçe İ/ı ve fazla boşluk farkını yok sayar
  const fold = s => s.normalize("NFC").replace(/[İIı]/g, "i").toLowerCase().replace(/\s+/g, " ").trim();
  const sha256 = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(fold(s))))]
    .map(b => b.toString(16).padStart(2, "0")).join("");
  window.BiraiCert = { hash: sha256 }; // konsoldan e-posta özeti üretmek için

  async function readList(ev) {
    const res = await fetch(ev.participants, { cache: "no-store" });
    if (!res.ok) throw new Error(ev.participants + " okunamadı");
    return (await res.text()).replace(/^\uFEFF/, "").split(/\r?\n/)
      .filter(l => l.trim() && !l.trim().startsWith("#"))
      .map(l => { const [name, email, code] = l.split(",").map(x => x.trim()); return { name, email, code }; })
      .filter(p => p.name && p.email && p.code);
  }

  function fit(ctx, text, c) {
    let size = c.size;
    const set = () => { ctx.font = `${c.weight} ${size}px "${c.family}", sans-serif`; };
    for (set(); ctx.measureText(text).width > c.maxWidth && size > c.minSize; set()) size -= 2;
    ctx.fillStyle = c.color;
    ctx.fillText(text, c.x, c.y, c.maxWidth);
  }

  async function draw(ev, person) {
    const img = new Image();
    img.src = ev.imageUrl;
    await Promise.all([img.decode(), ...[ev.name, ev.code].map(c => document.fonts.load(`${c.weight} ${c.size}px "${c.family}"`, person.name + person.code))]);
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    fit(ctx, person.name, ev.name);
    fit(ctx, person.code, ev.code);
  }

  const reset = () => { request++; current = null; result.hidden = true; msg.textContent = ""; };
  const say = text => { msg.textContent = text; };

  async function run(task) {
    reset();
    const id = request;
    say("Kontrol ediliyor…");
    try {
      const found = await task();
      if (id !== request) return;
      if (!found.person) return say(found.error);
      await draw(found.ev, found.person);
      if (id !== request) return;
      current = found;
      $("#cert-code").value = found.person.code;
      result.hidden = false;
      say(found.ok);
    } catch (err) {
      console.error(err);
      if (id === request) say("Sertifika yüklenemedi. Lütfen daha sonra tekrar deneyin.");
    }
  }

  function onSubmit(form, task) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      e.stopPropagation(); // app.js pencere içi formları kapatma sayar
      run(task);
    });
  }

  onSubmit($("#cert-get"), async () => {
    const ev = CERTIFICATE_CONFIG.events.find(x => x.id === select.value);
    const name = fold($("#cert-name").value), mail = $("#cert-mail").value;
    const hash = window.crypto?.subtle ? await sha256(mail) : "";
    const person = (await readList(ev)).find(p => fold(p.name) === name &&
      (fold(p.email) === fold(mail) || p.email.toLowerCase() === hash));
    return { ev, person, ok: "Sertifikanız hazır.", error: "Eşleşme bulunamadı. Etkinliği, adınızı ve e-postanızı kontrol edin." };
  });

  onSubmit($("#cert-check"), async () => {
    const code = fold($("#cert-query").value);
    const lists = await Promise.allSettled(CERTIFICATE_CONFIG.events.map(async ev => ({ ev, list: await readList(ev) })));
    for (const r of lists) {
      const person = r.value?.list.find(p => fold(p.code) === code);
      if (person) return { ev: r.value.ev, person, ok: `Geçerli sertifika: ${person.name}, ${r.value.ev.title}.` };
    }
    if (lists.some(r => r.status === "rejected")) throw new Error("Bazı listeler okunamadı");
    return { error: "Bu koda ait bir sertifika bulunamadı." };
  });

  const tabs = [...modal.querySelectorAll("[data-tab]")];
  function showTab(name) {
    reset();
    tabs.forEach(b => { const on = b.dataset.tab === name; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $("#cert-get").hidden = name !== "get";
    $("#cert-check").hidden = name !== "check";
  }
  tabs.forEach(b => b.addEventListener("click", () => showTab(b.dataset.tab)));
  $("#cert-get").addEventListener("input", reset);
  $("#cert-check").addEventListener("input", reset);

  document.querySelectorAll("[data-cert]").forEach(a => a.addEventListener("click", e => {
    e.preventDefault();
    $("#cert-get").reset(); $("#cert-check").reset();
    showTab("get");
    window.openDlg(modal);
  }));

  const fileName = ext => `BirAI-${current.person.code.replace(/[^\w-]/g, "_")}.${ext}`;
  function save(href, name) {
    const a = document.createElement("a");
    a.href = href; a.download = name; a.click();
  }
  $("#cert-png").addEventListener("click", () => {
    if (!current) return;
    const name = fileName("png");
    canvas.toBlob(blob => { const url = URL.createObjectURL(blob); save(url, name); setTimeout(() => URL.revokeObjectURL(url), 1000); });
  });
  const loadPdf = () => window.jspdf ? Promise.resolve() : new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = JSPDF; s.onload = ok; s.onerror = () => { s.remove(); fail(); };
    document.head.append(s);
  });
  $("#cert-pdf").addEventListener("click", async () => {
    if (!current) return;
    const name = fileName("pdf"), w = canvas.width, h = canvas.height;
    const data = canvas.toDataURL("image/jpeg", .92);
    try {
      await loadPdf();
      const pdf = new jspdf.jsPDF({ orientation: w > h ? "landscape" : "portrait", unit: "px", format: [w, h], hotfixes: ["px_scaling"] });
      pdf.addImage(data, "JPEG", 0, 0, w, h);
      pdf.save(name);
    } catch { say("PDF aracı yüklenemedi. PNG olarak indirebilirsiniz."); }
  });
  $("#cert-copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("#cert-code").value); say("Kod kopyalandı."); }
    catch { $("#cert-code").select(); say("Kod seçildi, kopyalayabilirsiniz."); }
  });
});

/* Sertifika penceresi: içerik değişince yükseklik yumuşakça uyum sağlar (yalnızca görsel) */
document.addEventListener("DOMContentLoaded", () => {
  const box = document.querySelector("#cert-modal .cert-scroll");
  const inner = box.firstElementChild;
  const result = document.querySelector("#cert-result");
  let timer;
  new ResizeObserver(() => {
    // Sertifika hazır olunca indirme düğmeleri görünsün
    clearTimeout(timer);
    if (!result.hidden) timer = setTimeout(() => box.scrollTo({ top: box.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 340);
    // Pencere kapalıyken ölçü 0 olur; yüksekliği sıfırla ki sonraki açılış animasyonsuz başlasın
    box.style.height = inner.offsetHeight ? inner.offsetHeight + "px" : "";
  }).observe(inner);
  box.addEventListener("transitionrun", e => { if (e.target === box) box.classList.add("sizing"); });
  box.addEventListener("transitionend", e => { if (e.target === box) box.classList.remove("sizing"); });
});

/* Mobil: klavye açılınca pencere görünen alanda kalır (yalnızca görsel davranış) */
document.addEventListener("DOMContentLoaded", () => {
  const modal = document.querySelector("#cert-modal"), vv = window.visualViewport;
  const mobile = matchMedia("(max-width: 768px)");
  // Gönderince klavye kapansın ki sonuç görünsün
  modal.addEventListener("submit", () => { if (mobile.matches) document.activeElement?.blur(); }, true);
  if (!vv) return;
  const fit = () => {
    const open = modal.open && mobile.matches && vv.scale < 1.05 && window.innerHeight - vv.height > 120;
    modal.classList.toggle("kb", open);
    if (!open) return;
    modal.style.setProperty("--vv-h", vv.height + "px");
    modal.style.setProperty("--vv-top", vv.offsetTop + "px");
    if (modal.contains(document.activeElement)) document.activeElement.scrollIntoView({ block: "nearest" });
  };
  vv.addEventListener("resize", fit);
  vv.addEventListener("scroll", fit);
  modal.addEventListener("close", () => modal.classList.remove("kb"));
});
