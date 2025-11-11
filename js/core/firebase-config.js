// =========================================================
// 📦 FIREBASE CONFIGURACIÓN CENTRAL (v12+)
// Unifica Realtime Database, Firestore, Storage, Auth y Functions
// Proyecto: simonlogin-adc88 — versión 2025.10
// =========================================================

// 🔹 Importar módulos necesarios de Firebase
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-storage.js";
import { getFunctions } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-functions.js";

// =========================================================
// ⚙️ CONFIGURACIÓN DEL PROYECTO (Firebase Console)
// =========================================================
const firebaseConfig = {
  apiKey: "AIzaSyDIs08ZtL7LrXE_3C9Dvi6JB1iKZiWmBtc",
  authDomain: "simonlogin-adc88.firebaseapp.com",
  databaseURL: "https://simonlogin-adc88-default-rtdb.firebaseio.com",
  projectId: "simonlogin-adc88",
  storageBucket: "simonlogin-adc88.appspot.com",
  messagingSenderId: "710267399203",
  appId: "1:710267399203:web:aeb21b42c8828ec1219596",
  measurementId: "G-HN00J28F5K"
};

// =========================================================
// 🚀 INICIALIZACIÓN SEGURA
// Evita errores de “Firebase App named '[DEFAULT]' already exists”
// =========================================================
let app;
try {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
} catch (error) {
  console.warn("⚠️ Firebase ya estaba inicializado:", error.message);
  app = getApp();
}

// =========================================================
// 🔗 SERVICIOS GLOBALES DISPONIBLES EN TODA LA APP
// =========================================================
const auth = getAuth(app);                          // 🔐 Autenticación
const dbRealtime = getDatabase(app);                // ⚡ Realtime Database
const dbFirestore = getFirestore(app);              // 🗂️ Firestore
const storage = getStorage(app);                    // 🪣 Archivos (imágenes, PDFs, evidencias)
const functions = getFunctions(app, "us-central1"); // 🤖 Cloud Functions

// =========================================================
// 🧩 VERIFICACIÓN EN CONSOLA
// =========================================================
try {
  console.info("✅ Firebase inicializado correctamente:", app.name);
  console.info("🔗 URL Base:", firebaseConfig.databaseURL);
} catch (error) {
  console.error("❌ Error al inicializar Firebase:", error);
}

// =========================================================
// 🌍 EXPORTACIONES GLOBALES
// =========================================================
export {
  app,
  firebaseConfig,
  auth,
  dbRealtime,
  dbFirestore,
  storage,
  functions
};
