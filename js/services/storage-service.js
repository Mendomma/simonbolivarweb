// js/services/storage-service.js
// -------------------------------------------------------------
// 🪣 Servicio para gestionar archivos en Firebase Storage.
// Se usa para subir, descargar y eliminar PDFs, imágenes,
// evidencias y documentos generados por la IA o los docentes.
// -------------------------------------------------------------

import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-storage.js";

import { app } from "../core/firebase-config.js";

// Inicializar Storage
const storage = getStorage(app);

// ===========================================================
// 🔹 1. FUNCIONES BÁSICAS
// ===========================================================

// 🧩 Subir archivo genérico
export async function subirArchivo(rutaDestino, archivo) {
  try {
    const storageRef = ref(storage, rutaDestino);
    await uploadBytes(storageRef, archivo);
    const url = await getDownloadURL(storageRef);
    console.log(`✅ Archivo subido a ${rutaDestino}`);
    return url;
  } catch (error) {
    console.error("❌ Error al subir archivo:", error);
    throw error;
  }
}

// 📥 Obtener URL de descarga
export async function obtenerURL(rutaArchivo) {
  try {
    const archivoRef = ref(storage, rutaArchivo);
    const url = await getDownloadURL(archivoRef);
    return url;
  } catch (error) {
    console.error("❌ Error al obtener URL de archivo:", error);
    return null;
  }
}

// 🗑️ Eliminar archivo
export async function eliminarArchivo(rutaArchivo) {
  try {
    const archivoRef = ref(storage, rutaArchivo);
    await deleteObject(archivoRef);
    console.log(`🗑️ Archivo eliminado: ${rutaArchivo}`);
  } catch (error) {
    console.error("❌ Error al eliminar archivo:", error);
  }
}


// ===========================================================
// 🔹 2. DOCUMENTOS DOCENTES (PDFs, WORDS, etc.)
// ===========================================================

// 📤 Subir documento generado por IA o docente
export async function subirDocumentoDocente(docenteId, cursoId, archivo, tipo) {
  const fecha = new Date().toISOString().split("T")[0];
  const ruta = `documentos/docentes/${docenteId}/${cursoId}/${tipo}_${fecha}.pdf`;
  return await subirArchivo(ruta, archivo);
}

// 🧾 Obtener lista de documentos del docente
export async function obtenerDocumentosDocente(docenteId) {
  // Este módulo se completa desde Firestore, donde se guarda la metadata.
  // Aquí solo se gestionan los archivos físicos.
  console.warn("ℹ️ La obtención de la lista de documentos se hace desde Firestore.");
  return [];
}


// ===========================================================
// 🔹 3. PORTAFOLIO DE EVIDENCIAS (ESTUDIANTES)
// ===========================================================

// 📤 Subir evidencia de estudiante
export async function subirEvidenciaEstudiante(studentId, cursoId, sessionId, archivo, tipo = "foto") {
  const fecha = new Date().toISOString().split("T")[0];
  const ruta = `portafolio/${studentId}/${cursoId}/${sessionId}/${tipo}_${fecha}`;
  return await subirArchivo(ruta, archivo);
}

// 📥 Obtener evidencia (URL directa)
export async function obtenerEvidencia(studentId, cursoId, sessionId, tipoArchivo) {
  const ruta = `portafolio/${studentId}/${cursoId}/${sessionId}/${tipoArchivo}`;
  return await obtenerURL(ruta);
}

// 🗑️ Eliminar evidencia
export async function eliminarEvidencia(studentId, cursoId, sessionId, tipoArchivo) {
  const ruta = `portafolio/${studentId}/${cursoId}/${sessionId}/${tipoArchivo}`;
  await eliminarArchivo(ruta);
}


// ===========================================================
// 🔹 4. REPORTES Y EXPORTACIONES
// ===========================================================

// 📤 Subir reporte mensual o diario generado por el sistema
export async function subirReporteDocente(docenteId, tipo, archivo) {
  const fecha = new Date().toISOString().split("T")[0];
  const ruta = `reportes/${docenteId}/${tipo}_${fecha}.pdf`;
  return await subirArchivo(ruta, archivo);
}

// 📤 Subir consolidado general (solo director)
export async function subirConsolidadoGeneral(archivo, mes) {
  const ruta = `consolidados/consolidado_${mes}.pdf`;
  return await subirArchivo(ruta, archivo);
}
