// Firebase Auth & Firestore Sync (Guestbook, Galeri, Konfigurasi)
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  collection,
  setDoc,
  addDoc,
  deleteDoc,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

/*
 * CATATAN KEAMANAN — FIRESTORE SECURITY RULES (WAJIB DI KONSOL FIREBASE)
 * EDITOR_PIN di sisi klien HANYA menyembunyikan UI Quick Editor, BUKAN proteksi data.
 * Terapkan aturan berikut pada Firestore Rules:
 *   - artifacts/{appId}/public/data/portfolio_state/{docId} & portfolio_gallery/{id}:
 *       allow read: if true;
 *       allow write, delete: if request.auth != null && request.auth.token.email == "rasyidalfr@gmail.com";
 *   - artifacts/{appId}/public/data/portfolio_comments/{id}:
 *       allow read: if true;
 *       allow create: if request.resource.data.name is string
 *         && request.resource.data.name.size() > 0 && request.resource.data.name.size() <= 60
 *         && request.resource.data.message is string
 *         && request.resource.data.message.size() > 0 && request.resource.data.message.size() <= 400;
 *       allow update, delete: if request.auth != null && request.auth.token.email == "rasyidalfr@gmail.com";
 * Aktifkan juga App Check / rate-limit anti-spam untuk komentar publik.
 */

const OWNER_EMAIL = "rasyidalfr@gmail.com";
const firebaseConfig = {
  apiKey: "AIzaSyAaIEf-iQhkOd4YfvXpwEz_WnyJCVYJPDM",
  authDomain: "portofolio-1e8ad.firebaseapp.com",
  projectId: "portofolio-1e8ad",
  storageBucket: "portofolio-1e8ad.firebasestorage.app",
  messagingSenderId: "1002737607294",
  appId: "1:1002737607294:web:2e519a4ea71e1cab87ae2f"
};

