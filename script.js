/* ISKA PROPERTY INVEST — etkileşimler */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header ---------- */
  const header = document.getElementById("header");
  const toggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const setMenu = (open) => {
    header.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!header.classList.contains("is-open")));
  mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Scroll reveal ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + "ms"; io.observe(el); });
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Arsa mı, altın mı? ---------- */
  /* ===== Fiyat hesaplama =====
     Fiyatlar (Kasım 2026): Bağtepe 300 m² 990.000 ₺ – 577 m² 1.930.500 ₺; Haydar 258 m² 836.000 ₺ – 322 m² 1.131.900 ₺;
     Göbel 300 m² için 600.000 ₺'den başlayan; Karakoçlu fiyatı yok (bize yazın); Güleş (Oksijen Etabı, Ara 2026) 424 m² 222.300 ₺ – 848 m² 476.300 ₺. Güncellemek için yalnızca bu tabloyu değiştirin. */
  const PC = {
    bagtepe:   { de: "de", name: "Bağtepe",   loc: "Kepsut", min: 300, max: 577, u: [3300, 3346] },
    haydar:    { de: "da", name: "Haydar",    loc: "Manyas", min: 258, max: 322, u: [3240, 3515] },
    gobel:     { de: "de", name: "Göbel",     loc: "Kepsut", min: 300, max: 495, from: 2000 },
    karakoclu: { de: "da", name: "Karakoçlu", loc: "Devrek", min: null, max: null },
    artvin:    { de: "te", name: "Güleş",     loc: "Ardanuç", min: 412, max: 848, u: [524, 562] }
  };
  const pcRange = document.getElementById("pcRange");
  if (pcRange) {
    const fmt = new Intl.NumberFormat("tr-TR");
    const r5 = v => Math.round(v / 5000) * 5000;
    const m2In = document.getElementById("pcM2");
    const list = document.getElementById("pcList");
    const lead = document.getElementById("pcLead"), sub = document.getElementById("pcSub"), wa = document.getElementById("pcWa");
    const keys = Object.keys(PC);
    list.innerHTML = keys.map(k => `<li data-k="${k}"><span class="cmp__name">${PC[k].name} <small style="font-weight:500;color:var(--ink-2)">${PC[k].loc}</small></span><span class="cmp__bar"><i></i></span><span class="cmp__val"></span></li>`).join("");
    const price = (p, m) => {
      if (!p.min || m < p.min || m > p.max) return null;
      if (p.from) return { v: r5(m * p.from), from: true };
      const t = (m - p.min) / (p.max - p.min);
      return { v: r5(m * (p.u[0] + (p.u[1] - p.u[0]) * t)) };
    };
    const draw = () => {
      const k = document.querySelector('input[name="pcRegion"]:checked').value;
      const p = PC[k];
      const lo = +pcRange.min, hi = +pcRange.max;
      const m = Math.max(lo, Math.min(hi, Math.round(+pcRange.value)));
      pcRange.style.setProperty("--p", ((m - lo) / (hi - lo)) * 100 + "%");
      const prices = keys.map(x => price(PC[x], m));
      const unit = q => q.from || (q.u ? Math.round((q.u[0] + q.u[1]) / 2) : null);
      const top = Math.max(...keys.map(x => unit(PC[x]) || 0));
      [...list.children].forEach((li, i) => {
        const q = PC[keys[i]], u = unit(q);
        li.classList.toggle("is-land", keys[i] === k);
        li.classList.toggle("is-off", !u);
        li.querySelector(".cmp__bar i").style.width = u ? Math.max(4, (u / top) * 100) + "%" : "0";
        li.querySelector(".cmp__val").textContent = u ? fmt.format(u) + " ₺/m²" + (q.from ? "’den" : "") : "Fiyat için yazın";
      });
      const x = price(p, m);
      let msg;
      if (x) {
        lead.innerHTML = `${p.name}’${p.de} ${m} m² arsa: <strong>${x.from ? fmt.format(x.v) + " ₺’den başlayan" : "ortalama " + fmt.format(x.v) + " ₺"}</strong>`;
        sub.textContent = x.from ? `${p.name}’${p.de} parseller ${p.min}–${p.max} m² arasında.` : `Metrekaresi yaklaşık ${fmt.format(Math.round(x.v / m))} ₺ · ${p.name}’${p.de} parseller ${p.min}–${p.max} m² arasında.`;
        msg = `Merhaba, ${p.name} (${p.loc}) projesinde yaklaşık ${m} m² arsa için bilgi almak istiyorum.`;
      } else if (p.min) {
        lead.innerHTML = `${p.name}’${p.de} parseller <strong>${p.min}–${p.max} m²</strong> arasında.`;
        sub.textContent = `${m} m² için bu projede parsel yok; büyüklüğü ${p.min}–${p.max} m² arasına getirin ya da bize yazın.`;
        msg = `Merhaba, ${p.name} (${p.loc}) projesinde yaklaşık ${m} m² arsa arıyorum, bilgi almak istiyorum.`;
      } else {
        lead.innerHTML = `${p.name} için <strong>güncel fiyatı</strong> WhatsApp’tan iletelim.`;
        sub.textContent = `${p.name}’${p.de} 42 müstakil tapulu, konut imarlı parsel var.`;
        msg = `Merhaba, ${p.name} (${p.loc}) projesinde yaklaşık ${m} m² arsa için fiyat bilgisi almak istiyorum.`;
      }
      wa.href = "https://wa.me/905452154246?text=" + encodeURIComponent(msg);
    };
    const minEl = document.getElementById("pcMin"), maxEl = document.getElementById("pcMax");
    const setRange = k => {
      const p = PC[k], lo = p.min || 250, hi = p.max || 600;
      const v = Math.round((lo + hi) / 2);
      pcRange.min = m2In.min = lo; pcRange.max = m2In.max = hi;
      pcRange.value = m2In.value = v;
      minEl.textContent = lo + " m²"; maxEl.textContent = hi + " m²";
    };
    pcRange.addEventListener("input", () => { m2In.value = pcRange.value; draw(); });
    m2In.addEventListener("input", () => { const v = +m2In.value; if (v >= +pcRange.min && v <= +pcRange.max) { pcRange.value = v; draw(); } });
    m2In.addEventListener("change", () => { const v = Math.max(+pcRange.min, Math.min(+pcRange.max, +m2In.value || +pcRange.min)); m2In.value = v; pcRange.value = v; draw(); });
    const bgImgs = [...document.querySelectorAll(".pc__bg img")], cap = document.getElementById("pcCap");
    const showBg = k => {
      bgImgs.forEach(img => {
        const on = img.dataset.k === k;
        if (on && !img.classList.contains("on")) { img.classList.remove("on"); void img.offsetWidth; }
        img.classList.toggle("on", on);
      });
      if (cap) cap.textContent = `${PC[k].name} · ${PC[k].loc} — havadan görünüm`;
    };
    document.querySelectorAll('input[name="pcRegion"]').forEach(r => r.addEventListener("change", () => { setRange(r.value); showBg(r.value); draw(); }));
    setRange(document.querySelector('input[name="pcRegion"]:checked').value);
    draw();
  }

  const cmpRange = document.getElementById("cmpRange");
  if (cmpRange) {
    const tl = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
    const rows = [...document.querySelectorAll("#cmpList li")];
    const maxMult = Math.max(...rows.map((r) => +r.dataset.mult));
    const amountEl = document.getElementById("cmpAmount");
    const drawCmp = () => {
      const v = +cmpRange.value;
      amountEl.textContent = tl.format(v);
      cmpRange.style.setProperty("--p", ((v - cmpRange.min) / (cmpRange.max - cmpRange.min)) * 100 + "%");
      rows.forEach((r) => {
        const m = +r.dataset.mult;
        r.querySelector(".cmp__val").textContent = tl.format(v * m) + " TL";
        r.querySelector(".cmp__bar i").style.width = Math.max(1.5, (m / maxMult) * 100) + "%";
      });
    };
    cmpRange.addEventListener("input", drawCmp);
    drawCmp();
  }

  /* ---------- Proje kartı → form ---------- */
  document.querySelectorAll("[data-project]").forEach((a) => a.addEventListener("click", () => {
    const sel = document.getElementById("f-project");
    if (sel) sel.value = a.dataset.project;
  }));

  try {
    const pq = new URLSearchParams(location.search).get("proje");
    const sel = document.getElementById("f-project");
    if (pq && sel) sel.value = pq;
  } catch (e) {}

  /* ---------- Form doğrulama ---------- */
  const form = document.getElementById("contactForm");
  if (form) {
  const rules = {
    name: (v) => v.trim().length >= 3,
    phone: (v) => v.replace(/\D/g, "").length >= 10,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  };
  const formStart = Date.now();

  Object.keys(rules).forEach((n) => {
    form.elements[n].addEventListener("blur", (e) => {
      if (e.target.value) e.target.closest(".field").classList.toggle("is-invalid", !rules[n](e.target.value));
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    Object.keys(rules).forEach((n) => {
      const valid = rules[n](form.elements[n].value);
      form.elements[n].closest(".field").classList.toggle("is-invalid", !valid);
      if (!valid && ok) { form.elements[n].focus(); ok = false; }
    });
    const kvkk = document.getElementById("f-kvkk");
    if (!kvkk.checked) { kvkk.focus(); kvkk.closest(".form__consent").style.color = "#B3261E"; ok = false; }
    else kvkk.closest(".form__consent").style.color = "";
    if (!ok) return;

    // Spam koruması: honeypot dolu veya form 3 sn'den kısa sürede gönderildiyse yok say
    if (form.elements.website.value || Date.now() - formStart < 3000) return;

    // Talep e-posta ile info@iskaproperty.com adresine gider (FormSubmit, ücretsiz)
    const v = (n) => (form.elements[n] && form.elements[n].value || "").trim();
    const lines = [
      "Merhaba, ISKA web sitesinden yazıyorum.",
      "Ad Soyad: " + v("name"),
      "Telefon: " + v("phone"),
    ];
    if (v("project")) lines.push("İlgilendiğim proje: " + v("project"));
    if (v("message")) lines.push("Mesaj: " + v("message"));
    const waUrl = "https://wa.me/905452154246?text=" + encodeURIComponent(lines.join("\n"));
    document.querySelectorAll(".js-form-wa").forEach((a) => { a.href = waUrl; });

    const btn = form.querySelector('button[type="submit"]');
    form.classList.remove("is-error");
    if (btn) { btn.disabled = true; btn.dataset.label = btn.innerHTML; btn.textContent = "Gönderiliyor…"; }
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        access_key: "dba763f2-ce5d-417f-bb15-74c2dfd9a9f5",
        subject: "ISKA sitesinden yeni bilgi talebi: " + v("name"),
        from_name: "ISKA Web Sitesi",
        replyto: v("email"),
        "Ad Soyad": v("name"),
        "Telefon": v("phone"),
        "E-posta": v("email"),
        "İlgilenilen Proje": v("project") || "-",
        "Bütçe": v("budget") || "-",
        "Mesaj": v("message") || "-",
        "Sayfa": location.href
      })
    })
      .then((r) => r.json().then((j) => { if (!r.ok || String(j.success) === "false") throw new Error(j.message || r.status); }))
      .then(() => {
        form.classList.add("is-sent");
        if (window.gtag) window.gtag("event", "generate_lead");
        if (window.fbq) window.fbq("track", "Lead");
      })
      .catch(() => form.classList.add("is-error"))
      .finally(() => { if (btn) { btn.disabled = false; btn.innerHTML = btn.dataset.label; } });
  });

  }


  /* ---------- Menü bağlantıları: animasyonlu kaydırma ---------- */
  const easeIO = (x) => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2);
  const headerOffset = () => (header ? header.getBoundingClientRect().height : 0) + 12;
  let scrollAnim = 0;
  const smoothTo = (target, hash) => {
    const startY = window.scrollY;
    const endY = Math.max(0, (target ? target.getBoundingClientRect().top + startY - headerOffset() : 0));
    const dist = Math.abs(endY - startY);
    const arrive = () => {
      if (hash) history.replaceState(null, "", hash);
      if (target && target.classList) {
        target.classList.remove("is-arrived"); void target.offsetWidth; target.classList.add("is-arrived");
        setTimeout(() => target.classList.remove("is-arrived"), 1200);
      }
    };
    if (reduceMotion || dist < 4) { window.scrollTo({ top: endY, behavior: "auto" }); arrive(); return; }
    const dur = Math.min(1300, Math.max(650, 450 + dist * 0.22));
    const t0 = performance.now();
    cancelAnimationFrame(scrollAnim);
    document.documentElement.style.scrollBehavior = "auto";
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, startY + (endY - startY) * easeIO(k));
      if (k < 1) scrollAnim = requestAnimationFrame(step);
      else { document.documentElement.style.scrollBehavior = ""; arrive(); }
    };
    scrollAnim = requestAnimationFrame(step);
  };
  // kullanıcı tekerlek/dokunma ile müdahale ederse animasyonu bırak
  ["wheel", "touchstart"].forEach((ev) => window.addEventListener(ev, () => {
    if (scrollAnim) { cancelAnimationFrame(scrollAnim); scrollAnim = 0; document.documentElement.style.scrollBehavior = ""; }
  }, { passive: true }));

  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = new URL(a.getAttribute("href"), location.href);
    if (url.origin !== location.origin || a.target === "_blank" || a.hasAttribute("download")) return;
    const samePage = url.pathname.replace(/index\.html$/, "") === location.pathname.replace(/index\.html$/, "");
    if (samePage && (url.hash || a.getAttribute("href") === "#")) {
      const target = url.hash && url.hash.length > 1 ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
      if (url.hash.length > 1 && !target) return;
      e.preventDefault();
      smoothTo(target, url.hash.length > 1 ? url.hash : location.pathname);
      return;
    }
    // başka sayfaya geçiş: yumuşak çıkış
    if (!samePage && /\.html$|\/$/.test(url.pathname) && !reduceMotion) {
      e.preventDefault();
      document.body.classList.add("is-leaving");
      setTimeout(() => { location.href = url.href; }, 300);
    }
  });
  window.addEventListener("pageshow", () => document.body.classList.remove("is-leaving"));

  /* ---------- Menüde bulunulan bölümü işaretle ---------- */
  const spyLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
  const spySections = spyLinks.map((a) => (a.getAttribute("href").length > 1 ? document.querySelector(a.getAttribute("href")) : null));
  if (spyLinks.length) {
    const spy = () => {
      const y = window.scrollY + headerOffset() + window.innerHeight * 0.25;
      let idx = 0, best = -1;
      spySections.forEach((sec, i) => { if (sec && sec.offsetTop <= y && sec.offsetTop > best) { best = sec.offsetTop; idx = i; } });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        const last = spySections.length - 1; if (spySections[last]) idx = last;
      }
      spyLinks.forEach((a, i) => a.classList.toggle("is-active", i === idx));
    };
    spy();
    window.addEventListener("scroll", spy, { passive: true });
  }

  const yr = document.getElementById("year"); if (yr) yr.textContent = new Date().getFullYear();
})();

