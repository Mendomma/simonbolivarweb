// ======================================================================
// ⚙️ FUNCIONES REUTILIZABLES Y DE SOPORTE GENERAL DEL PORTAL SIMÓN
// Versión 2025.10 - Integrado con módulos de Login, Portal, IA y Firebase
// ======================================================================

// ===========================================================
// 🔹 1. MENSAJES Y NOTIFICACIONES
// ===========================================================

/**
 * Muestra un mensaje de error, éxito o información en pantalla.
 * Si existe un elemento con id="mensaje-error", se usa ese contenedor.
 */
export function mostrarError(mensaje, tipo = "error", contenedor = "mensaje-error") {
  const msgEl = document.getElementById(contenedor);
  const colores = {
    error: "#e74c3c",
    exito: "#2ecc71",
    info: "#3498db",
    advertencia: "#f39c12"
  };

  if (msgEl) {
    msgEl.textContent = mensaje;
    msgEl.style.color = colores[tipo] || colores.error;
  } else {
    alert(mensaje);
  }
}

/**
 * Muestra un mensaje tipo éxito (shortcut de mostrarError).
 */
export function mostrarExito(mensaje, contenedor = "mensaje-error") {
  mostrarError(mensaje, "exito", contenedor);
}

/**
 * Muestra un mensaje emergente tipo "toast".
 */
export function mostrarToast(mensaje, tipo = "info", duracion = 3500) {
  try {
    const colores = {
      info: "linear-gradient(90deg, #3498db, #2980b9)",
      exito: "linear-gradient(90deg, #2ecc71, #27ae60)",
      error: "linear-gradient(90deg, #e74c3c, #c0392b)",
      advertencia: "linear-gradient(90deg, #f39c12, #e67e22)"
    };

    const toast = document.createElement("div");
    toast.classList.add("app-toast");
    toast.innerHTML = `
      <div class="toast-icon">${
        tipo === "exito"
          ? "✅"
          : tipo === "error"
          ? "❌"
          : tipo === "advertencia"
          ? "⚠️"
          : "ℹ️"
      }</div>
      <div class="toast-msg">${mensaje}</div>
    `;

    Object.assign(toast.style, {
      position: "fixed",
      bottom: "20px",
      right: "20px",
      background: colores[tipo] || colores.info,
      color: "white",
      padding: "14px 22px",
      borderRadius: "10px",
      boxShadow: "0 3px 10px rgba(0,0,0,0.3)",
      fontFamily: "Inter, Poppins, sans-serif",
      fontSize: "0.95rem",
      zIndex: "9999",
      display: "flex",
      alignItems: "center",
      gap: "10px",
      opacity: "1",
      transform: "translateY(0)",
      transition: "opacity 0.5s ease, transform 0.5s ease"
    });

    document.body.appendChild(toast);

    // Auto cierre del toast
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(20px)";
      setTimeout(() => toast.remove(), 500);
    }, duracion);
  } catch (err) {
    console.warn("Toast error:", err);
    alert(mensaje);
  }
}

/**
 * Cuadro de confirmación con promesa (permite uso con await)
 */
export function mostrarConfirmacion(mensaje = "¿Estás seguro?") {
  return new Promise((resolve) => {
    try {
      const confirmar = confirm(mensaje);
      resolve(confirmar);
    } catch (e) {
      console.error("Error en mostrarConfirmacion:", e);
      resolve(false);
    }
  });
}

/**
 * Muestra texto dentro de un elemento HTML específico.
 */
export function showMessage(element, text, type = "info") {
  if (!element) return;
  element.textContent = text;
  element.style.color =
    type === "error" ? "red" :
    type === "success" ? "green" : "#333";
}

// ===========================================================
// 🔹 2. MODALES Y CONTRASEÑAS
// ===========================================================

/** Alternar visibilidad de contraseña */
export function togglePassword(idCampo) {
  const campo = document.getElementById(idCampo);
  if (campo) campo.type = campo.type === "password" ? "text" : "password";
}

/** Abrir modal */
export function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.style.display = "block";
}

/** Cerrar modal */
export function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.style.display = "none";
}

// ===========================================================
// 🔹 3. LOADER (Pantalla de proceso)
// ===========================================================

export function mostrarLoader(mensaje = "Procesando...") {
  try {
    let loader = document.getElementById("app-loader");

    if (!loader) {
      loader = document.createElement("div");
      loader.id = "app-loader";
      loader.innerHTML = `
        <div class="loader-overlay">
          <div class="loader-content">
            <div class="spinner"></div>
            <span id="loader-text">${mensaje}</span>
          </div>
        </div>
      `;
      document.body.appendChild(loader);

      const style = document.createElement("style");
      style.textContent = `
        .loader-overlay {
          position: fixed;
          top: 0; left: 0;
          width: 100vw; height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0,0,0,0.55);
          z-index: 9999;
        }
        .loader-content {
          background: #fff;
          padding: 25px 40px;
          border-radius: 16px;
          box-shadow: 0 0 25px rgba(0,0,0,0.25);
          text-align: center;
          font-family: "Poppins", sans-serif;
          color: #333;
          max-width: 85%;
        }
        .spinner {
          border: 6px solid #f3f3f3;
          border-top: 6px solid #8c52ff;
          border-radius: 50%;
          width: 50px;
          height: 50px;
          animation: spin 1s linear infinite;
          margin: 0 auto 15px auto;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
    } else {
      document.getElementById("loader-text").textContent = mensaje;
      loader.style.display = "flex";
    }
  } catch (e) {
    console.error("Error mostrando loader:", e);
  }
}

/** Ocultar loader */
export function ocultarLoader() {
  const loader = document.getElementById("app-loader");
  if (loader) loader.style.display = "none";
}

// ===========================================================
// 🔹 4. FORMATEOS Y GENERADORES
// ===========================================================

export function formatearFecha(fecha = new Date()) {
  const opciones = { year: "numeric", month: "2-digit", day: "2-digit" };
  return new Intl.DateTimeFormat("es-PE", opciones).format(fecha);
}

export function generarId(prefix = "id") {
  const random = Math.random().toString(36).substring(2, 8);
  const timestamp = Date.now().toString(36);
  return `${prefix}_${timestamp}_${random}`;
}

export function normalizarNombre(nombre) {
  return nombre.toLowerCase().replace(/\s+/g, "_").replace(/[^\w_]/g, "");
}

// ===========================================================
// 🔹 5. FORMULARIOS Y VALIDACIÓN
// ===========================================================

export function validarCampos(campos = []) {
  for (let campo of campos) {
    if (!campo.value.trim()) {
      mostrarToast(`El campo "${campo.placeholder || campo.id}" está vacío.`, "error");
      campo.focus();
      return false;
    }
  }
  return true;
}

// ===========================================================
// 🔹 6. ARCHIVOS Y UTILIDADES
// ===========================================================

export function descargarArchivo(blob, nombreArchivo) {
  try {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = nombreArchivo;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (e) {
    console.error("Error descargando archivo:", e);
  }
}

export function esperar(ms = 1000) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ===========================================================
// 🔹 7. GESTIÓN DE ERRORES GLOBAL
// ===========================================================

export function handleError(error) {
  console.error("⚠️ Error:", error);
  const mensaje =
    typeof error === "string"
      ? error
      : error.message || "Ocurrió un error inesperado.";
  mostrarToast(mensaje, "error");
}
