// ======================================================================
// 🔐 AUTH.JS — Manejo unificado de autenticación para Simón Portal
// Versión 2025.10 — Compatible con Realtime DB, Firestore y Firebase Auth
// Incluye soporte completo para ESTUDIANTES, DOCENTES y roles administrativos
// ======================================================================

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import { ref as rdbRef, get as rdbGet } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";
import { doc as fsDoc, getDoc as fsGetDoc, setDoc as fsSetDoc } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import { auth, dbRealtime, dbFirestore } from "../core/firebase-config.js";

// ===========================================================
// 🔹 MAPA DE REDIRECCIONES POR ROL
// ===========================================================
let REDIRECT_MAP = {
  docente: "simonportal_docentes.html",
  direccion: "simonportal_direccion.html",
  director: "simonportal_direccion.html",
  administrativo: "simonportal_ad_administrativo.html",
  administrador: "simonportal_ad_administrativo.html",
  secretaria: "simonportal_ad_secretaria.html",
  bibliotecaria: "simonportal_ad_bibliotecaria.html",
  padre: "simonportal_padres.html",
  estudiante: "simonclass_estudiantes.html"
};

/** Permite personalizar rutas según rol */
export function setRedirectMap(map = {}) {
  REDIRECT_MAP = { ...REDIRECT_MAP, ...map };
}

/** Redirige según rol detectado */
function redirectBasedOnRole(role) {
  const normalized = (role || "").toLowerCase().trim();
  const destino = REDIRECT_MAP[normalized] || "index.html";
  console.info(`🔁 Redirigiendo a ${destino} (rol: ${normalized})`);
  window.location.href = destino;
}

// ===========================================================
// 🔹 MANEJO DE SESIÓN LOCAL
// ===========================================================
function setLocalSession({ dni = null, uid = null, role = null, profile = null } = {}) {
  if (dni) localStorage.setItem("usuarioDocente", dni);
  if (uid) localStorage.setItem("usuarioUid", uid);
  if (role) localStorage.setItem("usuarioRole", role);
  if (profile) localStorage.setItem("usuarioProfile", JSON.stringify(profile));
}

function clearLocalSession() {
  const keys = ["usuarioDocente", "usuarioUid", "usuarioRole", "usuarioProfile"];
  keys.forEach(k => {
    localStorage.removeItem(k);
    sessionStorage.removeItem(k);
  });
  console.info("🧹 Sesión local limpiada correctamente");
}

// ===========================================================
// 🔹 LOGIN CON DNI (Realtime Database)
// ===========================================================
export async function loginWithDNI(dni, password) {
  if (!dni || !password) return { success: false, error: "Debe ingresar DNI y contraseña." };

  // Posibles rutas dentro del Realtime DB
  const candidates = [
    `usuarios/estudiante/${dni}`,
    `usuarios/estudiantes/${dni}`,
    `usuarios/docente/${dni}`,
    `usuarios/profesores/sb/${dni}`,
    `usuarios/profesores/${dni}`,
    `usuarios/administrativos/${dni}`,
    `usuarios/administrativos/directores/${dni}`,
    `usuarios/administrativos/bibliotecarias/${dni}`,
    `usuarios/administrativos/secretarias/${dni}`,
    `usuarios/administrativos/otros_administrativos/${dni}`,
    `usuarios/padres/${dni}`
  ];

  try {
    for (const path of candidates) {
      const snap = await rdbGet(rdbRef(dbRealtime, path));
      if (!snap.exists()) continue;

      const data = snap.val();
      if (!data) continue;

      console.log(`✅ Usuario encontrado en: ${path}`);

      if (data.password === password) {
        const role =
          data.rol ||
          data.role ||
          (path.includes("estudiante") ? "estudiante" :
          path.includes("profesor") ? "docente" :
          path.includes("padre") ? "padre" :
          path.includes("bibliotecaria") ? "bibliotecaria" :
          path.includes("secretaria") ? "secretaria" :
          "administrativo");

        // Guardar sesión local
        setLocalSession({ dni, role, profile: data });

        // Redirigir según rol
        redirectBasedOnRole(role);
        return { success: true, data };
      } else {
        console.warn(`❌ Contraseña incorrecta para ${dni}`);
        return { success: false, error: "Contraseña incorrecta." };
      }
    }

    return { success: false, error: "Usuario no encontrado en la base de datos." };
  } catch (err) {
    console.error("🔥 Error en loginWithDNI:", err);
    return { success: false, error: err.message || "Error desconocido al iniciar sesión." };
  }
}