try {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const appId = typeof __app_id !== "undefined" ? __app_id : "ryaas-portfolio-v1";

  const getStateDocRef = (docName) =>
    doc(db, "artifacts", appId, "public", "data", "portfolio_state", docName);
  const getGalleryColRef = () =>
    collection(db, "artifacts", appId, "public", "data", "portfolio_gallery");
  const getCommentsColRef = () =>
    collection(db, "artifacts", appId, "public", "data", "portfolio_comments");

  const isAuthorizedOwner = (user) =>
    Boolean(user && user.email && user.email.toLowerCase() === OWNER_EMAIL.toLowerCase());

  let hasCloudGallery = false;
  const cloudGalleryDocIds = new Set();

  const updateAuthLabel = (user) => {
    const el = document.getElementById("ed-auth-status");
    const btn = document.getElementById("ed-google-login-btn");
    const emailBox = document.getElementById("ed-email-login-box");
    if (isAuthorizedOwner(user)) {
      if (el) el.textContent = `Sync aktif: ${user.email}`;
      if (btn) btn.classList.add("hidden");
      if (emailBox) emailBox.classList.add("hidden");
    } else {
      if (el) el.textContent = "Login Google atau Email agar bisa Sync";
      if (btn) btn.classList.remove("hidden");
      if (emailBox) emailBox.classList.remove("hidden");
    }
  };

  onAuthStateChanged(auth, async (user) => {
    if (user && !isAuthorizedOwner(user)) {
      await signOut(auth);
      updateAuthLabel(null);
      return;
    }
    updateAuthLabel(user);
  });

  window.loginOwnerGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ login_hint: OWNER_EMAIL });
      const cred = await signInWithPopup(auth, provider);
      if (!isAuthorizedOwner(cred.user)) {
        await signOut(auth);
        if (typeof window.showToast === "function") window.showToast(`Akun bukan pemilik (${OWNER_EMAIL})`);
        return false;
      }
      updateAuthLabel(cred.user);
      if (typeof window.showToast === "function") window.showToast(`Masuk sebagai ${cred.user.email}`);
      return true;
    } catch (err) {
      console.error("Google login error:", err);
      if (typeof window.showToast === "function") window.showToast(`Gagal Google (${err.code || err.message}) - pakai Email di bawah`);
      return false;
    }
  };

  window.loginOwnerEmail = async () => {
    const email = document.getElementById("ed-auth-email")?.value.trim() || OWNER_EMAIL;
    const pass = document.getElementById("ed-auth-pass")?.value || "";
    if (!pass) {
      if (typeof window.showToast === "function") window.showToast("Masukkan password Firebase dulu.");
      return false;
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      if (!isAuthorizedOwner(cred.user)) {
        await signOut(auth);
        if (typeof window.showToast === "function") window.showToast(`Akun bukan pemilik (${OWNER_EMAIL})`);
        return false;
      }
      updateAuthLabel(cred.user);
      if (typeof window.showToast === "function") window.showToast(`Masuk sebagai ${cred.user.email}`);
      return true;
    } catch (err) {
      console.error("Email login error:", err);
      if (typeof window.showToast === "function") window.showToast(`Gagal login (${err.code || err.message})`);
      return false;
    }
  };

  window.savePortfolioToCloud = async (cfg) => {
    const { profileImage, secondaryImage, ...textOnlyPersonal } = cfg.personal;
    hasCloudGallery = true;

    const currentGalleryIds = new Set((cfg.gallery || []).map((item) => item.id));
    const idsToDelete = new Set([
      ...Array.from(cloudGalleryDocIds).filter((id) => !currentGalleryIds.has(id)),
      ...Array.from(window.__deletedGalleryIds || []),
    ]);
    currentGalleryIds.forEach((id) => idsToDelete.delete(id));

    await Promise.all([
      setDoc(
        getStateDocRef("text_config"),
        {
          personal: textOnlyPersonal,
          experiences: cfg.experiences,
          projects: cfg.projects || [],
          skills: cfg.skills,
          certifications: cfg.certifications,
          galleryInitialized: true,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      ),
      setDoc(
        getStateDocRef("hero_photo"),
        { image: profileImage, updatedAt: new Date().toISOString() },
        { merge: true }
      ),
      setDoc(
        getStateDocRef("about_photo"),
        { image: secondaryImage, updatedAt: new Date().toISOString() },
        { merge: true }
      ),
      ...(cfg.gallery || []).map((item, idx) =>
        setDoc(
          doc(getGalleryColRef(), item.id),
          { ...item, order: idx, updatedAt: new Date().toISOString() },
          { merge: true }
        )
      ),
      ...Array.from(idsToDelete).map((id) => deleteDoc(doc(getGalleryColRef(), id))),
    ]);

    cloudGalleryDocIds.clear();
    currentGalleryIds.forEach((id) => cloudGalleryDocIds.add(id));
    if (window.__deletedGalleryIds) window.__deletedGalleryIds.clear();
  };

  onSnapshot(getStateDocRef("text_config"), (snap) => {
    if (!snap.exists()) return;
    const data = snap.data();
    if (data.personal) Object.assign(window.PORTFOLIO_CONFIG.personal, data.personal);
    if (Array.isArray(data.experiences)) window.PORTFOLIO_CONFIG.experiences = data.experiences;
    if (Array.isArray(data.projects)) window.PORTFOLIO_CONFIG.projects = data.projects;
    if (Array.isArray(data.skills)) window.PORTFOLIO_CONFIG.skills = data.skills;
    if (Array.isArray(data.certifications)) window.PORTFOLIO_CONFIG.certifications = data.certifications;
    if (typeof data.galleryInitialized === "boolean") hasCloudGallery = data.galleryInitialized;
    if (typeof window.scheduleHydrate === "function") window.scheduleHydrate();
  }, (err) => console.warn("Config listener:", err));

  onSnapshot(getStateDocRef("hero_photo"), (snap) => {
    if (!snap.exists() || !snap.data().image) return;
    window.PORTFOLIO_CONFIG.personal.profileImage = snap.data().image;
    if (typeof window.scheduleHydrate === "function") window.scheduleHydrate();
  }, (err) => console.warn("Hero photo listener:", err));

  onSnapshot(getStateDocRef("about_photo"), (snap) => {
    if (!snap.exists() || !snap.data().image) return;
    window.PORTFOLIO_CONFIG.personal.secondaryImage = snap.data().image;
    if (typeof window.scheduleHydrate === "function") window.scheduleHydrate();
  }, (err) => console.warn("About photo listener:", err));

  onSnapshot(getGalleryColRef(), (snap) => {
    cloudGalleryDocIds.clear();
    snap.docs.forEach((d) => cloudGalleryDocIds.add(d.id));
    if (!snap.empty || hasCloudGallery) {
      window.PORTFOLIO_CONFIG.gallery = snap.docs
        .map((d) => ({ ...d.data(), id: d.data().id || d.id }))
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      if (typeof window.scheduleHydrate === "function") window.scheduleHydrate();
    }
  }, (err) => console.warn("Gallery listener:", err));

  window.submitVisitorComment = async (name, message) => {
    await addDoc(getCommentsColRef(), {
      name: String(name || "").trim().slice(0, 60),
      message: String(message || "").trim().slice(0, 400),
      createdAt: Date.now(),
    });
  };

  onSnapshot(
    getCommentsColRef(),
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      if (typeof window.renderComments === "function") window.renderComments(list);
      const hint = document.getElementById("comment-sync-hint");
      if (hint) hint.textContent = "Terhubung secara real-time dengan Firestore.";
    },
    (err) => {
      console.warn("Comments listener:", err);
      const hint = document.getElementById("comment-sync-hint");
      if (hint) hint.textContent = "Catatan disimpan sementara di browser saat database tidak terjangkau.";
    }
  );
} catch (err) {
  console.warn("Firebase init skipped/offline:", err);
  const hint = document.getElementById("comment-sync-hint");
  if (hint) hint.textContent = "Mode pratinjau lokal — catatan tersimpan sementara di sesi ini.";
}
