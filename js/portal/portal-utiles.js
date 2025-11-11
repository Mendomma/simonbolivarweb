import { auth, dbFirestore } from "../core/firebase-config.js";
import {
  collection,
  getDocs,
  setDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import { subirArchivo } from "../services/storage-service.js";
import { mostrarToast, mostrarLoader, ocultarLoader } from "../core/utils.js";

// ============================================================
// 🔹 Inicializar
// ============================================================
document.addEventListener("DOMContentLoaded", async () => {
  await cargarListaUtiles();
  inicializarVisorPDF();

  auth.onAuthStateChanged(async user => {
    if (user) {
      const rol = localStorage.getItem("rolUsuario") || "docente";
      if (rol === "docente") {
        document.getElementById("upload-container").style.display = "block";
        configurarSubida();
      }
    }
  });
});

// ============================================================
// 🔹 Cargar lista de útiles
// ============================================================
async function cargarListaUtiles() {
  mostrarLoader("Cargando listas de útiles...");
  const listaCont = document.getElementById("listaUtiles");
  listaCont.innerHTML = "";

  try {
    const colRef = collection(dbFirestore, "institucion/utiles");
    const snapshot = await getDocs(colRef);

    if (snapshot.empty) {
      listaCont.innerHTML = "<p>No hay listas de útiles registradas.</p>";
      ocultarLoader();
      return;
    }

    const utilesPorGrado = {};
    snapshot.forEach(docu => {
      const data = docu.data();
      const { grado, seccion, url } = data;
      if (!utilesPorGrado[grado]) utilesPorGrado[grado] = [];
      utilesPorGrado[grado].push({ seccion, url });
    });

    Object.keys(utilesPorGrado).forEach(grado => {
      const gradoDiv = document.createElement("div");
      gradoDiv.classList.add("grado");
      gradoDiv.innerHTML = `<h3>${grado.charAt(0).toUpperCase() + grado.slice(1)} Grado</h3><ul></ul>`;

      utilesPorGrado[grado].forEach(item => {
        const li = document.createElement("li");
        li.innerHTML = `<a href="#" data-url="${item.url}">📂 Útiles - ${grado}° ${item.seccion}</a>`;
        li.querySelector("a").addEventListener("click", e => {
          e.preventDefault();
          mostrarPDF(item.url);
        });
        gradoDiv.querySelector("ul").appendChild(li);
      });

      listaCont.appendChild(gradoDiv);
    });
  } catch (err) {
    mostrarToast("Error al cargar listas de útiles: " + err.message, "error");
  } finally {
    ocultarLoader();
  }
}

// ============================================================
// 🔹 Subir PDF (solo docentes)
// ============================================================
function configurarSubida() {
  const form = document.getElementById("formUploadPDF");
  form.addEventListener("submit", async e => {
    e.preventDefault();

    const grado = document.getElementById("grado").value;
    const seccion = document.getElementById("seccion").value;
    const file = document.getElementById("pdfFile").files[0];

    if (!file) {
      mostrarToast("Selecciona un archivo PDF", "error");
      return;
    }

    mostrarLoader("Subiendo archivo...");
    try {
      const storagePath = `utiles/${grado}_${seccion}/${file.name}`;
      const url = await subirArchivo(storagePath, file);

      const docRef = doc(collection(dbFirestore, "institucion/utiles"));
      await setDoc(docRef, {
        id: docRef.id,
        grado,
        seccion,
        url,
        nombreArchivo: file.name,
        creado: serverTimestamp()
      });

      mostrarToast("Archivo subido correctamente", "exito");
      form.reset();
      await cargarListaUtiles();
    } catch (err) {
      mostrarToast("Error al subir PDF: " + err.message, "error");
    } finally {
      ocultarLoader();
    }
  });
}

// ============================================================
// 🔹 Visor PDF en modal
// ============================================================
function inicializarVisorPDF() {
  const modal = document.getElementById("pdfModal");
  const closeBtn = document.getElementById("closeModal");

  closeBtn.addEventListener("click", () => modal.style.display = "none");
  window.addEventListener("click", e => {
    if (e.target === modal) modal.style.display = "none";
  });
}

function mostrarPDF(url) {
  const modal = document.getElementById("pdfModal");
  const iframe = document.getElementById("pdfViewer");
  iframe.src = url;
  modal.style.display = "flex";
}
