// ===============================================================
// 📚 portal-biblioteca.js
// ---------------------------------------------------------------
// Controlador de la Biblioteca Virtual del Colegio Simón Bolívar.
// Carga los recursos educativos desde Firestore y los muestra
// dinámicamente en la vista HTML.
// ===============================================================

import { obtenerColeccion } from "../services/firestore-service.js";
import { mostrarLoader, ocultarLoader, mostrarToast } from "../core/utils.js";

// Ruta donde se almacenan los libros / materiales en Firestore
const RUTA_BIBLIOTECA = "institucion/biblioteca/recursos";

document.addEventListener("DOMContentLoaded", async () => {
  const lista = document.querySelector(".library-list");
  if (!lista) return;

  mostrarLoader("Cargando recursos de la biblioteca...");

  try {
    // 🔹 1. Obtener datos desde Firestore
    const recursos = await obtenerColeccion(RUTA_BIBLIOTECA);

    ocultarLoader();

    if (!recursos.length) {
      lista.innerHTML = `
        <p style="text-align:center; color:#555; margin-top:2rem;">
          📭 No hay recursos cargados todavía.
        </p>`;
      return;
    }

    // 🔹 2. Generar dinámicamente cada recurso
    lista.innerHTML = recursos.map((recurso) => crearItemBiblioteca(recurso)).join("");

  } catch (error) {
    ocultarLoader();
    console.error("❌ Error al cargar biblioteca:", error);
    mostrarToast("Error al cargar los recursos. Intente nuevamente.", "error");
  }
});

// ===============================================================
// 🔸 Crear visualización de un libro o recurso
// ===============================================================
function crearItemBiblioteca(recurso) {
  const {
    titulo = "Recurso sin título",
    descripcion = "",
    tipo = "pdf", // pdf | video | enlace
    url = "#"
  } = recurso;

  // Selección de ícono por tipo
  const iconos = {
    pdf: "📘",
    video: "🎬",
    enlace: "🌐",
    libro: "📗",
    otro: "📙"
  };
  const icono = iconos[tipo] || iconos.otro;

  return `
    <a class="library-item" href="${url}" target="_blank" rel="noopener">
      <div class="icono">${icono}</div>
      <div class="texto">
        <h3>${titulo}</h3>
        <p>${descripcion}</p>
      </div>
    </a>
  `;
}
