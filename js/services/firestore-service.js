// ==================================================================
// 🗂️ FIRESTORE-SERVICE.JS
// Servicio centralizado para Firestore Database (Firebase v12)
// Proyecto: SIMÓN PORTAL — Arquitectura 2025
// ==================================================================

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import { dbFirestore } from "../core/firebase-config.js";
import { generarId, formatearFecha, mostrarToast } from "../core/utils.js";

// ==================================================================
// 🔹 1. OBTENER / GUARDAR DATOS BÁSICOS
// ==================================================================

/** Obtener documento por ruta */
export async function obtenerDocumento(ruta) {
  try {
    const ref = doc(dbFirestore, ruta);
    const snap = await getDoc(ref);
    if (!snap.exists()) return { success: false, error: "Documento no encontrado" };
    return { success: true, data: { id: snap.id, ...snap.data() } };
  } catch (err) {
    console.error("Error al obtener documento:", err);
    return { success: false, error: err.message };
  }
}

/** Obtener colección completa */
export async function obtenerColeccion(ruta) {
  try {
    const ref = collection(dbFirestore, ruta);
    const snap = await getDocs(ref);
    return { success: true, data: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    console.error("Error al obtener colección:", err);
    return { success: false, error: err.message };
  }
}

/** Guardar documento genérico (ID automático) */
export async function guardarDocumento(ruta, data) {
  try {
    const ref = doc(collection(dbFirestore, ruta));
    const payload = { id: ref.id, creado: Timestamp.now(), ...data };
    await setDoc(ref, payload);
    mostrarToast("📁 Documento guardado con éxito", "exito");
    return { success: true, data: payload };
  } catch (err) {
    console.error("Error al guardar documento:", err);
    return { success: false, error: err.message };
  }
}

/** Actualizar documento existente */
export async function actualizarDocumento(ruta, data) {
  try {
    const ref = doc(dbFirestore, ruta);
    await updateDoc(ref, { ...data, actualizado: Timestamp.now() });
    mostrarToast("📝 Documento actualizado correctamente", "exito");
    return { success: true };
  } catch (err) {
    console.error("Error actualizando documento:", err);
    return { success: false, error: err.message };
  }
}

/** Eliminar documento */
export async function eliminarDocumento(ruta) {
  try {
    const ref = doc(dbFirestore, ruta);
    await deleteDoc(ref);
    mostrarToast("🗑️ Documento eliminado correctamente", "exito");
    return { success: true };
  } catch (err) {
    console.error("Error eliminando documento:", err);
    return { success: false, error: err.message };
  }
}

// ==================================================================
// 🔹 2. PLANIFICACIÓN CURRICULAR
// ==================================================================

/** Guardar planificación anual */
export async function guardarPlanAnual(docenteId, grado, seccion, data) {
  const ruta = `institucion/cursos/${grado}_${seccion}/planificacion_anual`;
  return await guardarDocumento(ruta, { docenteId, grado, seccion, ...data });
}

/** Guardar unidad didáctica mensual */
export async function guardarUnidadDidactica(cursoId, mes, data) {
  try {
    const ruta = `institucion/cursos/${cursoId}/unidades`;
    const ref = doc(collection(dbFirestore, ruta));
    const payload = { id: ref.id, mes, creado: Timestamp.now(), ...data };
    await setDoc(ref, payload);
    return { success: true, data: payload };
  } catch (err) {
    console.error("Error guardando unidad didáctica:", err);
    return { success: false, error: err.message };
  }
}

/** Guardar sesión de aprendizaje */
export async function guardarSesionAprendizaje(cursoId, unidadId, data) {
  try {
    const ruta = `institucion/cursos/${cursoId}/unidades/${unidadId}/sesiones`;
    const ref = doc(collection(dbFirestore, ruta));
    const payload = {
      id: ref.id,
      fecha: formatearFecha(new Date()),
      creado: Timestamp.now(),
      ...data
    };
    await setDoc(ref, payload);
    return { success: true, data: payload };
  } catch (err) {
    console.error("Error guardando sesión:", err);
    return { success: false, error: err.message };
  }
}

// ==================================================================
// 🔹 3. EVALUACIONES
// ==================================================================

/** Guardar evaluación por estudiante */
export async function guardarEvaluacion(cursoId, unidadId, sesionId, studentId, data) {
  try {
    const ruta = `institucion/cursos/${cursoId}/unidades/${unidadId}/sesiones/${sesionId}/evaluaciones/${studentId}`;
    const ref = doc(dbFirestore, ruta);
    await setDoc(ref, { ...data, actualizado: Timestamp.now() }, { merge: true });
    return { success: true };
  } catch (err) {
    console.error("Error guardando evaluación:", err);
    return { success: false, error: err.message };
  }
}

/** Obtener evaluaciones de una sesión */
export async function obtenerEvaluacionesSesion(cursoId, unidadId, sesionId) {
  const ruta = `institucion/cursos/${cursoId}/unidades/${unidadId}/sesiones/${sesionId}/evaluaciones`;
  return await obtenerColeccion(ruta);
}

// ==================================================================
// 🔹 4. PORTAFOLIO DE ESTUDIANTES
// ==================================================================

/** Guardar evidencia de estudiante */
export async function guardarEvidencia(studentId, cursoId, data) {
  try {
    const ruta = `institucion/portafolio/${studentId}/evidencias`;
    const ref = doc(collection(dbFirestore, ruta));
    const evidencia = {
      id: ref.id,
      cursoId,
      fecha: formatearFecha(new Date()),
      creado: Timestamp.now(),
      ...data
    };
    await setDoc(ref, evidencia);
    return { success: true, data: evidencia };
  } catch (err) {
    console.error("Error guardando evidencia:", err);
    return { success: false, error: err.message };
  }
}

/** Obtener evidencias por estudiante */
export async function obtenerEvidenciasEstudiante(studentId) {
  const ruta = `institucion/portafolio/${studentId}/evidencias`;
  return await obtenerColeccion(ruta);
}

// ==================================================================
// 🔹 5. REPORTES DOCENTES
// ==================================================================

/** Guardar reporte del docente */
export async function guardarReporteDocente(docenteId, data) {
  const ruta = `institucion/docentes/${docenteId}/reportes`;
  return await guardarDocumento(ruta, { ...data });
}

/** Obtener reportes de un docente */
export async function obtenerReportesDocente(docenteId) {
  const ruta = `institucion/docentes/${docenteId}/reportes`;
  return await obtenerColeccion(ruta);
}

// ==================================================================
// 🔹 6. NOTICIAS Y COMUNICADOS
// ==================================================================

/** Guardar nueva noticia */
export async function guardarNoticia(data) {
  try {
    const ruta = `institucion/noticias`;
    const ref = doc(collection(dbFirestore, ruta));
    const noticia = {
      id: ref.id,
      titulo: data.titulo || "Sin título",
      descripcion: data.descripcion || "",
      imagenUrl: data.imagenUrl || "",
      autor: data.autor || "Administración",
      fechaPublicacion: data.fechaPublicacion
        ? Timestamp.fromDate(new Date(data.fechaPublicacion))
        : Timestamp.now(),
      creado: Timestamp.now(),
      actualizado: Timestamp.now()
    };
    await setDoc(ref, noticia);
    return { success: true, data: noticia };
  } catch (err) {
    console.error("Error guardando noticia:", err);
    return { success: false, error: err.message };
  }
}

/** Obtener noticias ordenadas por fecha */
export async function obtenerNoticias(limitCount = 20) {
  try {
    const ref = collection(dbFirestore, "institucion/noticias");
    const q = query(ref, orderBy("fechaPublicacion", "desc"), limit(limitCount));
    const snap = await getDocs(q);
    return { success: true, data: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    console.error("Error obteniendo noticias:", err);
    return { success: false, error: err.message };
  }
}

/** Actualizar noticia */
export async function actualizarNoticia(id, data) {
  const ruta = `institucion/noticias/${id}`;
  return await actualizarDocumento(ruta, data);
}

/** Eliminar noticia */
export async function eliminarNoticia(id) {
  const ruta = `institucion/noticias/${id}`;
  return await eliminarDocumento(ruta);
}

// ==================================================================
// 🔹 7. MONITOREO Y CONTROL (Dirección)
// ==================================================================

/** Obtener todas las sesiones creadas por un docente */
export async function obtenerSesionesPorDocente(docenteId) {
  try {
    const cursosSnap = await getDocs(collection(dbFirestore, "institucion/cursos"));
    const sesiones = [];

    for (const cursoDoc of cursosSnap.docs) {
      const unidadesSnap = await getDocs(collection(dbFirestore, `institucion/cursos/${cursoDoc.id}/unidades`));
      for (const unidadDoc of unidadesSnap.docs) {
        const sesionesSnap = await getDocs(
          collection(dbFirestore, `institucion/cursos/${cursoDoc.id}/unidades/${unidadDoc.id}/sesiones`)
        );
        sesiones.push(
          ...sesionesSnap.docs.map(s => ({
            cursoId: cursoDoc.id,
            unidadId: unidadDoc.id,
            ...s.data()
          }))
        );
      }
    }

    return { success: true, data: sesiones.filter(s => s.docenteId === docenteId) };
  } catch (err) {
    console.error("Error obteniendo sesiones:", err);
    return { success: false, error: err.message };
  }
}

// ==================================================================
// 🔹 8. CONSULTAS GENERALES / FILTROS
// ==================================================================

/** Buscar documentos con filtros dinámicos */
export async function buscarPorCampo(ruta, campo, valor) {
  try {
    const ref = collection(dbFirestore, ruta);
    const q = query(ref, where(campo, "==", valor));
    const snap = await getDocs(q);
    return { success: true, data: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    console.error("Error en búsqueda:", err);
    return { success: false, error: err.message };
  }
}
