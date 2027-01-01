// Logika utama portofolio, Quick Editor, Lightbox, Cursor, Preloader, Lenis & GSAP
const EDITOR_PIN = "1717";
let activeGalleryFilter = "All";
let cardSlideTimers = [];
let localComments = [];
let toastTimer = null;
let hydrateDebounceTimer = null;
window.__deletedGalleryIds = new Set();
let lightboxState = { id: null, index: 0, images: [] };
window.lenisInstance = null;

// Placeholder SVG bersih tanpa ornamen bulat
function makeEditorialSvg(label, bg, fg) {
  const safe = String(label).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const lines = safe.split("\n");
  const textEls = lines.map((line, i) =>
    `<text x="50%" y="${50 + (i - (lines.length - 1) / 2) * 10}%" text-anchor="middle" dominant-baseline="middle" fill="${fg}" fill-opacity="0.72" font-family="Georgia, serif" font-size="30" font-style="italic">${line}</text>`
  ).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
    <rect width="800" height="600" fill="${bg}"/>
    <rect x="36" y="36" width="728" height="528" fill="none" stroke="${fg}" stroke-opacity="0.14" stroke-width="1.5"/>
    ${textEls}
    <text x="50%" y="88%" text-anchor="middle" fill="${fg}" fill-opacity="0.4" font-family="monospace" font-size="12" letter-spacing="3">DOKUMENTASI</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

const FALLBACK_HERO = makeEditorialSvg("Ryaas Rasyid\nPortrait", "#EAE4D8", "#132A23");
const FALLBACK_ABOUT = makeEditorialSvg("Aktivitas\nSurakarta", "#132A23", "#FAF7F0");
const FALLBACK_GALLERY = makeEditorialSvg("Foto\nDokumentasi", "#EAE4D8", "#132A23");

/* PORTF_CONFIG_START */
const PORTFOLIO_CONFIG = {
  personal: {
    fullName: "Ryaas Rasyid Al-Fara",
    brandInitials: "Ryaas Rasyid",
    location: "Surakarta, Indonesia",
    tagline: "Psikologi, Organisasi & Eksplorasi Digital",
    shortDescription: "Mahasiswa Psikologi Universitas Tiga Serangkai. Sehari-hari aktif di HIMAPSI, riset, pasar modal, dan ngoprek web.",
    aboutNarrative: "Halo, saya Ryaas Rasyid Al-Fara—mahasiswa Psikologi Universitas Tiga Serangkai di Surakarta. Selain kuliah, saya banyak belajar langsung lewat HIMAPSI, PSDM BEM, pengelolaan keuangan KSPM & Kewirausahaan, tim riset PKM/PPK Ormawa, sampai bikin alat web ringan buat bantu kerja organisasi dan belajar mandiri.",
    profileImage: FALLBACK_HERO,
    profileImageAlt: "",
    secondaryImage: FALLBACK_ABOUT,
  },
  social: {
    linkedin: { label: "LinkedIn", handle: "ryaas-rasyid-al-fara", url: "https://www.linkedin.com/in/ryaas-rasyid-al-fara-a0099238a", icon: "fa-brands fa-linkedin-in" },
    instagram: { label: "Instagram", handle: "@rrasyiddalfr", url: "https://www.instagram.com/rrasyiddalfr", icon: "fa-brands fa-instagram" },
    whatsapp: { label: "WhatsApp", handle: "+62 851-7531-1380", url: "https://wa.me/6285175311380", icon: "fa-brands fa-whatsapp" },
    email: { label: "Email", address: "rasyidalfr@gmail.com", handle: "rasyidalfr@gmail.com", url: "mailto:rasyidalfr@gmail.com", icon: "fa-solid fa-envelope" },
  },
  experiences: [
    { period: "2026 – NOW", role: "Ketua HIMAPSI", organization: "Universitas Tiga Serangkai", type: "Kepemimpinan", description: "Mengoordinasikan seluruh divisi dan pengurus himpunan untuk menyusun arah gerak serta mengawal jalannya program kerja selama satu periode." },
    { period: "2026 – NOW", role: "Anggota Divisi PSDM", organization: "BEM Universitas Tiga Serangkai", type: "Organisasi", description: "Ikut merancang dan menjalankan agenda kaderisasi serta pengembangan kapasitas mahasiswa baru di lingkungan kampus." },
    { period: "2026 – NOW", role: "Divisi Bendahara", organization: "KSPM & Kewirausahaan", type: "Keuangan", description: "Mencatat arus kas organisasi, mengelola pembukuan 53+ transaksi pasar modal & kegiatan, serta menyusun laporan berkala." },
    { period: "2026 – NOW", role: "Tim Riset & Sponsorship", organization: "PKM, P2MW, PPK ORMAWA", type: "Riset", description: "Menyusun proposal riset dan wirausaha kompetitif tingkat nasional sekaligus menjalin kemitraan sponsorship untuk mendukung program tim." },
  ],
  projects: [
    {
      id: "proj-1",
      title: "Dashboard Monitoring Divisi",
      category: "Web Tool",
      year: "2026",
      description: "Sistem pemantauan kinerja divisi organisasi berbasis web dengan indikator berbobot dan unggah bukti kegiatan.",
      tags: ["HTML", "Tailwind", "Firestore"],
      image: "",
      url: ""
    },
    {
      id: "proj-2",
      title: "AI Book Reader",
      category: "Aplikasi Web",
      year: "2026",
      description: "Pembaca PDF dan buku pribadi bebas distraksi dengan integrasi Google Drive untuk membantu riset dan belajar.",
      tags: ["JavaScript", "PDF", "AI"],
      image: "",
      url: ""
    },
    {
      id: "proj-3",
      title: "StatPro — Statistik Web",
      category: "Alat Akademik",
      year: "2026",
      description: "Aplikasi statistik gaya SPSS untuk olah data deskriptif, validitas, reliabilitas, uji-t, korelasi, dan regresi.",
      tags: ["Statistika", "Psikologi", "Web"],
      image: "",
      url: ""
    }
  ],
  gallery: [
    {
      id: "gal-1",
      title: "Solo Menari 2026",
      category: "Volunteer",
      year: "2026",
      location: "Surakarta",
      images: [
        makeEditorialSvg("Solo Menari\n2026 — 01", "#EAE4D8", "#132A23"),
        makeEditorialSvg("Solo Menari\n2026 — 02", "#CBE3D8", "#132A23")
      ],
      caption: "Relawan lapangan dalam perhelatan budaya tahunan Solo Menari 2026."
    },
    {
      id: "gal-2",
      title: "FESTARA & FESPIN XIII",
      category: "Volunteer",
      year: "2026",
      location: "Surakarta",
      images: [
        makeEditorialSvg("FESTARA &\nFESPIN XIII", "#CBE3D8", "#132A23"),
        makeEditorialSvg("Koordinasi\nPeserta", "#EAE4D8", "#132A23")
      ],
      caption: "Koordinasi peserta dan operasional festival tingkat nasional."
    },
    {
      id: "gal-3",
      title: "Sarasehan Balai Kota",
      category: "Experience",
      year: "2026",
      location: "Pendhapi Balai Kota",
      images: [
        makeEditorialSvg("Sarasehan\nBalai Kota", "#132A23", "#FAF7F0"),
        makeEditorialSvg("Pendhapi\nSurakarta", "#EAE4D8", "#132A23")
      ],
      caption: "Pengelolaan registrasi dan distribusi sertifikat peserta di Pendhapi Balai Kota."
    }
  ],
  skills: [
    { category: "Kepemimpinan", icon: "users", items: ["Koordinasi Tim", "Manajemen Acara", "Penganggaran", "Public Speaking"] },
    { category: "Psikologi & Riset", icon: "brain", items: ["Observasi Perilaku", "Wawancara Kualitatif", "PKM & PPK ORMAWA", "Analisis Masalah"] },
    { category: "Pasar Modal", icon: "trending-up", items: ["Investasi Saham", "Analisis Teknikal", "Manajemen Risiko"] },
    { category: "Digital & Web", icon: "code", items: ["HTML & Tailwind", "JavaScript", "Firebase Firestore", "Pemanfaatan AI"] },
  ],
  certifications: [
    { year: "2026", title: "Sekolah Pasar Modal (SPM)", issuer: "KP BEI Jawa Tengah 2", image: makeEditorialSvg("Sertifikat\nSPM BEI", "#EAE4D8", "#132A23") },
    { year: "2026", title: "Sofdohian Academy #3", issuer: "Tiga Serangkai Smart Office", image: makeEditorialSvg("Sofdohian\nAcademy #3", "#CBE3D8", "#132A23") },
    { year: "2026", title: "Smart Money On Tour", issuer: "Praktisi Pasar Modal Solo", image: makeEditorialSvg("Smart Money\nOn Tour", "#EAE4D8", "#132A23") },
    { year: "2026", title: "IPOT Starter Bootcamp", issuer: "Indo Premier Sekuritas", image: makeEditorialSvg("IPOT Starter\nBootcamp", "#132A23", "#FAF7F0") },
  ],
};
/* PORTF_CONFIG_END */

function normalizeImageUrl(url) {
  if (!url) return "";
  const clean = String(url).trim();
  if (clean.startsWith("data:")) return clean;
  const driveMatch =
    clean.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    clean.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/) ||
    clean.match(/drive\.google\.com\/uc\?.*id=([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1200`;
  }
  return clean;
}


function getYouTubeId(url) {
  if (!url) return "";
  const clean = String(url).trim();
  const m = clean.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : "";
}

function parseMediaItem(rawUrl) {
  const clean = String(rawUrl || "").trim();
  if (!clean) return { type: "image", src: FALLBACK_GALLERY };
  const ytId = getYouTubeId(clean);
  if (ytId) {
    const isShort = /youtube\.com\/shorts\//i.test(clean);
    return {
      type: "youtube",
      id: ytId,
      isShort,
      src: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
      embed: `https://www.youtube.com/embed/${ytId}?rel=0&autoplay=1`,
    };
  }
  const noQuery = clean.split(/[?#]/)[0].toLowerCase();
  if (/\.(mp4|webm|mov|m4v)$/.test(noQuery) || /^data:video\//.test(clean.toLowerCase())) {
    return { type: "video", src: clean };
  }
  return { type: "image", src: normalizeImageUrl(clean) };
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function categoryLabelId(cat) {
  const map = { Experience: "Experience", Volunteer: "Volunteer", Event: "Event", All: "All" };
  return map[cat] || cat || "Experience";
}

function showToast(msg) {
  const el = document.getElementById("toast");
  const msgEl = document.getElementById("toast-msg");
  if (!el || !msgEl) return;
  msgEl.textContent = msg;
  el.classList.remove("translate-y-20", "opacity-0", "pointer-events-none");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add("translate-y-20", "opacity-0", "pointer-events-none");
  }, 2600);
}
window.showToast = showToast;

function copyToClipboard(text, msg) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => showToast(msg || "Disalin.")).catch(() => fallbackCopy(text, msg));
  } else {
    fallbackCopy(text, msg);
  }
}
function fallbackCopy(text, msg) {
  const t = document.createElement("textarea");
  t.value = text;
  t.style.position = "fixed";
  t.style.opacity = "0";
  document.body.appendChild(t);
  t.select();
  try { document.execCommand("copy"); showToast(msg || "Disalin."); } catch (_) { showToast(text); }
  document.body.removeChild(t);
}