/* ===== ISKA Asistan: hazır soru-cevap sohbet penceresi (AI'sız, ücretsiz) ===== */
(function () {
  "use strict";
  const me = document.currentScript;
  const BASE = me ? new URL(".", me.src).href : "";
  const WA = "https://wa.me/905452154246?text=" + encodeURIComponent("Merhaba, ISKA arsaları hakkında bilgi almak istiyorum.");
  const link = (href, text) => '<a href="' + BASE + href + '">' + text + "</a>";
  const QA = [
    { q: "Hangi projeleriniz var?", a: () =>
      "Şu an dört projemiz var:<ul><li>" + link("gobel.html", "Göbel") + " – Balıkesir / Kepsut, 223 parsel</li><li>" +
      link("bagtepe.html", "Bağtepe") + " – Balıkesir / Kepsut, 112 parsel</li><li>" +
      link("haydar.html", "Haydar") + " – Balıkesir / Manyas</li><li>" +
      link("karakoclu.html", "Karakoçlu") + " – Zonguldak / Devrek, 42 parsel</li></ul>Projeye tıklayarak detaylarını inceleyebilirsiniz." },
    { q: "Parsel büyüklükleri ne kadar?", a: () =>
      "<ul><li>Göbel: 300–495 m²</li><li>Bağtepe: 300–577 m²</li><li>Haydar: 258–322 m²</li></ul>Karakoçlu'daki parsel büyüklüklerini WhatsApp'tan hemen paylaşabiliriz." },
    { q: "Fiyatlar ne kadar?", a: () =>
      "Fiyatlar parselin büyüklüğüne ve konumuna göre değişiyor. Güncel fiyat listesini ve boştaki parselleri WhatsApp'tan hemen gönderelim." },
    { q: "Tapu durumu nasıl?", a: () =>
      "Göbel, Bağtepe ve Karakoçlu'da her parsel <strong>müstakil tapuludur</strong>, yani parselin tamamı sizin adınıza kayıtlı olur. Haydar'ın tapu detaylarını WhatsApp'tan paylaşalım." },
    { q: "İmar durumu nedir?", a: () =>
      "Dört projemizde de imar <strong>%25 / %50, 2 kat</strong>. Örneğin 400 m² bir parselde taban alanı 100 m², toplam inşaat alanı 200 m² olur. Detaylı bilgi için " + link("blog/taks-kaks-nedir.html", "TAKS ve KAKS yazımıza") + " göz atabilirsiniz." },
    { q: "Altyapı var mı?", a: () =>
      "<ul><li>Göbel: elektrik, su ve yol altyapısı mevcut.</li><li>Bağtepe: parseller asfalt yola cepheli.</li><li>Haydar: 7 m iç yollar ve 10 m ana yol.</li><li>Karakoçlu: mevcut yol ağı üzerinden ulaşım.</li></ul>" },
    { q: "Ödeme seçenekleri neler?", a: () =>
      "Ödeme planını seçtiğiniz parsele göre birlikte konuşuyoruz. Seçenekleri öğrenmek için WhatsApp'tan yazmanız yeterli." },
    { q: "Tapu devri nasıl yapılıyor?", a: () =>
      "Parselinizi seçtikten sonra tapu müdürlüğünden randevu alınır, harçlar ödenir ve tapu sizin adınıza devredilir. Bu süreçte yanınızdayız. Karakoçlu'da tapu devrini Türkiye'deki tüm tapu müdürlüklerinde yapabilirsiniz. " + link("blog/arsa-tapu-devri-nasil-yapilir.html", "Adım adım tapu devri") }
  ];

  const css = document.createElement("style");
  css.textContent = `
  .ai-fab{position:fixed;z-index:41;right:calc(20px + env(safe-area-inset-right,0px));bottom:calc(88px + env(safe-area-inset-bottom,0px));width:56px;height:56px;border-radius:50%;border:0;cursor:pointer;background:var(--forest);color:#fff;display:grid;place-items:center;box-shadow:0 10px 24px -8px rgba(0,0,0,.35);transition:transform .25s}
  .ai-fab:hover{transform:scale(1.06)}
  .ai-fab svg{width:26px;height:26px}
  .ai-fab__dot{position:absolute;top:6px;right:6px;width:12px;height:12px;border-radius:50%;background:var(--leaf-light);border:2px solid var(--forest)}
  .ai-panel{position:fixed;z-index:60;right:calc(20px + env(safe-area-inset-right,0px));bottom:calc(156px + env(safe-area-inset-bottom,0px));width:min(380px,calc(100vw - 32px));max-height:min(620px,calc(100vh - 190px));display:flex;flex-direction:column;background:var(--cream);border:1px solid var(--line);border-radius:20px;box-shadow:0 24px 60px -18px rgba(25,57,28,.35);overflow:hidden;opacity:0;transform:translateY(12px) scale(.98);pointer-events:none;transition:opacity .25s,transform .25s}
  .ai-panel.is-open{opacity:1;transform:none;pointer-events:auto}
  .ai-head{display:flex;align-items:center;gap:12px;padding:16px 18px;background:var(--forest);color:#fff}
  .ai-head img{width:30px;height:30px;object-fit:contain;background:var(--cream);border-radius:8px;padding:3px}
  .ai-head strong{display:block;font-size:.98rem}
  .ai-head small{font-size:.76rem;opacity:.8}
  .ai-close{margin-left:auto;width:36px;height:36px;border:0;border-radius:10px;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;font-size:20px;line-height:1}
  .ai-body{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
  .ai-msg{max-width:88%;padding:11px 14px;border-radius:14px;font-size:.92rem;line-height:1.55}
  .ai-msg--bot{background:var(--white);border:1px solid var(--line);color:var(--ink);border-top-left-radius:4px}
  .ai-msg--me{align-self:flex-end;background:var(--leaf);color:#fff;border-top-right-radius:4px}
  .ai-msg ul{margin:6px 0;padding-left:18px}
  .ai-msg a{color:var(--leaf);font-weight:600;text-decoration:underline;text-underline-offset:2px}
  .ai-chips{display:flex;flex-wrap:wrap;gap:8px;padding:12px 16px;border-top:1px solid var(--line);background:var(--white);max-height:150px;overflow-y:auto}
  .ai-chip{border:1px solid var(--line);background:var(--cream);color:var(--forest);border-radius:999px;padding:8px 12px;font:inherit;font-size:.82rem;font-weight:600;cursor:pointer}
  .ai-chip:hover,.ai-chip:focus-visible{border-color:var(--leaf);background:var(--leaf-soft)}
  .ai-wa{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 16px 16px;padding:12px;border-radius:12px;background:#25A85A;color:#fff;font-weight:700;font-size:.92rem}
  .ai-wa svg{width:18px;height:18px}
  @media (prefers-reduced-motion: reduce){.ai-panel,.ai-fab{transition:none}}`;
  document.head.appendChild(css);

  const fab = document.createElement("button");
  fab.className = "ai-fab"; fab.type = "button";
  fab.setAttribute("aria-label", "ISKA Asistan ile sohbet edin"); fab.setAttribute("aria-expanded", "false");
  fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg><span class="ai-fab__dot"></span>';

  const panel = document.createElement("section");
  panel.className = "ai-panel"; panel.setAttribute("aria-label", "ISKA Asistan"); panel.setAttribute("role", "dialog");
  panel.innerHTML = '<div class="ai-head"><img src="' + BASE + 'assets/iska-k.png" alt=""><div><strong>ISKA Asistan</strong><small>Sık sorulan sorular</small></div><button class="ai-close" type="button" aria-label="Kapat">×</button></div>' +
    '<div class="ai-body" aria-live="polite"></div><div class="ai-chips"></div>' +
    '<a class="ai-wa" href="' + WA + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor"><use href="#i-wa"/></svg>WhatsApp\'tan yazın</a>';
  document.body.append(fab, panel);

  const body = panel.querySelector(".ai-body");
  const chips = panel.querySelector(".ai-chips");
  const add = (html, who) => {
    const m = document.createElement("div");
    m.className = "ai-msg ai-msg--" + who; m.innerHTML = html;
    body.appendChild(m); body.scrollTop = body.scrollHeight;
  };
  const asked = new Set();
  const renderChips = () => {
    chips.innerHTML = "";
    QA.forEach((item, i) => {
      if (asked.has(i)) return;
      const b = document.createElement("button");
      b.type = "button"; b.className = "ai-chip"; b.textContent = item.q;
      b.addEventListener("click", () => {
        asked.add(i); add(item.q, "me"); renderChips();
        setTimeout(() => add(item.a(), "bot"), 350);
      });
      chips.appendChild(b);
    });
    if (!chips.children.length) {
      const r = document.createElement("button");
      r.type = "button"; r.className = "ai-chip"; r.textContent = "Soruları tekrar göster";
      r.addEventListener("click", () => { asked.clear(); renderChips(); });
      chips.appendChild(r);
    }
  };
  let started = false;
  const setOpen = (open) => {
    panel.classList.toggle("is-open", open);
    fab.setAttribute("aria-expanded", String(open));
    if (open && !started) {
      started = true;
      add("Merhaba! Ben ISKA Asistan. Arsalarımızla ilgili merak ettiklerinizi aşağıdaki sorulardan seçebilirsiniz.", "bot");
      renderChips();
    }
  };
  fab.addEventListener("click", () => setOpen(!panel.classList.contains("is-open")));
  panel.querySelector(".ai-close").addEventListener("click", () => { setOpen(false); fab.focus(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("is-open")) setOpen(false); });
})();

/* Ana sayfa: parsellerde beliren yeşil tikler */
(function () {
  const layer = document.querySelector(".hero__ticks");
  if (!layer) return;
  const svg = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  let last = [];
  function spot() {
    const m = innerWidth < 760;
    for (let i = 0; i < 8; i++) {
      const x = m ? 8 + Math.random() * 62 : 60 + Math.random() * 34;
      const y = m ? 84 + Math.random() * 10 : 16 + Math.random() * 72;
      if (last.every((p) => Math.hypot(p[0] - x, p[1] - y) > 14)) return [x, y];
    }
    return null;
  }
  function add() {
    if (document.hidden || layer.childElementCount >= 3) return;
    const p = spot(); if (!p) return;
    last = [p].concat(last).slice(0, 4);
    const t = document.createElement("span");
    t.className = "hero__tick"; t.innerHTML = svg;
    t.style.left = p[0] + "%"; t.style.top = p[1] + "%";
    layer.appendChild(t);
    t.addEventListener("animationend", (e) => { if (e.animationName === "tickPop") t.remove(); });
  }
  setTimeout(function loop() { add(); setTimeout(loop, 1800 + Math.random() * 1600); }, 1500);
})();