// ===========================================================
// 🔹 LOGIN CON EMAIL (Firebase Auth + Firestore)
// ===========================================================
export async function loginWithEmail(email, password) {
  if (!email || !password)
    return { success: false, error: "Debe ingresar correo y contraseña." };

  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const uid = cred.user.uid;

    const profileSnap = await fsGetDoc(fsDoc(dbFirestore, "usuarios", uid));
    const profile = profileSnap.exists() ? profileSnap.data() : {};
    const role = profile.rol || profile.role || "docente";
    const dni = profile.dni || profile.DNI || profile.documento || null;

    setLocalSession({ uid, dni, role, profile });
    redirectBasedOnRole(role);

    return { success: true, uid, profile };
  } catch (err) {
    console.error("Error en loginWithEmail:", err);
    return { success: false, error: err.message || "Error al iniciar sesión." };
  }
}

// ===========================================================
// 🔹 REGISTRO DE USUARIO (EMAIL + FIRESTORE)
// ===========================================================
export async function registerUserEmail(email, password, role = "docente", profile = {}) {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const uid = cred.user.uid;

    const payload = {
      email,
      rol: role,
      creadoEn: new Date().toISOString(),
      ...profile
    };

    await fsSetDoc(fsDoc(dbFirestore, "usuarios", uid), payload);
    return { success: true, uid, profile: payload };
  } catch (err) {
    console.error("Error en registerUserEmail:", err);
    return { success: false, error: err.message || "No se pudo registrar el usuario." };
  }
}

// ===========================================================
// 🔹 CERRAR SESIÓN
// ===========================================================
export async function signOutUser() {
  try {
    try { await firebaseSignOut(auth); } catch (_) {}
    clearLocalSession();
    window.location.href = "index.html";
    return { success: true };
  } catch (err) {
    console.error("Error cerrando sesión:", err);
    return { success: false, error: err.message || "No se pudo cerrar sesión." };
  }
}

// ===========================================================
// 🔹 UTILIDADES Y PERFILES
// ===========================================================
export function onAuthStateChangedWrapper(cb) {
  return onAuthStateChanged(auth, cb);
}

export async function fetchProfileByDNI(dni) {
  if (!dni) return null;
  const candidates = [
    `usuarios/estudiante/${dni}`,
    `usuarios/estudiantes/${dni}`,
    `usuarios/docente/${dni}`,
    `usuarios/profesores/${dni}`,
    `usuarios/administrativos/${dni}`
  ];
  for (const p of candidates) {
    const snap = await rdbGet(rdbRef(dbRealtime, p));
    if (snap.exists()) return { path: p, data: snap.val() };
  }
  return null;
}

// ===========================================================
// 🔹 INTEGRACIÓN CON FORMULARIOS HTML
// ===========================================================
export function attachDniLogin(btnId, dniInputId, passInputId, errorElemId = null) {
  const btn = document.getElementById(btnId);
  const dniInput = document.getElementById(dniInputId);
  const passInput = document.getElementById(passInputId);
  const errEl = errorElemId ? document.getElementById(errorElemId) : null;

  if (!btn) return;

  btn.addEventListener("click", async (e) => {
    e.preventDefault();
    const dni = dniInput?.value.trim();
    const password = passInput?.value;
    const res = await loginWithDNI(dni, password);
    if (!res.success) {
      if (errEl) errEl.textContent = res.error;
      else alert(res.error);
    }
  });
}

export function attachEmailLogin(btnId, emailInputId, passInputId, errorElemId = null) {
  const btn = document.getElementById(btnId);
  const emailInput = document.getElementById(emailInputId);
  const passInput = document.getElementById(passInputId);
  const errEl = errorElemId ? document.getElementById(errorElemId) : null;

  if (!btn) return;

  btn.addEventListener("click", async (e) => {
    e.preventDefault();
    const email = emailInput?.value.trim();
    const password = passInput?.value;
    const res = await loginWithEmail(email, password);
    if (!res.success) {
      if (errEl) errEl.textContent = res.error;
      else alert(res.error);
    }
  });
}

export function attachLogout(btnId) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.addEventListener("click", async (e) => {
    e.preventDefault();
    if (confirm("¿Cerrar sesión?")) await signOutUser();
  });
}

// ===========================================================
// 🔹 PERFIL DEL USUARIO AUTH ACTUAL
// ===========================================================
export async function getCurrentAuthProfile() {
  try {
    const user = auth.currentUser;
    if (!user) return null;
    const snap = await fsGetDoc(fsDoc(dbFirestore, "usuarios", user.uid));
    return snap.exists() ? snap.data() : null;
  } catch {
    return null;
  }
}

// ===========================================================
// 🔹 EXPORTACIÓN GLOBAL
// ===========================================================
export default {
  loginWithDNI,
  loginWithEmail,
  registerUserEmail,
  signOutUser,
  onAuthStateChangedWrapper,
  attachDniLogin,
  attachEmailLogin,
  attachLogout,
  setRedirectMap,
  fetchProfileByDNI,
  getCurrentAuthProfile
};