/* HYDRATE SEMUA SECTION */
function hydrateAll() {
  const { personal, social, experiences, skills, certifications } = PORTFOLIO_CONFIG;
  document.title = `${personal.fullName} — Portfolio`;

  const brandEl = document.getElementById("nav-brand-name");
  if (brandEl) brandEl.textContent = personal.brandInitials || "Ryaas Rasyid";
  const locEl = document.getElementById("hero-location");
  if (locEl) locEl.textContent = personal.location;
  const heroNameEl = document.getElementById("hero-full-name");
  if (heroNameEl) heroNameEl.textContent = personal.fullName;
  const tagEl = document.getElementById("hero-tagline");
  if (tagEl) tagEl.textContent = personal.tagline;
  const descEl = document.getElementById("hero-description");
  if (descEl) descEl.textContent = personal.shortDescription;
  const aboutEl = document.getElementById("about-intro-text");
  if (aboutEl) aboutEl.textContent = personal.aboutNarrative;

  const heroImg = document.getElementById("hero-profile-img");
  if (heroImg) {
    heroImg.src = normalizeImageUrl(personal.profileImage) || FALLBACK_HERO;
    heroImg.onerror = () => { heroImg.onerror = null; heroImg.src = FALLBACK_HERO; };
  }
  const heroAltImg = document.getElementById("hero-profile-img-alt");
  if (heroAltImg) {
    const altSource = personal.profileImageAlt && String(personal.profileImageAlt).trim()
      ? personal.profileImageAlt
      : (personal.secondaryImage || FALLBACK_ABOUT);
    heroAltImg.src = normalizeImageUrl(altSource) || FALLBACK_ABOUT;
    heroAltImg.onerror = () => { heroAltImg.onerror = null; heroAltImg.src = FALLBACK_ABOUT; };
  }
  const aboutImg = document.getElementById("about-secondary-img");
  if (aboutImg) {
    aboutImg.src = normalizeImageUrl(personal.secondaryImage) || FALLBACK_ABOUT;
    aboutImg.onerror = () => { aboutImg.onerror = null; aboutImg.src = FALLBACK_ABOUT; };
  }

  const emailCta = document.getElementById("contact-email-cta");
  if (emailCta && social.email) emailCta.href = social.email.url;
  const footEl = document.getElementById("footer-copyright");
  if (footEl) footEl.textContent = `© ${new Date().getFullYear()} ${personal.fullName}.`;

  // Tautan sosial hero dengan ikon aplikasi (LinkedIn, Instagram, WhatsApp, Email)
  const socials = Object.values(social);
  const heroSocialWrap = document.getElementById("hero-social-links");
  if (heroSocialWrap) {
    heroSocialWrap.innerHTML = socials.map(s => `
      <a href="${escapeHtml(s.url)}" ${s.label !== "Email" ? 'target="_blank" rel="noopener noreferrer"' : ""} aria-label="${escapeHtml(s.label)}" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ivory-dark/75 border border-navy/10 text-xs font-medium text-navy/80 hover:border-orange hover:text-orange hover:bg-ivory transition-all hover:-translate-y-0.5 hover:shadow-sm interactive">
        <i class="${escapeHtml(s.icon || "fa-solid fa-link")} text-[13px] w-4 text-center" aria-hidden="true"></i>
        <span>${escapeHtml(s.label)}</span>
      </a>
    `).join("");
  }

  // Daftar Pengalaman (gaya tabel CV editorial)
  const expList = document.getElementById("experience-list");
  if (expList) {
    expList.innerHTML = experiences.map((exp) => `
      <article class="stagger-item py-7 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline">
        <div class="md:col-span-3">
          <span class="font-mono text-[11px] uppercase tracking-wider text-ivory/55">${escapeHtml(exp.period)}</span>
          <span class="block font-mono text-[10px] text-ivory/65 mt-0.5">${escapeHtml(exp.type)}</span>
        </div>
        <div class="md:col-span-4">
          <h3 class="font-display font-semibold text-xl sm:text-[22px] tracking-tight text-ivory leading-snug">${escapeHtml(exp.role)}</h3>
          <p class="text-sm text-sage-light/85 mt-0.5">${escapeHtml(exp.organization)}</p>
        </div>
        <div class="md:col-span-5">
          <p class="text-sm text-ivory/70 leading-relaxed">${escapeHtml(exp.description)}</p>
        </div>
      </article>
    `).join("");
  }

  // Kemampuan (kartu bersih seragam dengan chip/pill ringkas)
  const skillsGrid = document.getElementById("skills-grid");
  if (skillsGrid) {
    skillsGrid.innerHTML = skills.map((g) => `
      <div class="stagger-item p-5 rounded-2xl bg-ivory-dark/65 border border-navy/10 hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col">
        <div class="flex items-center gap-3 mb-4">
          <span class="w-9 h-9 rounded-xl bg-sage-light/70 border border-navy/10 text-navy flex items-center justify-center shrink-0">
            <i data-lucide="${escapeHtml(g.icon || "sparkles")}" class="w-4 h-4"></i>
          </span>
          <h3 class="font-display font-semibold text-lg tracking-tight text-navy leading-snug">${escapeHtml(g.category)}</h3>
        </div>
        <div class="flex flex-wrap gap-2">
          ${(g.items || []).map(item => `<span class="px-3 py-1.5 rounded-full bg-ivory border border-navy/10 text-xs font-medium text-navy/85">${escapeHtml(item)}</span>`).join("")}
        </div>
      </div>
    `).join("");
  }

  // Sertifikat (frame rounded-2xl modern)
  const certList = document.getElementById("certifications-list");
  if (certList) {
    certList.innerHTML = certifications.map((c, idx) => `
      <article data-cert-idx="${idx}" role="button" tabindex="0" aria-label="Lihat sertifikat ${escapeHtml(c.title)}" class="stagger-item cert-card group cursor-pointer flex flex-col interactive">
        <div class="aspect-[16/11] bg-ivory rounded-2xl border border-navy/10 overflow-hidden mb-3 transition-all group-hover:shadow-md group-hover:-translate-y-0.5">
          <img src="${escapeHtml(normalizeImageUrl(c.image))}" alt="${escapeHtml(c.title)}" class="cert-img w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" loading="lazy" />
        </div>
        <span class="font-mono text-[10px] uppercase tracking-wider text-orange">${escapeHtml(c.year)}</span>
        <h3 class="font-display font-semibold text-base sm:text-lg tracking-tight text-navy group-hover:text-orange transition-colors mt-0.5 leading-snug">${escapeHtml(c.title)}</h3>
        <p class="text-xs text-sage mt-1">${escapeHtml(c.issuer)}</p>
      </article>
    `).join("");

    certList.querySelectorAll(".cert-img").forEach((img, i) => {
      img.addEventListener("error", () => {
        img.onerror = null;
        img.src = makeEditorialSvg(certifications[i]?.title || "Sertifikat", "#EAE4D8", "#132A23");
      });
    });
    certList.querySelectorAll(".cert-card").forEach(card => {
      const open = () => openCertLightbox(Number(card.getAttribute("data-cert-idx")));
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  // Kontak cards dengan ikon aplikasi (LinkedIn, Instagram, WhatsApp, Email)
  const netGrid = document.getElementById("networking-cards-grid");
  if (netGrid) {
    netGrid.innerHTML = socials.map(s => `
      <a href="${escapeHtml(s.url)}" ${s.label !== "Email" ? 'target="_blank" rel="noopener noreferrer"' : ""} aria-label="${escapeHtml(s.label)}" class="group flex items-center gap-3.5 p-4 rounded-2xl border border-ivory/15 bg-ivory/5 hover:border-orange hover:bg-ivory/10 transition-all hover:-translate-y-0.5 interactive">
        <span class="w-10 h-10 rounded-xl bg-ivory/10 group-hover:bg-orange text-ivory flex items-center justify-center shrink-0 transition-colors">
          <i class="${escapeHtml(s.icon || "fa-solid fa-link")} text-base" aria-hidden="true"></i>
        </span>
        <div class="min-w-0 flex-1">
          <span class="font-mono text-[10px] uppercase tracking-[0.14em] text-ivory/55 group-hover:text-sage-light transition-colors block">${escapeHtml(s.label)}</span>
          <p class="text-sm text-ivory font-medium truncate">${escapeHtml(s.handle)}</p>
        </div>
        <i data-lucide="arrow-up-right" class="w-4 h-4 text-ivory/65 group-hover:text-orange shrink-0 transition-colors"></i>
      </a>
    `).join("");
  }

  renderProjects();
  renderGalleryCards();
  if (window.lucide) window.lucide.createIcons();
  if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
}

function scheduleHydrate() {
  clearTimeout(hydrateDebounceTimer);
  hydrateDebounceTimer = setTimeout(() => hydrateAll(), 60);
}

function normalizeProjectUrl(raw) {
  const clean = String(raw || "").trim();
  if (!clean) return "";
  if (/^https?:\/\//i.test(clean) || /^data:/i.test(clean)) return clean;
  if (/^(videos\/|\.\/)/i.test(clean)) return clean;
  return `https://${clean}`;
}

function parseProjectSource(raw) {
  const clean = normalizeProjectUrl(raw);
  if (!clean) return { type: "none", href: "" };
  const ytId = getYouTubeId(clean);
  if (ytId) {
    const isShort = /youtube\.com\/shorts\//i.test(clean);
    return {
      type: "youtube",
      id: ytId,
      isShort,
      thumb: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
      embed: `https://www.youtube.com/embed/${ytId}?rel=0&autoplay=1`,
      href: clean,
    };
  }
  const noQuery = clean.split(/[?#]/)[0].toLowerCase();
  if (/\.(mp4|webm|mov|m4v)$/.test(noQuery) || /^data:video\//.test(clean.toLowerCase())) {
    return { type: "video", src: clean, href: clean };
  }
  if (/\.(png|jpe?g|webp|gif|svg)$/.test(noQuery) || /drive\.google\.com\/(file|open|uc)/i.test(clean)) {
    return { type: "image", src: normalizeImageUrl(clean), href: clean };
  }
  let domain = "website";
  try { domain = new URL(clean).hostname.replace(/^www\./, ""); } catch (_) {}
  return { type: "website", src: clean, domain, href: clean };
}

function renderProjects() {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;
  const list = PORTFOLIO_CONFIG.projects || [];
  if (!list.length) {
    grid.innerHTML = `<div class="col-span-full py-10 border-t border-b border-dashed border-navy/20 text-center font-mono text-xs text-navy/55">Belum ada karya. Tambahkan melalui Quick Editor.</div>`;
    return;
  }
  const projIconFor = (cat) => {
    const c = String(cat || "").toLowerCase();
    if (c.includes("akademik") || c.includes("stat")) return "bar-chart-3";
    if (c.includes("aplikasi") || c.includes("ai")) return "book-open";
    return "layout-dashboard";
  };
  grid.innerHTML = list.map((p, idx) => {
    const srcInfo = parseProjectSource(p.url || p.image || "");
    const hasUrl = srcInfo.type !== "none";
    const tagsPills = (p.tags || []).map(t => `<span class="px-2.5 py-1 rounded-full bg-ivory border border-navy/10 font-mono text-[10px] text-navy/75">${escapeHtml(t)}</span>`).join("");
    let previewHtml = "";
    if (srcInfo.type === "youtube") {
      previewHtml = `
        <div class="relative aspect-[16/10] w-full bg-navy border-b border-navy/10 overflow-hidden flex items-center justify-center">
          <img src="${escapeHtml(srcInfo.thumb)}" alt="${escapeHtml(p.title)}" class="w-full h-full object-contain" loading="lazy" />
          <span class="absolute inset-0 bg-navy/20 flex items-center justify-center group-hover:bg-navy/35 transition-colors">
            <span class="w-12 h-12 rounded-full bg-orange text-ivory flex items-center justify-center shadow-md">
              <i data-lucide="play" class="w-5 h-5 fill-current ml-0.5"></i>
            </span>
          </span>
          <span class="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-navy/85 border border-ivory/15 text-ivory font-mono text-[9px] uppercase tracking-wider">${srcInfo.isShort ? "Shorts" : "YouTube"}</span>
        </div>
      `;
    } else if (srcInfo.type === "video") {
      previewHtml = `
        <div class="relative aspect-[16/10] w-full bg-navy border-b border-navy/10 overflow-hidden flex items-center justify-center">
          <video src="${escapeHtml(srcInfo.src)}" autoplay muted loop playsinline preload="metadata" class="w-full h-full object-contain pointer-events-none"></video>
          <span class="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-navy/85 border border-ivory/15 text-ivory font-mono text-[9px] uppercase tracking-wider">
            <i data-lucide="play" class="w-2.5 h-2.5 fill-current"></i>
            <span>Video</span>
          </span>
        </div>
      `;
    } else if (srcInfo.type === "image") {
      previewHtml = `
        <div class="aspect-[16/10] w-full bg-ivory-dark border-b border-navy/10 overflow-hidden flex items-center justify-center">
          <img src="${escapeHtml(srcInfo.src)}" alt="${escapeHtml(p.title)}" class="w-full h-full object-contain" loading="lazy" />
        </div>
      `;
    } else if (srcInfo.type === "website") {
      previewHtml = `
        <div class="aspect-[16/10] w-full bg-ivory border-b border-navy/10 overflow-hidden flex flex-col">
          <div class="h-6 px-2.5 bg-ivory-dark border-b border-navy/10 flex items-center gap-1.5 shrink-0">
            <span class="w-1.5 h-1.5 rounded-full bg-orange/70"></span>
            <span class="w-1.5 h-1.5 rounded-full bg-acid/80"></span>
            <span class="w-1.5 h-1.5 rounded-full bg-sage/50"></span>
            <span class="ml-1 font-mono text-[9px] text-navy/55 truncate">${escapeHtml(srcInfo.domain)}</span>
          </div>
          <div class="relative flex-1 w-full bg-ivory overflow-hidden">
            <iframe
              src="${escapeHtml(srcInfo.src)}"
              title="Preview ${escapeHtml(p.title)}"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              class="w-[200%] h-[200%] origin-top-left scale-50 border-0 pointer-events-none bg-white"
            ></iframe>
            <span class="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-navy/85 border border-ivory/15 text-ivory font-mono text-[9px] uppercase tracking-wider">
              <span class="w-1.5 h-1.5 rounded-full bg-sage-light"></span>
              <span>Live Site</span>
            </span>
          </div>
        </div>
      `;
    } else {
      previewHtml = `
        <div class="aspect-[16/10] w-full bg-sage-light/40 border-b border-navy/10 p-5 flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="w-9 h-9 rounded-xl bg-ivory border border-navy/10 text-navy flex items-center justify-center">
              <i data-lucide="${projIconFor(p.category)}" class="w-4 h-4"></i>
            </span>
            <span class="px-2 py-0.5 rounded-full bg-ivory/90 border border-navy/10 font-mono text-[10px] text-navy/65">${escapeHtml(p.year || "2026")}</span>
          </div>
          <div>
            <span class="font-mono text-[10px] uppercase tracking-wider text-navy/55 block">${escapeHtml(p.category || "Project")}</span>
            <p class="font-display font-semibold text-base text-navy/90 truncate mt-0.5">${escapeHtml(p.title)}</p>
          </div>
        </div>
      `;
    }
    return `
      <article data-proj-idx="${idx}" role="button" tabindex="0" aria-label="Buka proyek ${escapeHtml(p.title)}" class="stagger-item proj-card group flex flex-col justify-between rounded-2xl bg-ivory-dark/70 border border-navy/10 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer interactive">
        <div>
          ${previewHtml}
          <div class="p-5 pb-4">
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="font-mono text-[10px] uppercase tracking-wider text-orange">${escapeHtml(p.category || "Project")}</span>
              <span class="font-mono text-[10px] text-navy/65">${escapeHtml(p.year || "2026")}</span>
            </div>
            <h3 class="font-display font-semibold text-xl tracking-tight text-navy group-hover:text-orange transition-colors leading-snug mb-2">${escapeHtml(p.title)}</h3>
            <p class="text-sm text-sage leading-relaxed">${escapeHtml(p.description || "")}</p>
          </div>
        </div>
        <div class="px-5 py-3.5 border-t border-navy/10 flex items-center justify-between gap-3">
          <div class="flex flex-wrap gap-1.5">${tagsPills}</div>
          ${hasUrl ? `
            <a href="${escapeHtml(srcInfo.href)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="inline-flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-wider text-orange hover:text-navy transition-colors shrink-0 interactive">
              <span>Open</span>
              <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
            </a>
          ` : `
            <span class="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-navy/65 group-hover:text-orange transition-colors shrink-0">
              <span>Preview</span>
              <i data-lucide="maximize-2" class="w-3 h-3"></i>
            </span>
          `}
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll(".proj-card").forEach(card => {
    const open = () => openProjectLightbox(Number(card.getAttribute("data-proj-idx")));
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });
}

/* DOKUMENTASI / GALERI ARSIP */
function renderGalleryCards() {
  const grid = document.getElementById("volunteer-gallery-grid");
  if (!grid) return;

  cardSlideTimers.forEach(t => clearInterval(t));
  cardSlideTimers = [];

  const allItems = PORTFOLIO_CONFIG.gallery || [];
  const items = activeGalleryFilter === "All"
    ? allItems
    : allItems.filter(it => (it.category || "Experience").toLowerCase() === activeGalleryFilter.toLowerCase());

  if (!items.length) {
    grid.innerHTML = `<div class="col-span-full py-10 border-t border-b border-dashed border-navy/20 text-center font-mono text-xs text-navy/55">Belum ada dokumentasi pada kategori ini.</div>`;
    return;
  }

  grid.innerHTML = items.map((item, cardIdx) => {
    const imgs = (item.images && item.images.length) ? item.images : [item.image || FALLBACK_GALLERY];
    const hasMultiple = imgs.length > 1;
    return `
      <article class="stagger-item flex flex-col">
        <div id="gal-viewport-${cardIdx}" class="relative aspect-[4/3] bg-ivory-dark rounded-2xl border border-navy/10 overflow-hidden select-none mb-3.5 transition-all hover:shadow-md hover:-translate-y-0.5">
          <div id="gal-track-${cardIdx}" class="flex w-full h-full transition-transform duration-500 ease-out" data-index="0" data-count="${imgs.length}">
            ${imgs.map((rawSrc, sIdx) => {
              const media = parseMediaItem(rawSrc);
              if (media.type === "video") {
                return `
                  <div class="gal-slide-media relative w-full h-full shrink-0 bg-navy flex items-center justify-center cursor-zoom-in interactive" data-gal-id="${escapeHtml(item.id)}" data-slide-idx="${sIdx}">
                    <video
                      src="${escapeHtml(media.src)}"
                      autoplay
                      muted
                      loop
                      playsinline
                      preload="metadata"
                      class="w-full h-full object-contain pointer-events-none"
                    ></video>
                    <span class="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-navy/85 border border-ivory/15 text-ivory font-mono text-[9px] uppercase tracking-wider">
                      <i data-lucide="play" class="w-2.5 h-2.5 fill-current"></i>
                      <span>Video</span>
                    </span>
                  </div>
                `;
              }
              if (media.type === "youtube") {
                return `
                  <div class="gal-slide-media relative w-full h-full shrink-0 bg-navy flex items-center justify-center cursor-pointer interactive" data-gal-id="${escapeHtml(item.id)}" data-slide-idx="${sIdx}">
                    <img
                      src="${escapeHtml(media.src)}"
                      alt="${escapeHtml(item.title)} ${sIdx + 1}"
                      class="w-full h-full object-contain"
                      loading="lazy"
                    />
                    <span class="absolute inset-0 bg-navy/20 flex items-center justify-center transition-colors hover:bg-navy/35">
                      <span class="w-12 h-12 rounded-full bg-orange text-ivory flex items-center justify-center shadow-md">
                        <i data-lucide="play" class="w-5 h-5 fill-current ml-0.5"></i>
                      </span>
                    </span>
                    <span class="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-navy/85 border border-ivory/15 text-ivory font-mono text-[9px] uppercase tracking-wider">
                      <span>${media.isShort ? "Shorts" : "YouTube"}</span>
                    </span>
                  </div>
                `;
              }
              return `
                <div class="w-full h-full shrink-0 bg-ivory-dark flex items-center justify-center">
                  <img
                    src="${escapeHtml(media.src)}"
                    alt="${escapeHtml(item.title)} ${sIdx + 1}"
                    data-gal-id="${escapeHtml(item.id)}"
                    data-slide-idx="${sIdx}"
                    class="gal-slide-img w-full h-full object-contain cursor-zoom-in interactive"
                    loading="lazy"
                  />
                </div>
              `;
            }).join("")}
          </div>
          ${hasMultiple ? `
            <button type="button" data-card-idx="${cardIdx}" data-delta="-1" aria-label="Foto sebelumnya" class="gal-step-btn absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-ivory/90 hover:bg-orange hover:text-ivory text-navy border border-navy/10 flex items-center justify-center transition-colors shadow-sm interactive">
              <i data-lucide="chevron-left" class="w-4 h-4"></i>
            </button>
            <button type="button" data-card-idx="${cardIdx}" data-delta="1" aria-label="Foto berikutnya" class="gal-step-btn absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-ivory/90 hover:bg-orange hover:text-ivory text-navy border border-navy/10 flex items-center justify-center transition-colors shadow-sm interactive">
              <i data-lucide="chevron-right" class="w-4 h-4"></i>
            </button>
            <span id="gal-counter-${cardIdx}" class="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-navy/80 text-ivory font-mono text-[10px]">1/${imgs.length}</span>
          ` : ""}
        </div>
        <div class="flex items-baseline justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-navy/65 mb-1">
          <span>${escapeHtml(categoryLabelId(item.category))} &middot; ${escapeHtml(item.location || "Surakarta")}</span>
          <span>${escapeHtml(item.year || "2026")}</span>
        </div>
        <h3 class="font-display font-semibold text-xl tracking-tight text-navy leading-snug mb-1">${escapeHtml(item.title)}</h3>
        <p class="text-sm text-sage leading-relaxed">${escapeHtml(item.caption || "")}</p>
      </article>
    `;
  }).join("");

  grid.querySelectorAll(".gal-slide-img").forEach(img => {
    img.addEventListener("error", () => { img.onerror = null; img.src = FALLBACK_GALLERY; });
    img.addEventListener("click", () => {
      openGalleryLightbox(img.getAttribute("data-gal-id"), Number(img.getAttribute("data-slide-idx")));
    });
  });
  grid.querySelectorAll(".gal-slide-media").forEach(el => {
    el.addEventListener("click", () => {
      openGalleryLightbox(el.getAttribute("data-gal-id"), Number(el.getAttribute("data-slide-idx")));
    });
  });

  grid.querySelectorAll(".gal-step-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      stepCardSlide(Number(btn.getAttribute("data-card-idx")), Number(btn.getAttribute("data-delta")));
    });
  });

  items.forEach((item, cardIdx) => {
    const vp = document.getElementById(`gal-viewport-${cardIdx}`);
    const imgs = (item.images && item.images.length) ? item.images : [item.image];
    if (!vp) return;

    let startX = 0;
    vp.addEventListener("touchstart", e => { startX = e.changedTouches[0].screenX; }, { passive: true });
    vp.addEventListener("touchend", e => {
      const diff = e.changedTouches[0].screenX - startX;
      if (diff > 40) stepCardSlide(cardIdx, -1);
      else if (diff < -40) stepCardSlide(cardIdx, 1);
    }, { passive: true });

    if (imgs.length > 1) {
      let isPaused = false;
      vp.addEventListener("mouseenter", () => { isPaused = true; });
      vp.addEventListener("mouseleave", () => { isPaused = false; });
      const timer = setInterval(() => {
        if (!isPaused) stepCardSlide(cardIdx, 1);
      }, 4200 + cardIdx * 400);
      cardSlideTimers.push(timer);
    }
  });

  if (window.lucide) window.lucide.createIcons();
}

function setCardSlide(cardIdx, targetIdx) {
  const track = document.getElementById(`gal-track-${cardIdx}`);
  if (!track) return;
  const count = Number(track.getAttribute("data-count")) || 1;
  const nextIdx = ((targetIdx % count) + count) % count;
  track.setAttribute("data-index", String(nextIdx));
  track.style.transform = `translateX(-${nextIdx * 100}%)`;
  const counter = document.getElementById(`gal-counter-${cardIdx}`);
  if (counter) counter.textContent = `${nextIdx + 1}/${count}`;
}

function stepCardSlide(cardIdx, delta) {
  const track = document.getElementById(`gal-track-${cardIdx}`);
  if (!track) return;
  setCardSlide(cardIdx, (Number(track.getAttribute("data-index")) || 0) + delta);
}

/* BUKU TAMU */
function renderComments(comments) {
  const container = document.getElementById("comments-list");
  const countEl = document.getElementById("comment-count");
  if (!container) return;
  if (countEl) countEl.textContent = `${comments.length} catatan`;
  if (!comments.length) {
    container.innerHTML = `<div class="py-8 text-sm text-sage">Belum ada catatan. Jadilah yang pertama menulis pesan.</div>`;
    return;
  }
  container.innerHTML = comments.map(c => {
    const dt = c.createdAt ? new Date(c.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "";
    return `
      <div class="py-4 space-y-1">
        <div class="flex items-baseline justify-between gap-3">
          <span class="font-medium text-sm text-navy">${escapeHtml(c.name)}</span>
          <span class="font-mono text-[10px] text-navy/65">${dt}</span>
        </div>
        <p class="text-sm text-sage leading-relaxed">${escapeHtml(c.message)}</p>
      </div>
    `;
  }).join("");
}
window.renderComments = renderComments;

/* LIGHTBOX MODAL + NAVIGASI PREV/NEXT & KEYBOARD */
function openLightboxHtml(html) {
  const modal = document.getElementById("lightbox-modal");
  document.getElementById("lightbox-content-body").innerHTML = html;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.body.classList.add("modal-open");
  if (window.lucide) window.lucide.createIcons();
}

function renderGalleryLightboxContent() {
  const item = (PORTFOLIO_CONFIG.gallery || []).find(g => g.id === lightboxState.id);
  if (!item || !lightboxState.images.length) return;
  const total = lightboxState.images.length;
  const idx = ((lightboxState.index % total) + total) % total;
  lightboxState.index = idx;
  const media = parseMediaItem(lightboxState.images[idx] || FALLBACK_GALLERY);
  const hasNav = total > 1;
  let mediaHtml = "";
  if (media.type === "video") {
    mediaHtml = `<video src="${escapeHtml(media.src)}" controls autoplay playsinline class="w-full max-h-[70vh] object-contain rounded-xl border border-navy/10 bg-navy mx-auto"></video>`;
  } else if (media.type === "youtube") {
    const frameClass = media.isShort
      ? "aspect-[9/16] h-[68vh] max-h-[560px] w-auto max-w-full mx-auto"
      : "aspect-video w-full";
    mediaHtml = `<div class="${frameClass} rounded-xl overflow-hidden border border-navy/10 bg-navy"><iframe src="${escapeHtml(media.embed)}" title="${escapeHtml(item.title)}" class="w-full h-full" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
  } else {
    mediaHtml = `<img src="${escapeHtml(media.src)}" alt="${escapeHtml(item.title)} ${idx + 1}" class="w-full max-h-[62vh] object-contain rounded-xl border border-navy/10 bg-ivory-dark mx-auto" />`;
  }
  openLightboxHtml(`
    <div class="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-navy/55">
      <span>${escapeHtml(categoryLabelId(item.category))} &middot; ${escapeHtml(item.year || "2026")}</span>
      ${hasNav ? `<span>${idx + 1} / ${total}</span>` : ""}
    </div>
    <h3 class="font-display font-bold text-2xl tracking-tight text-navy">${escapeHtml(item.title)}</h3>
    <div class="relative">
      ${mediaHtml}
      ${hasNav ? `
        <button type="button" id="lb-prev-btn" aria-label="Foto sebelumnya" class="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-ivory/90 hover:bg-orange hover:text-ivory text-navy border border-navy/15 flex items-center justify-center transition-colors shadow-sm interactive">
          <i data-lucide="chevron-left" class="w-4 h-4"></i>
        </button>
        <button type="button" id="lb-next-btn" aria-label="Foto berikutnya" class="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-ivory/90 hover:bg-orange hover:text-ivory text-navy border border-navy/15 flex items-center justify-center transition-colors shadow-sm interactive">
          <i data-lucide="chevron-right" class="w-4 h-4"></i>
        </button>
      ` : ""}
    </div>
    <p class="text-sm text-sage">${escapeHtml(item.caption || "")}</p>
  `);
  document.getElementById("lb-prev-btn")?.addEventListener("click", () => stepLightbox(-1));
  document.getElementById("lb-next-btn")?.addEventListener("click", () => stepLightbox(1));
}

function stepLightbox(delta) {
  if (!lightboxState.id || lightboxState.images.length < 2) return;
  lightboxState.index += delta;
  renderGalleryLightboxContent();
}

function openGalleryLightbox(id, slideIdx = 0) {
  const item = (PORTFOLIO_CONFIG.gallery || []).find(g => g.id === id);
  if (!item) return;
  const imgs = (item.images && item.images.length) ? item.images : [item.image || FALLBACK_GALLERY];
  lightboxState = { id, index: slideIdx, images: imgs };
  renderGalleryLightboxContent();
}

function openProjectLightbox(idx) {
  const p = (PORTFOLIO_CONFIG.projects || [])[idx];
  if (!p) return;
  const srcInfo = parseProjectSource(p.url || p.image || "");
  const hasUrl = srcInfo.type !== "none";
  const tagsPills = (p.tags || []).map(t => `<span class="px-2.5 py-1 rounded-full bg-ivory-dark border border-navy/10 font-mono text-[10px] text-navy/80">${escapeHtml(t)}</span>`).join("");

  let mediaHtml = "";
  if (srcInfo.type === "youtube") {
    const frameClass = srcInfo.isShort
      ? "aspect-[9/16] h-[64vh] max-h-[540px] w-auto max-w-full mx-auto"
      : "aspect-video w-full";
    mediaHtml = `
      <div class="${frameClass} rounded-xl overflow-hidden border border-navy/10 bg-navy">
        <iframe
          src="${escapeHtml(srcInfo.embed)}"
          title="${escapeHtml(p.title)}"
          class="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        ></iframe>
      </div>
    `;
  } else if (srcInfo.type === "video") {
    mediaHtml = `<video src="${escapeHtml(srcInfo.src)}" controls autoplay playsinline class="w-full max-h-[65vh] object-contain rounded-xl border border-navy/10 bg-navy mx-auto"></video>`;
  } else if (srcInfo.type === "image") {
    mediaHtml = `<img src="${escapeHtml(srcInfo.src)}" alt="${escapeHtml(p.title)}" class="w-full max-h-[62vh] object-contain rounded-xl border border-navy/10 bg-ivory-dark mx-auto" />`;
  } else if (srcInfo.type === "website") {
    mediaHtml = `
      <div class="rounded-xl overflow-hidden border border-navy/15 bg-white">
        <div class="h-8 px-3 bg-ivory-dark border-b border-navy/10 flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-2 h-2 rounded-full bg-orange/75 shrink-0"></span>
            <span class="w-2 h-2 rounded-full bg-acid/85 shrink-0"></span>
            <span class="w-2 h-2 rounded-full bg-sage/55 shrink-0"></span>
            <span class="ml-1.5 font-mono text-[10px] text-navy/65 truncate">${escapeHtml(srcInfo.domain)}</span>
          </div>
          <a href="${escapeHtml(srcInfo.href)}" target="_blank" rel="noopener noreferrer" class="font-mono text-[10px] uppercase tracking-wider text-orange hover:text-navy shrink-0 inline-flex items-center gap-1 interactive">
            <span>New Tab</span>
            <i data-lucide="external-link" class="w-3 h-3"></i>
          </a>
        </div>
        <iframe
          src="${escapeHtml(srcInfo.src)}"
          title="Live Website ${escapeHtml(p.title)}"
          class="w-full h-[56vh] border-0 bg-white"
          referrerpolicy="no-referrer-when-downgrade"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          allowfullscreen
        ></iframe>
      </div>
      <p class="font-mono text-[10px] text-navy/65">Kalau website tidak muncul (karena diblokir X-Frame-Options oleh server), klik <strong>Buka Proyek</strong> untuk membukanya langsung.</p>
    `;
  }

  openLightboxHtml(`
    <div class="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-navy/55">
      <span>${escapeHtml(p.category || "Project")} &middot; ${escapeHtml(p.year || "2026")}</span>
    </div>
    <h3 class="font-display font-bold text-2xl tracking-tight text-navy">${escapeHtml(p.title)}</h3>
    ${mediaHtml}
    <p class="text-sm text-sage leading-relaxed">${escapeHtml(p.description || "")}</p>
    <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-navy/10">
      <div class="flex flex-wrap gap-1.5">${tagsPills}</div>
      ${hasUrl ? `
        <a href="${escapeHtml(srcInfo.href)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange hover:bg-orange-hover text-ivory text-xs font-semibold transition-colors interactive">
          <span>Buka Proyek</span>
          <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
        </a>
      ` : ""}
    </div>
  `);
}

function openCertLightbox(idx) {
  const c = PORTFOLIO_CONFIG.certifications[idx];
  if (!c) return;
  openLightboxHtml(`
    <span class="font-mono text-[10px] uppercase tracking-wider text-navy/55">${escapeHtml(c.year)}</span>
    <h3 class="font-display font-semibold tracking-tight text-2xl text-navy">${escapeHtml(c.title)}</h3>
    <img src="${escapeHtml(normalizeImageUrl(c.image))}" alt="${escapeHtml(c.title)}" class="w-full max-h-[62vh] object-contain border border-navy/15 bg-ivory-dark mx-auto" />
    <p class="text-sm text-sage">${escapeHtml(c.issuer)}</p>
  `);
}

function closeLightbox() {
  const modal = document.getElementById("lightbox-modal");
  const body = document.getElementById("lightbox-content-body");
  if (body) body.innerHTML = "";
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  document.body.classList.remove("modal-open");
  lightboxState = { id: null, index: 0, images: [] };
}

/* QUICK EDITOR */
function moveItem(arrayKey, index, delta) {
  const arr = PORTFOLIO_CONFIG[arrayKey];
  if (!Array.isArray(arr)) return;
  const target = index + delta;
  if (target < 0 || target >= arr.length) return;
  [arr[index], arr[target]] = [arr[target], arr[index]];
  if (arrayKey === "experiences") renderEditorExp();
  else if (arrayKey === "projects") renderEditorProjects();
  else if (arrayKey === "gallery") renderEditorGallery();
  else if (arrayKey === "skills") renderEditorSkills();
  else if (arrayKey === "certifications") renderEditorCerts();
  hydrateAll();
}

function openPinModal() {
  document.getElementById("pin-input").value = "";
  document.getElementById("pin-error").classList.add("hidden");
  const m = document.getElementById("pin-modal");
  m.classList.remove("hidden");
  m.classList.add("flex");
  setTimeout(() => document.getElementById("pin-input").focus(), 50);
}
function closePinModal() {
  const m = document.getElementById("pin-modal");
  m.classList.add("hidden");
  m.classList.remove("flex");
}
function openEditor() {
  document.getElementById("ed-hero-url").value = PORTFOLIO_CONFIG.personal.profileImage.startsWith("data:") ? "" : PORTFOLIO_CONFIG.personal.profileImage;
  const edAltEl = document.getElementById("ed-hero-alt-url");
  if (edAltEl) edAltEl.value = (PORTFOLIO_CONFIG.personal.profileImageAlt || "").startsWith("data:") ? "" : (PORTFOLIO_CONFIG.personal.profileImageAlt || "");
  document.getElementById("ed-about-url").value = PORTFOLIO_CONFIG.personal.secondaryImage.startsWith("data:") ? "" : PORTFOLIO_CONFIG.personal.secondaryImage;
  document.getElementById("ed-name").value = PORTFOLIO_CONFIG.personal.fullName;
  document.getElementById("ed-location").value = PORTFOLIO_CONFIG.personal.location;
  document.getElementById("ed-tagline").value = PORTFOLIO_CONFIG.personal.tagline;
  document.getElementById("ed-short-desc").value = PORTFOLIO_CONFIG.personal.shortDescription;
  document.getElementById("ed-about-text").value = PORTFOLIO_CONFIG.personal.aboutNarrative;
  renderEditorExp();
  renderEditorProjects();
  renderEditorGallery();
  renderEditorSkills();
  renderEditorCerts();
  const edDrawer = document.getElementById("editor-drawer");
  edDrawer.classList.remove("translate-x-full");
  edDrawer.setAttribute("aria-hidden", "false");
  if (window.lucide) window.lucide.createIcons();
}
function closeEditor() {
  const edDrawer = document.getElementById("editor-drawer");
  edDrawer.classList.add("translate-x-full");
  edDrawer.setAttribute("aria-hidden", "true");
}

function renderEditorExp() {
  const len = PORTFOLIO_CONFIG.experiences.length;
  const wrap = document.getElementById("ed-exp-list");
  wrap.innerHTML = PORTFOLIO_CONFIG.experiences.map((e, i) => `
    <div class="p-2.5 rounded-xl bg-ivory border border-navy/15 space-y-1.5">
      <div class="flex justify-between items-center font-mono text-[10px]">
        <span>#${i + 1}</span>
        <div class="flex items-center gap-1.5">
          <button type="button" data-arr="experiences" data-i="${i}" data-d="-1" ${i === 0 ? "disabled" : ""} class="ed-move px-1.5 py-0.5 bg-ivory-dark disabled:opacity-30">↑</button>
          <button type="button" data-arr="experiences" data-i="${i}" data-d="1" ${i === len - 1 ? "disabled" : ""} class="ed-move px-1.5 py-0.5 bg-ivory-dark disabled:opacity-30">↓</button>
          <button type="button" data-del="experiences" data-i="${i}" class="ed-del text-orange">Hapus</button>
        </div>
      </div>
      <input type="text" data-i="${i}" data-f="role" value="${escapeHtml(e.role)}" class="ed-exp w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Jabatan" />
      <input type="text" data-i="${i}" data-f="organization" value="${escapeHtml(e.organization)}" class="ed-exp w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Organisasi" />
      <div class="grid grid-cols-2 gap-1.5">
        <input type="text" data-i="${i}" data-f="period" value="${escapeHtml(e.period)}" class="ed-exp w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Periode" />
        <input type="text" data-i="${i}" data-f="type" value="${escapeHtml(e.type)}" class="ed-exp w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Kategori" />
      </div>
      <textarea rows="2" data-i="${i}" data-f="description" class="ed-exp w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Deskripsi">${escapeHtml(e.description)}</textarea>
    </div>
  `).join("");
  bindEditorListButtons(wrap);
}

function renderEditorProjects() {
  if (!Array.isArray(PORTFOLIO_CONFIG.projects)) PORTFOLIO_CONFIG.projects = [];
  const len = PORTFOLIO_CONFIG.projects.length;
  const wrap = document.getElementById("ed-projects-list");
  wrap.innerHTML = PORTFOLIO_CONFIG.projects.map((p, i) => `
    <div class="p-2.5 rounded-xl bg-ivory border border-navy/15 space-y-1.5">
      <div class="flex justify-between items-center font-mono text-[10px]">
        <span>#${i + 1}</span>
        <div class="flex items-center gap-1.5">
          <button type="button" data-arr="projects" data-i="${i}" data-d="-1" ${i === 0 ? "disabled" : ""} class="ed-move px-1.5 py-0.5 bg-ivory-dark disabled:opacity-30">↑</button>
          <button type="button" data-arr="projects" data-i="${i}" data-d="1" ${i === len - 1 ? "disabled" : ""} class="ed-move px-1.5 py-0.5 bg-ivory-dark disabled:opacity-30">↓</button>
          <button type="button" data-del="projects" data-i="${i}" class="ed-del text-orange">Hapus</button>
        </div>
      </div>
      <input type="text" data-i="${i}" data-f="title" value="${escapeHtml(p.title)}" class="ed-proj w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Judul" />
      <div class="grid grid-cols-2 gap-1.5">
        <input type="text" data-i="${i}" data-f="category" value="${escapeHtml(p.category || "")}" class="ed-proj w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Kategori" />
        <input type="text" data-i="${i}" data-f="year" value="${escapeHtml(p.year || "2026")}" class="ed-proj w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Tahun" />
      </div>
      <textarea rows="2" data-i="${i}" data-f="description" class="ed-proj w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Deskripsi singkat">${escapeHtml(p.description || "")}</textarea>
      <input type="text" data-i="${i}" data-f="tags" value="${escapeHtml((p.tags || []).join(", "))}" class="ed-proj w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Tag pisahkan koma" />
      <input type="text" data-i="${i}" data-f="url" value="${escapeHtml(p.url || "")}" class="ed-proj w-full px-2 py-1 rounded-xl border border-navy/15 font-mono text-[10px]" placeholder="Link Website / YouTube / Shorts / .mp4" />
    </div>
  `).join("");
  bindEditorListButtons(wrap);
}

function renderEditorGallery() {
  const len = PORTFOLIO_CONFIG.gallery.length;
  const wrap = document.getElementById("ed-gallery-list");
  wrap.innerHTML = PORTFOLIO_CONFIG.gallery.map((g, i) => `
    <div class="p-2.5 rounded-xl bg-ivory border border-navy/15 space-y-1.5">
      <div class="flex justify-between items-center font-mono text-[10px]">
        <span>#${i + 1}</span>
        <div class="flex items-center gap-1.5">
          <button type="button" data-arr="gallery" data-i="${i}" data-d="-1" ${i === 0 ? "disabled" : ""} class="ed-move px-1.5 py-0.5 bg-ivory-dark disabled:opacity-30">↑</button>
          <button type="button" data-arr="gallery" data-i="${i}" data-d="1" ${i === len - 1 ? "disabled" : ""} class="ed-move px-1.5 py-0.5 bg-ivory-dark disabled:opacity-30">↓</button>
          <button type="button" data-del="gallery" data-i="${i}" class="ed-del text-orange">Hapus</button>
        </div>
      </div>
      <input type="text" data-i="${i}" data-f="title" value="${escapeHtml(g.title)}" class="ed-g w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Judul" />
      <div class="grid grid-cols-3 gap-1.5">
        <select data-i="${i}" data-f="category" class="ed-g w-full px-1.5 py-1 rounded-xl border border-navy/15 bg-ivory">
          <option value="Experience" ${(g.category || "Experience") === "Experience" ? "selected" : ""}>Pengalaman</option>
          <option value="Volunteer" ${g.category === "Volunteer" ? "selected" : ""}>Relawan</option>
          <option value="Event" ${g.category === "Event" ? "selected" : ""}>Acara</option>
        </select>
        <input type="text" data-i="${i}" data-f="location" value="${escapeHtml(g.location || "")}" class="ed-g w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Lokasi" />
        <input type="text" data-i="${i}" data-f="year" value="${escapeHtml(g.year || "2026")}" class="ed-g w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Tahun" />
      </div>
      <textarea rows="2" data-i="${i}" data-f="images" class="ed-g w-full px-2 py-1 rounded-xl border border-navy/15 font-mono text-[10px]" placeholder="1 link per baris (foto / .mp4 / .webm / YouTube / Shorts)">${(g.images || []).filter(u => !String(u).startsWith("data:")).join("\n")}</textarea>
      <p class="font-mono text-[9px] text-navy/65">Bisa campur link foto, video .mp4/.webm (mis. videos/klip.mp4), atau YouTube/Shorts.</p>
      <textarea rows="2" data-i="${i}" data-f="caption" class="ed-g w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Caption">${escapeHtml(g.caption || "")}</textarea>
    </div>
  `).join("");
  bindEditorListButtons(wrap);
}

function renderEditorSkills() {
  const len = PORTFOLIO_CONFIG.skills.length;
  const wrap = document.getElementById("ed-skills-list");
  wrap.innerHTML = PORTFOLIO_CONFIG.skills.map((s, i) => `
    <div class="p-2.5 rounded-xl bg-ivory border border-navy/15 space-y-1.5">
      <div class="flex justify-between items-center font-mono text-[10px]">
        <span>#${i + 1}</span>
        <div class="flex items-center gap-1.5">
          <button type="button" data-arr="skills" data-i="${i}" data-d="-1" ${i === 0 ? "disabled" : ""} class="ed-move px-1.5 py-0.5 bg-ivory-dark disabled:opacity-30">↑</button>
          <button type="button" data-arr="skills" data-i="${i}" data-d="1" ${i === len - 1 ? "disabled" : ""} class="ed-move px-1.5 py-0.5 bg-ivory-dark disabled:opacity-30">↓</button>
        </div>
      </div>
      <input type="text" data-i="${i}" data-f="category" value="${escapeHtml(s.category)}" class="ed-sk w-full px-2 py-1 rounded-xl border border-navy/15 font-medium" placeholder="Kategori" />
      <input type="text" data-i="${i}" data-f="items" value="${escapeHtml((s.items || []).join(", "))}" class="ed-sk w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Pisahkan dengan koma" />
    </div>
  `).join("");
  bindEditorListButtons(wrap);
}

function renderEditorCerts() {
  const len = PORTFOLIO_CONFIG.certifications.length;
  const wrap = document.getElementById("ed-certs-list");
  wrap.innerHTML = PORTFOLIO_CONFIG.certifications.map((c, i) => `
    <div class="p-2.5 rounded-xl bg-ivory border border-navy/15 space-y-1.5">
      <div class="flex justify-between items-center font-mono text-[10px]">
        <span>#${i + 1}</span>
        <div class="flex items-center gap-1.5">
          <button type="button" data-arr="certifications" data-i="${i}" data-d="-1" ${i === 0 ? "disabled" : ""} class="ed-move px-1.5 py-0.5 bg-ivory-dark disabled:opacity-30">↑</button>
          <button type="button" data-arr="certifications" data-i="${i}" data-d="1" ${i === len - 1 ? "disabled" : ""} class="ed-move px-1.5 py-0.5 bg-ivory-dark disabled:opacity-30">↓</button>
          <button type="button" data-del="certifications" data-i="${i}" class="ed-del text-orange">Hapus</button>
        </div>
      </div>
      <input type="text" data-i="${i}" data-f="title" value="${escapeHtml(c.title)}" class="ed-cert w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Judul Sertifikat" />
      <div class="grid grid-cols-2 gap-1.5">
        <input type="text" data-i="${i}" data-f="issuer" value="${escapeHtml(c.issuer)}" class="ed-cert w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Penerbit" />
        <input type="text" data-i="${i}" data-f="year" value="${escapeHtml(c.year)}" class="ed-cert w-full px-2 py-1 rounded-xl border border-navy/15" placeholder="Tahun" />
      </div>
      <input type="text" data-i="${i}" data-f="image" value="${String(c.image || "").startsWith("data:") ? "" : escapeHtml(c.image || "")}" class="ed-cert w-full px-2 py-1 rounded-xl border border-navy/15 font-mono text-[10px]" placeholder="Link Foto Sertifikat (URL / Drive)" />
    </div>
  `).join("");
  bindEditorListButtons(wrap);
}

function bindEditorListButtons(container) {
  container.querySelectorAll(".ed-move").forEach(btn => {
    btn.addEventListener("click", () => {
      moveItem(btn.getAttribute("data-arr"), Number(btn.getAttribute("data-i")), Number(btn.getAttribute("data-d")));
    });
  });
  container.querySelectorAll(".ed-del").forEach(btn => {
    btn.addEventListener("click", () => {
      const arrKey = btn.getAttribute("data-del");
      const idx = Number(btn.getAttribute("data-i"));
      const removed = PORTFOLIO_CONFIG[arrKey].splice(idx, 1);
      if (arrKey === "gallery" && removed[0]?.id && window.__deletedGalleryIds) {
        window.__deletedGalleryIds.add(removed[0].id);
      }
      if (arrKey === "experiences") renderEditorExp();
      else if (arrKey === "projects") renderEditorProjects();
      else if (arrKey === "gallery") renderEditorGallery();
      else if (arrKey === "certifications") renderEditorCerts();
      hydrateAll();
    });
  });
}

async function applyEditor() {
  const heroVal = document.getElementById("ed-hero-url").value.trim();
  const heroAltVal = (document.getElementById("ed-hero-alt-url")?.value || "").trim();
  const aboutVal = document.getElementById("ed-about-url").value.trim();
  if (heroVal) PORTFOLIO_CONFIG.personal.profileImage = heroVal;
  PORTFOLIO_CONFIG.personal.profileImageAlt = heroAltVal;
  if (aboutVal) PORTFOLIO_CONFIG.personal.secondaryImage = aboutVal;
  PORTFOLIO_CONFIG.personal.fullName = document.getElementById("ed-name").value.trim() || PORTFOLIO_CONFIG.personal.fullName;
  PORTFOLIO_CONFIG.personal.location = document.getElementById("ed-location").value.trim() || PORTFOLIO_CONFIG.personal.location;
  PORTFOLIO_CONFIG.personal.tagline = document.getElementById("ed-tagline").value.trim() || PORTFOLIO_CONFIG.personal.tagline;
  PORTFOLIO_CONFIG.personal.shortDescription = document.getElementById("ed-short-desc").value.trim() || PORTFOLIO_CONFIG.personal.shortDescription;
  PORTFOLIO_CONFIG.personal.aboutNarrative = document.getElementById("ed-about-text").value.trim() || PORTFOLIO_CONFIG.personal.aboutNarrative;

  document.querySelectorAll(".ed-exp").forEach(el => {
    const i = Number(el.getAttribute("data-i"));
    const f = el.getAttribute("data-f");
    if (PORTFOLIO_CONFIG.experiences[i]) PORTFOLIO_CONFIG.experiences[i][f] = el.value.trim();
  });
  document.querySelectorAll(".ed-proj").forEach(el => {
    const i = Number(el.getAttribute("data-i"));
    const f = el.getAttribute("data-f");
    if (!PORTFOLIO_CONFIG.projects[i]) return;
    if (f === "tags") {
      PORTFOLIO_CONFIG.projects[i].tags = el.value.split(",").map(t => t.trim()).filter(Boolean);
    } else {
      PORTFOLIO_CONFIG.projects[i][f] = el.value.trim();
    }
  });
  document.querySelectorAll(".ed-g").forEach(el => {
    const i = Number(el.getAttribute("data-i"));
    const f = el.getAttribute("data-f");
    if (!PORTFOLIO_CONFIG.gallery[i]) return;
    if (f === "images") {
      const urls = el.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      if (urls.length) PORTFOLIO_CONFIG.gallery[i].images = urls;
    } else {
      PORTFOLIO_CONFIG.gallery[i][f] = el.value.trim();
    }
  });
  document.querySelectorAll(".ed-sk").forEach(el => {
    const i = Number(el.getAttribute("data-i"));
    const f = el.getAttribute("data-f");
    if (!PORTFOLIO_CONFIG.skills[i]) return;
    if (f === "items") {
      PORTFOLIO_CONFIG.skills[i].items = el.value.split(",").map(s => s.trim()).filter(Boolean);
    } else {
      PORTFOLIO_CONFIG.skills[i][f] = el.value.trim();
    }
  });
  document.querySelectorAll(".ed-cert").forEach(el => {
    const i = Number(el.getAttribute("data-i"));
    const f = el.getAttribute("data-f");
    if (!PORTFOLIO_CONFIG.certifications[i]) return;
    const val = el.value.trim();
    if (f === "image" && !val) return;
    PORTFOLIO_CONFIG.certifications[i][f] = val;
  });

  hydrateAll();
  try { localStorage.setItem("ryaas_portfolio_backup", JSON.stringify(PORTFOLIO_CONFIG)); } catch (_) {}

  if (typeof window.savePortfolioToCloud === "function") {
    try {
      await window.savePortfolioToCloud(PORTFOLIO_CONFIG);
      showToast("Tersimpan & tersinkron ke Firestore.");
    } catch (err) {
      console.error("Sync error:", err);
      showToast(`Tersimpan lokal (Cloud sync: ${err?.code || err?.message || "login dulu"})`);
    }
  } else {
    showToast("Perubahan diterapkan.");
  }
}

function downloadHtml() {
  const payload = JSON.stringify(PORTFOLIO_CONFIG, null, 2);
  const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "portfolio-config.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  showToast("Backup portfolio-config.json diunduh.");
}

window.PORTFOLIO_CONFIG = PORTFOLIO_CONFIG;
window.hydrateAll = hydrateAll;
window.scheduleHydrate = scheduleHydrate;

/* INISIALISASI */
window.addEventListener("DOMContentLoaded", () => {
  hydrateAll();

  try {
    const cached = localStorage.getItem("ryaas_portfolio_backup");
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed.personal) Object.assign(PORTFOLIO_CONFIG.personal, parsed.personal);
      if (Array.isArray(parsed.experiences)) PORTFOLIO_CONFIG.experiences = parsed.experiences;
      if (Array.isArray(parsed.projects)) PORTFOLIO_CONFIG.projects = parsed.projects;
      if (Array.isArray(parsed.gallery)) PORTFOLIO_CONFIG.gallery = parsed.gallery;
      if (Array.isArray(parsed.skills)) PORTFOLIO_CONFIG.skills = parsed.skills;
      if (Array.isArray(parsed.certifications)) PORTFOLIO_CONFIG.certifications = parsed.certifications;
      hydrateAll();
    }
  } catch (_) {}

  const emailCopy = () => copyToClipboard(PORTFOLIO_CONFIG.social.email.address, "Email disalin.");
  document.getElementById("hero-copy-email-btn")?.addEventListener("click", emailCopy);
  document.getElementById("contact-copy-btn")?.addEventListener("click", emailCopy);

  document.getElementById("close-lightbox-btn")?.addEventListener("click", closeLightbox);
  document.getElementById("lightbox-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "lightbox-modal") closeLightbox();
  });

  document.querySelectorAll(".filter-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      activeGalleryFilter = btn.getAttribute("data-filter") || "All";
      document.querySelectorAll(".filter-tab").forEach(b => b.classList.toggle("active", b === btn));
      renderGalleryCards();
    });
  });

  // Navbar & indikator aktif
  const navbar = document.getElementById("navbar");
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-link");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 36) {
      navbar.classList.add("bg-ivory/[0.92]", "backdrop-blur-sm", "border-navy/10", "py-3.5");
      navbar.classList.remove("border-transparent", "py-5");
    } else {
      navbar.classList.remove("bg-ivory/[0.92]", "backdrop-blur-sm", "border-navy/10", "py-3.5");
      navbar.classList.add("border-transparent", "py-5");
    }
    let current = "";
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 160) current = sec.getAttribute("id");
    });
    navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${current}`));
  });

  // Menu Mobile (aksesibel)
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  const bar1 = document.getElementById("bar1");
  const bar2 = document.getElementById("bar2");
  let menuOpen = false;
  function toggleMobileMenu() {
    menuOpen = !menuOpen;
    mobileMenuBtn.setAttribute("aria-expanded", String(menuOpen));
    mobileMenu.setAttribute("aria-hidden", String(!menuOpen));
    mobileMenu.classList.toggle("opacity-0", !menuOpen);
    mobileMenu.classList.toggle("invisible", !menuOpen);
    mobileMenu.classList.toggle("pointer-events-none", !menuOpen);
    bar1.style.transform = menuOpen ? "translateY(3.75px) rotate(45deg)" : "";
    bar2.style.transform = menuOpen ? "translateY(-3.75px) rotate(-45deg)" : "";
  }
  mobileMenuBtn?.addEventListener("click", toggleMobileMenu);
  document.querySelectorAll(".mobile-nav-link").forEach(link => {
    link.addEventListener("click", () => { if (menuOpen) toggleMobileMenu(); });
  });

  // Buku Tamu
  document.getElementById("comment-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("comment-name");
    const msgInput = document.getElementById("comment-message");
    const btn = document.getElementById("comment-submit-btn");
    const name = nameInput.value.trim();
    const msg = msgInput.value.trim();
    if (!name || !msg) return;

    btn.disabled = true;
    try {
      if (typeof window.submitVisitorComment === "function") {
        await window.submitVisitorComment(name, msg);
        nameInput.value = "";
        msgInput.value = "";
        showToast("Terima kasih, pesan berhasil dikirim.");
      } else {
        throw new Error("offline");
      }
    } catch (_) {
      localComments.unshift({ name, message: msg, createdAt: Date.now() });
      renderComments(localComments);
      nameInput.value = "";
      msgInput.value = "";
      showToast("Pesan ditampilkan sementara di sesi ini.");
    } finally {
      btn.disabled = false;
    }
  });

  // Quick Editor bindings
  document.getElementById("close-pin-btn")?.addEventListener("click", closePinModal);
  document.getElementById("close-editor-btn")?.addEventListener("click", closeEditor);
  document.getElementById("ed-google-login-btn")?.addEventListener("click", () => window.loginOwnerGoogle && window.loginOwnerGoogle());
  document.getElementById("ed-email-login-btn")?.addEventListener("click", () => window.loginOwnerEmail && window.loginOwnerEmail());
  document.getElementById("ed-apply-btn")?.addEventListener("click", applyEditor);
  document.getElementById("ed-download-btn")?.addEventListener("click", downloadHtml);
  document.getElementById("ed-add-exp-btn")?.addEventListener("click", () => {
    PORTFOLIO_CONFIG.experiences.unshift({ period: "2026 – NOW", role: "Peran Baru", organization: "Nama Organisasi", type: "Organisasi", description: "Deskripsi singkat peran dan capaian." });
    renderEditorExp();
  });
  document.getElementById("ed-add-project-btn")?.addEventListener("click", () => {
    if (!Array.isArray(PORTFOLIO_CONFIG.projects)) PORTFOLIO_CONFIG.projects = [];
    PORTFOLIO_CONFIG.projects.unshift({
      id: `proj-${Date.now()}`,
      title: "Proyek Baru",
      category: "Web Tool",
      year: "2026",
      description: "Deskripsi singkat proyek.",
      tags: ["HTML", "JS"],
      image: "",
      url: ""
    });
    renderEditorProjects();
  });
  document.getElementById("ed-add-gallery-btn")?.addEventListener("click", () => {
    PORTFOLIO_CONFIG.gallery.unshift({
      id: `gal-${Date.now()}`,
      title: "Dokumentasi Baru",
      category: "Experience",
      year: "2026",
      location: "Surakarta",
      images: [FALLBACK_GALLERY],
      caption: "Keterangan singkat kegiatan.",
    });
    renderEditorGallery();
  });
  document.getElementById("ed-add-cert-btn")?.addEventListener("click", () => {
    PORTFOLIO_CONFIG.certifications.unshift({
      year: "2026",
      title: "Sertifikat Baru",
      issuer: "Penyelenggara",
      image: makeEditorialSvg("Sertifikat\nBaru", "#EAE4D8", "#132A23")
    });
    renderEditorCerts();
  });

  document.getElementById("pin-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (document.getElementById("pin-input").value === EDITOR_PIN) {
      closePinModal();
      openEditor();
    } else {
      document.getElementById("pin-error").classList.remove("hidden");
    }
  });

  let taps = 0, tapTimer = null;
  document.getElementById("secret-studio-trigger")?.addEventListener("click", () => {
    taps++;
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => taps = 0, 1500);
    if (taps >= 5) { taps = 0; openPinModal(); }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "e") {
      e.preventDefault();
      openPinModal();
    } else if (e.key === "Escape") {
      closeLightbox();
      closePinModal();
      closeEditor();
    } else if (e.key === "ArrowLeft" && lightboxState.id) {
      stepLightbox(-1);
    } else if (e.key === "ArrowRight" && lightboxState.id) {
      stepLightbox(1);
    }
  });

  // Custom Cursor Minimal (Desktop Only)
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  if (!isTouchDevice && !prefersReducedMotion) {
    const dot = document.getElementById("cursorDot");
    const ring = document.getElementById("cursorRing");
    document.body.classList.add("custom-cursor-active");
    let mx = 0, my = 0, rx = 0, ry = 0;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;
    });
    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest("a, button, .interactive")) ring.classList.add("is-hovering");
      const isField = Boolean(e.target.closest("input, textarea, select"));
      dot.style.opacity = isField ? "0" : "1";
      ring.style.opacity = isField ? "0" : "1";
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest("a, button, .interactive")) ring.classList.remove("is-hovering");
    });
  }


  // Hero Portrait Cursor Spotlight Reveal (Hover di desktop, Tap di HP)
  const heroStage = document.getElementById("hero-photo-stage");
  const heroPeekHint = document.getElementById("hero-peek-hint");
  if (heroStage) {
    const setSpot = (clientX, clientY) => {
      const rect = heroStage.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
      heroStage.style.setProperty("--mx", `${x}px`);
      heroStage.style.setProperty("--my", `${y}px`);
    };
    heroStage.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") {
        setSpot(e.clientX, e.clientY);
        heroStage.classList.add("is-peeking");
        if (heroPeekHint) heroPeekHint.style.opacity = "0";
      }
    });
    heroStage.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") {
        setSpot(e.clientX, e.clientY);
      }
    });
    heroStage.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") {
        heroStage.classList.remove("is-peeking");
        if (heroPeekHint && !heroStage.classList.contains("is-toggled")) {
          heroPeekHint.style.opacity = "1";
        }
      }
    });
    heroStage.addEventListener("click", (e) => {
      if (window.matchMedia("(hover: none) and (pointer: coarse)").matches || e.detail > 0) {
        setSpot(e.clientX, e.clientY);
        const active = heroStage.classList.toggle("is-toggled");
        heroStage.setAttribute("aria-pressed", String(active));
        if (heroPeekHint) heroPeekHint.style.opacity = active ? "0" : "1";
      }
    });
    heroStage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const active = heroStage.classList.toggle("is-toggled");
        heroStage.setAttribute("aria-pressed", String(active));
        if (heroPeekHint) heroPeekHint.style.opacity = active ? "0" : "1";
      }
    });
  }


  // Real-time Surakarta clock (WIB / Asia/Jakarta)
  const clockEl = document.getElementById("hero-live-clock");
  if (clockEl) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const updateClock = () => {
      clockEl.textContent = `${fmt.format(new Date())} WIB`;
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  // Preloader + Lenis + GSAP Animations
  const preloader = document.getElementById("intro-preloader");
  const transitionOverlay = document.getElementById("page-transition");
  if (prefersReducedMotion || typeof gsap === "undefined") {
    // Fallback aman: langsung tampilkan halaman penuh tanpa layar preloader macet
    if (preloader) preloader.style.display = "none";
    if (transitionOverlay) transitionOverlay.style.display = "none";
    document.querySelectorAll(".hero-reveal, .hero-image-wrap, .reveal-up, .reveal-left, .reveal-right, .reveal-scale, .stagger-item").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
    if (prefersReducedMotion) {
      console.info("[Portofolio] Animasi kompleks & custom cursor dinonaktifkan otomatis karena pengaturan sistem 'prefers-reduced-motion: reduce' aktif.");
    }
    if (typeof gsap === "undefined") {
      console.info("[Portofolio] CDN GSAP tidak termuat (offline / jaringan / ad-blocker). Halaman berjalan dalam mode statis dengan navigasi scroll bawaan browser.");
    }
    // Pastikan navigasi anchor tetap mulus & menutup menu mobile tanpa GSAP/Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#" || href.length < 2) return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      });
    });
    return;
  }

  if (typeof ScrollTrigger !== "undefined") gsap.registerPlugin(ScrollTrigger);

  // Lenis smooth scroll (fallback ke scroll bawaan browser jika CDN Lenis gagal)
  if (typeof Lenis === "undefined") {
    console.info("[Portofolio] CDN Lenis tidak termuat; menggunakan scroll bawaan browser.");
  } else {
    window.lenisInstance = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    window.lenisInstance.on("scroll", () => { if (typeof ScrollTrigger !== "undefined") ScrollTrigger.update(); });
    gsap.ticker.add((time) => window.lenisInstance.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Preloader animation (1x per sesi, cepat & halus)
  let preloaderSeen = false;
  try { preloaderSeen = sessionStorage.getItem("ryaas_preloader_seen") === "1"; } catch (_) {}
  if (preloaderSeen) {
    if (preloader) preloader.style.display = "none";
    gsap.from(".hero-reveal", { y: 16, opacity: 0, duration: 0.5, stagger: 0.05, ease: "power2.out", clearProps: "transform" });
    gsap.from(".hero-image-wrap", { scale: 0.98, opacity: 0, duration: 0.55, ease: "power2.out", clearProps: "transform" });
  } else {
    try { sessionStorage.setItem("ryaas_preloader_seen", "1"); } catch (_) {}
    const progBar = document.getElementById("intro-progress");
    const progText = document.getElementById("intro-percent");
    const counter = { val: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        if (preloader) preloader.style.display = "none";
        if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
      }
    });
    tl.to(".intro-title", { y: 0, duration: 0.38, ease: "power3.out" })
      .to(".intro-item", { opacity: 1, y: 0, duration: 0.24, ease: "power2.out" }, "-=0.18")
      .to(counter, {
        val: 100,
        duration: 0.52,
        ease: "power2.inOut",
        onUpdate: () => {
          const p = Math.round(counter.val);
          if (progBar) progBar.style.width = `${p}%`;
          if (progText) progText.textContent = `${p}%`;
        }
      }, "-=0.1")
      .to("#intro-content", { opacity: 0, scale: 0.94, duration: 0.22, ease: "power2.in" })
      .to("#intro-shutter-seam", { scaleX: 1, duration: 0.24, ease: "power3.inOut" }, "-=0.1")
      .to("#intro-shutter-top", { yPercent: -100, duration: 0.55, ease: "power4.inOut" }, "split")
      .to("#intro-shutter-bottom", { yPercent: 100, duration: 0.55, ease: "power4.inOut" }, "split")
      .to("#intro-shutter-seam", { opacity: 0, duration: 0.18, ease: "power1.out" }, "split+=0.15")
      .from(".hero-reveal", { y: 22, opacity: 0, duration: 0.55, stagger: 0.06, ease: "power3.out", clearProps: "transform" }, "split+=0.18")
      .from(".hero-image-wrap", { scale: 0.93, y: 18, opacity: 0, duration: 0.65, ease: "power3.out", clearProps: "transform" }, "split+=0.12");
  }

  // Hero image parallax
  gsap.to(".hero-parallax", {
    yPercent: 6,
    ease: "none",
    scrollTrigger: { trigger: "#home", start: "top top", end: "bottom top", scrub: true }
  });

  // Directional reveals (halus & dewasa)
  gsap.utils.toArray(".reveal-up").forEach(el => {
    gsap.from(el, { y: 18, opacity: 0, duration: 0.55, ease: "power2.out", clearProps: "transform", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
  gsap.utils.toArray(".reveal-left").forEach(el => {
    gsap.from(el, { x: -16, opacity: 0, duration: 0.55, ease: "power2.out", clearProps: "transform", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
  gsap.utils.toArray(".reveal-right").forEach(el => {
    gsap.from(el, { x: 16, opacity: 0, duration: 0.55, ease: "power2.out", clearProps: "transform", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
  gsap.utils.toArray(".reveal-scale").forEach(el => {
    gsap.from(el, { scale: 0.98, opacity: 0, duration: 0.55, ease: "power2.out", clearProps: "transform", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
  gsap.utils.toArray(".stagger-group").forEach(group => {
    gsap.from(group.querySelectorAll(".stagger-item"), {
      y: 14, opacity: 0, duration: 0.48, stagger: 0.06, ease: "power2.out", clearProps: "transform",
      scrollTrigger: { trigger: group, start: "top 86%", once: true }
    });
  });

  // Section transition curtain on nav click (sinkron dengan Lenis)
  const overlay = document.getElementById("page-transition");
  const labelEl = document.getElementById("transition-label");
  const sectionNames = {
    "#home": "Beranda",
    "#about": "01 — Tentang",
    "#experience": "02 — Pengalaman",
    "#projects": "03 — Karya",
    "#moments": "04 — Dokumentasi",
    "#skills": "05 — Kemampuan",
    "#certificates": "06 — Sertifikat",
    "#guestbook": "07 — Buku Tamu",
    "#contact": "08 — Kontak",
  };
  let isTransitioning = false;
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || !sectionNames[href]) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      if (isTransitioning) return;
      isTransitioning = true;
      labelEl.textContent = sectionNames[href];
      gsap.timeline({
        onComplete: () => { gsap.set(overlay, { yPercent: 100 }); isTransitioning = false; }
      })
      .set(overlay, { yPercent: 100 })
      .to(overlay, { yPercent: 0, duration: 0.34, ease: "power4.inOut" })
      .add(() => {
        if (window.lenisInstance && typeof window.lenisInstance.scrollTo === "function") {
          window.lenisInstance.scrollTo(target, { offset: -70, immediate: true });
        } else {
          target.scrollIntoView({ behavior: "instant", block: "start" });
        }
      })
      .to(overlay, { yPercent: -100, duration: 0.4, delay: 0.05, ease: "power4.inOut" });
    });
  });
});
