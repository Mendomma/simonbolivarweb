// ==================================================================
// 📘 simonclass_docentes.js
// Control de interfaz para Simón Class - Docentes
// ==================================================================

import { obtenerDocumento } from "../services/firestore-service.js";
import { mostrarToast } from "../core/utils.js";

// Mostrar / ocultar menú lateral
document.getElementById("menu-toggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// Cargar nombre desde localStorage (modo offline)
const nombreLocal = localStorage.getItem("docenteNombre");
if (nombreLocal) {
  document.getElementById("nombre-docente").textContent = nombreLocal;
}

// Cargar datos reales del docente desde Firestore
export async function cargarDatosDocente(uid) {
  try {
    const docente = await obtenerDocumento(`institucion/docentes/${uid}`);
    if (docente) {
      document.getElementById("nombre-docente").textContent = docente.nombre;
    } else {
      mostrarToast("No se encontró información del docente en Firestore.");
    }
  } catch (error) {
    console.error("Error al cargar docente:", error);
  }
}

// Evento general en los botones de las tarjetas
document.querySelectorAll(".card button").forEach(btn => {
  btn.addEventListener("click", (e) => {
    const texto = e.target.parentElement.querySelector("h3").textContent;
    mostrarToast(`Abriendo módulo: ${texto}`);
  });
});
