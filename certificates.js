/* Sertifika Sistemi. Yeni etkinlik için yalnızca CERTIFICATE_CONFIG'e bir kayıt ekleyin.
   x, y ve maxWidth, boş sertifika görselinin piksel değerleridir; x metnin ortasıdır. */
const CERTIFICATE_CONFIG = {
  events: [
    {
      id: "zirve-2026",
      title: "BirAI Yapay Zeka Zirvesi 2026",
      imageUrl: "img/sertifika-zirve.png",
      participants: "sertifikalar.txt", // her etkinliğe ayrı .txt, ör. data/katilimcilar/dl101.txt
      name: { x: 1000, y: 700, maxWidth: 1400, size: 100, minSize: 36, weight: 800, family: "Plus Jakarta Sans", color: "#1D1D1F" },
      code: { x: 1000, y: 1200, maxWidth: 700, size: 34, minSize: 18, weight: 500, family: "JetBrains Mono", color: "#0052CC" }
    }
  ]
};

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
