// ======================================================================
// ⚡ REALTIME-SERVICE.JS
// Servicio central de conexión con Firebase Realtime Database
// Unifica operaciones de usuarios, docentes, estudiantes y asistencias.
// Versión 2025.10 - Optimizado para portal web y app móvil sincronizada
// ======================================================================

import {
  get,
  set,
  ref,
  update,
  onValue,
  remove,
  off
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

import { dbRealtime } from "../core/firebase-config.js";
import { formatearFecha, mostrarToast } from "../core/utils.js";

// ===========================================================
// 🔹 1. USUARIOS Y ROLES
// ===========================================================

/** 🔍 Obtener usuario por DNI (ruta flexible) */
export async function obtenerUsuarioPorDNI(dni) {
  const rutas = [
    `usuarios/${dni}`,
    `usuarios/docente/${dni}`,
    `usuarios/profesores/sb/${dni}`,
    `usuarios/estudiantes/sb_e/${dni}`,
    `usuarios/administrativos/${dni}`,
    `usuarios/administrativos/otros_administrativos/${dni}`,
    `usuarios/administrativos/directores/${dni}`,
    `usuarios/administrativos/bibliotecarias/${dni}`,
    `usuarios/administrativos/secretarias/${dni}`
  ];

  for (const rutaStr of rutas) {
    try {
      const ruta = ref(dbRealtime, rutaStr);
      const snap = await get(ruta);
      if (snap.exists()) {
        return { success: true, path: rutaStr, data: snap.val() };
      }
    } catch (err) {
      console.warn(`Error obteniendo usuario en ${rutaStr}:`, err);
    }
  }
  return { success: false, error: "Usuario no encontrado en ninguna ruta." };
}

/** 🔑 Validar login por DNI */
export async function validarLogin(dni, password) {
  const result = await obtenerUsuarioPorDNI(dni);
  if (!result.success) return result;

  const data = result.data;
  if (data.password !== password)
    return { success: false, error: "Contraseña incorrecta." };

  return {
    success: true,
    rol: data.rol || "usuario",
    nombre: data.nombre || "Sin nombre",
    data
  };
}

/** ✏️ Actualizar rol o datos del usuario */
export async function actualizarDatosUsuario(dni, nuevosDatos) {
  try {
    const ruta = ref(dbRealtime, `usuarios/${dni}`);
    await update(ruta, nuevosDatos);
    return { success: true };
  } catch (err) {
    console.error("Error actualizando datos de usuario:", err);
    return { success: false, error: err.message };
  }
}

/** 🆕 Registrar nuevo usuario */
export async function registrarUsuario(dni, data) {
  try {
    const ruta = ref(dbRealtime, `usuarios/${dni}`);
    await set(ruta, data);
    return { success: true, data };
  } catch (err) {
    console.error("Error registrando usuario:", err);
    return { success: false, error: err.message };
  }
}

/** 🗑️ Eliminar usuario */
export async function eliminarUsuario(dni) {
  try {
    const ruta = ref(dbRealtime, `usuarios/${dni}`);
    await remove(ruta);
    return { success: true };
  } catch (err) {
    console.error("Error eliminando usuario:", err);
    return { success: false, error: err.message };
  }
}

// ===========================================================
// 🔹 2. DOCENTES
// ===========================================================

/** Obtener datos del docente */
export async function obtenerDocente(dni) {
  try {
    const ruta = ref(dbRealtime, `usuarios/profesores/sb/${dni}`);
    const snap = await get(ruta);
    return snap.exists() ? { success: true, data: snap.val() } : { success: false, error: "No encontrado" };
  } catch (err) {
    console.error("Error obteniendo docente:", err);
    return { success: false, error: err.message };
  }
}

/** Escuchar datos de docente en tiempo real */
export function escucharDocente(dni, callback) {
  const ruta = ref(dbRealtime, `usuarios/profesores/sb/${dni}`);
  const unsubscribe = onValue(ruta, (snap) => {
    callback(snap.exists() ? snap.val() : null);
  });
  return () => off(ruta); // permite desconectar la escucha
}

/** Actualizar datos del docente */
export async function actualizarDocente(dni, nuevosDatos) {
  try {
    const ruta = ref(dbRealtime, `usuarios/profesores/sb/${dni}`);
    await update(ruta, nuevosDatos);
    return { success: true };
  } catch (err) {
    console.error("Error actualizando docente:", err);
    return { success: false, error: err.message };
  }
}

// ===========================================================
// 🔹 3. ESTUDIANTES
// ===========================================================

/** Obtener todos los estudiantes de un grado y sección */
export async function obtenerEstudiantes(grado, seccion) {
  try {
    const ruta = ref(dbRealtime, `usuarios/estudiantes/sb_e/${grado}/${seccion}`);
    const snap = await get(ruta);
    if (!snap.exists()) return { success: true, data: [] };
    const data = snap.val();
    const lista = Object.entries(data).map(([dni, info]) => ({ dni, ...info }));
    return { success: true, data: lista };
  } catch (err) {
    console.error("Error obteniendo estudiantes:", err);
    return { success: false, error: err.message };
  }
}

/** Escuchar estudiantes de un aula (en tiempo real) */
export function escucharEstudiantes(grado, seccion, callback) {
  const ruta = ref(dbRealtime, `usuarios/estudiantes/sb_e/${grado}/${seccion}`);
  const unsubscribe = onValue(ruta, (snap) => {
    const data = snap.exists() ? snap.val() : {};
    const lista = Object.entries(data).map(([dni, info]) => ({ dni, ...info }));
    callback(lista);
  });
  return () => off(ruta);
}

// ===========================================================
// 🔹 4. ASISTENCIAS
// ===========================================================

/** Registrar asistencia rápida */
export async function registrarAsistencia(grado, seccion, dni, estado) {
  try {
    const fecha = formatearFecha(new Date());
    const ruta = ref(dbRealtime, `asistencias/${grado}/${seccion}/${fecha}/${dni}`);
    await set(ruta, {
      estado,
      fecha,
      hora: new Date().toLocaleTimeString()
    });
    mostrarToast(`✅ Asistencia registrada para ${dni}`, "exito");
    return { success: true };
  } catch (err) {
    console.error("Error registrando asistencia:", err);
    return { success: false, error: err.message };
  }
}

/** Escuchar asistencias de aula (en tiempo real) */
export function escucharAsistencia(grado, seccion, callback) {
  const fecha = formatearFecha(new Date());
  const ruta = ref(dbRealtime, `asistencias/${grado}/${seccion}/${fecha}`);
  const unsubscribe = onValue(ruta, (snap) => {
    const data = snap.exists() ? snap.val() : {};
    const lista = Object.entries(data).map(([dni, info]) => ({ dni, ...info }));
    callback(lista);
  });
  return () => off(ruta);
}

// ===========================================================
// 🔹 5. LOG DE ACTIVIDAD
// ===========================================================

/** Registrar acción ligera del usuario */
export async function registrarActividad(dni, accion) {
  try {
    const fecha = formatearFecha(new Date());
    const hora = new Date().toLocaleTimeString();
    const ruta = ref(dbRealtime, `logs/${fecha}/${dni}`);
    await set(ruta, { accion, hora, fecha });
    return { success: true };
  } catch (err) {
    console.error("Error registrando actividad:", err);
    return { success: false, error: err.message };
  }
}

// ===========================================================
// 🔹 6. CONEXIÓN GENERAL / USUARIOS ACTIVOS
// ===========================================================

/** Escuchar usuarios activos (en tiempo real) */
export function escucharUsuariosActivos(callback) {
  const ruta = ref(dbRealtime, "usuarios_activos");
  const unsubscribe = onValue(ruta, (snap) => {
    const data = snap.exists() ? snap.val() : {};
    callback(Object.values(data));
  });
  return () => off(ruta);
}

/** Actualizar estado de usuario (activo/inactivo) */
export async function actualizarEstadoUsuario(dni, activo) {
  try {
    const ruta = ref(dbRealtime, `usuarios_activos/${dni}`);
    await set(ruta, {
      activo,
      hora: new Date().toLocaleTimeString(),
      fecha: formatearFecha(new Date())
    });
    return { success: true };
  } catch (err) {
    console.error("Error actualizando estado usuario:", err);
    return { success: false, error: err.message };
  }
}
