// portal/portal-docente.js
// Lógica principal del Simón Portal Docente

import { guardarSesion } from '../services/firestore-service.js';
import { generateLessonPlan } from '../services/ai-service.js';

document.addEventListener("DOMContentLoaded", () => {
  console.log("Portal Docente cargado.");
});
