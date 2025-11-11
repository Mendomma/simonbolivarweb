// js/services/ai-service.js
// ===========================================================
// 🤖 Servicio centralizado de conexión con la IA (Cloud Functions)
// Compatible con la arquitectura modular del portal Simón
// ===========================================================

import { showLoader, hideLoader, handleError } from "../core/utils.js";

// URL base de tus funciones en la nube
const BASE_URL = "https://us-central1-simonlogin-adc88.cloudfunctions.net";

/**
 * Llamada genérica a una función Cloud AI
 * @param {string} endpoint - Nombre del endpoint de la función en la nube
 * @param {object} body - Datos que se enviarán en la petición
 * @returns {Promise<object>} Respuesta del servidor o { error }
 */
export async function callAI(endpoint, body = {}) {
  const url = `${BASE_URL}/${endpoint}`;
  showLoader?.("Procesando con IA...");

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`Error en ${endpoint}: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (err) {
    console.error(`❌ Error en callAI(${endpoint}):`, err);
    handleError?.(err.message);
    return { error: err.message };
  } finally {
    hideLoader?.();
  }
}

// ===========================================================
// 🧠 Funciones específicas para tareas docentes
// ===========================================================

/**
 * Genera una planificación de unidad didáctica
 */
export async function generateUnitPlan({ grado, mes, cursos }) {
  return await callAI("generateUnitPlan", { grado, mes, cursos });
}

/**
 * Genera una sesión de aprendizaje completa
 */
export async function generateLessonPlan({ curso, tema, fecha, objetivos }) {
  return await callAI("generateLessonPlan", { curso, tema, fecha, objetivos });
}

/**
 * Optimiza o mejora una sesión existente
 */
export async function optimizeLessonPlan({ textoSesion }) {
  return await callAI("optimizeLessonPlan", { textoSesion });
}

/**
 * Genera un reporte automático de progreso académico
 */
export async function generateReport({ curso, periodo, estudiantes }) {
  return await callAI("generateReport", { curso, periodo, estudiantes });
}

/**
 * Analiza el progreso del estudiante con IA
 */
export async function analyzeStudentProgress({ estudiante, evidencias }) {
  return await callAI("analyzeStudentProgress", { estudiante, evidencias });
}

/**
 * Analiza el desempeño docente a partir de la transcripción de clase
 */
export async function feedbackTeacherPerformance({ transcripcionClase }) {
  return await callAI("feedbackTeacherPerformance", { transcripcionClase });
}

// ===========================================================
// 📦 Exportación agrupada (por conveniencia)
// ===========================================================
export default {
  callAI,
  generateUnitPlan,
  generateLessonPlan,
  optimizeLessonPlan,
  generateReport,
  analyzeStudentProgress,
  feedbackTeacherPerformance
};
