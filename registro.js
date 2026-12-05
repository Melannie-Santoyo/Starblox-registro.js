/* Registro de demostración (reserva.html): se valida en el navegador y no usa servidor. */
(function iniciarRegistro() {
  const formulario = $("#reg");
  let seIntentoEnviar = false;

  // ===== Campos del formulario =====
  const CAMPOS = {
    nombre: { entrada: $("#rn"), error: $("#en") },
    correo: { entrada: $("#rc"), error: $("#ec") },
    clave: { entrada: $("#rp"), error: $("#ep") },
    confirmacion: { entrada: $("#rq"), error: $("#eq") },
  };

  const REGLAS_DE_CLAVE = {
    len: { texto: "8 caracteres", cumple: (clave) => clave.length >= 8 },
    may: { texto: "una mayúscula", cumple: (clave) => /\p{Lu}/u.test(clave) },
    min: { texto: "una minúscula", cumple: (clave) => /\p{Ll}/u.test(clave) },
    num: { texto: "un número", cumple: (clave) => /\d/.test(clave) },
    esp: { texto: "un carácter especial", cumple: (clave) => /[^\p{L}\p{N}\s]/u.test(clave) },
  };

  function valorDe(campo) {
    return CAMPOS[campo].entrada.value;
  }

  // ===== Validaciones (devuelven el mensaje de error, o "" si todo está bien) =====
  function validarNombre() {
    const nombre = valorDe("nombre").trim();
    if (!nombre) return "Escribe tu nombre.";
    if (nombre.length < 2) return "El nombre debe tener al menos 2 caracteres.";
    return "";
  }

  function validarCorreo() {
    const correo = valorDe("correo").trim();
    const formatoValido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!correo) return "Escribe tu correo electrónico.";
    if (!formatoValido.test(correo))
      return "Escribe un correo válido, por ejemplo nombre@correo.com.";
    return "";
  }

  function validarClave() {
    const clave = valorDe("clave");
    if (!clave) return "Crea una contraseña.";

    const faltantes = Object.values(REGLAS_DE_CLAVE)
      .filter((regla) => !regla.cumple(clave))
      .map((regla) => regla.texto);
    if (faltantes.length > 0) return "Te falta: " + faltantes.join(", ") + ".";
    return "";
  }

  function validarConfirmacion() {
    if (!valorDe("confirmacion")) return "Confirma tu contraseña.";
    if (valorDe("confirmacion") !== valorDe("clave")) return "Las contraseñas no coinciden.";
    return "";
  }

  const VALIDADORES = {
    nombre: validarNombre,
    correo: validarCorreo,
    clave: validarClave,
    confirmacion: validarConfirmacion,
  };

  // ===== Funciones para actualizar la vista =====
  function mostrarError(campo, mensaje) {
    CAMPOS[campo].error.textContent = mensaje;
    CAMPOS[campo].entrada.setAttribute("aria-invalid", mensaje ? "true" : "false");
  }

  function validarTodosLosCampos() {
    const camposConError = [];
    Object.keys(VALIDADORES).forEach((campo) => {
      const mensaje = VALIDADORES[campo]();
      mostrarError(campo, mensaje);
      if (mensaje) camposConError.push(campo);
    });
    return camposConError;
  }

  function actualizarListaDeReglas() {
    $$("#reglas li").forEach((elemento) => {
      const regla = REGLAS_DE_CLAVE[elemento.dataset.r];
      elemento.classList.toggle("ok", regla.cumple(valorDe("clave")));
    });
  }

  function limpiarFormulario() {
    formulario.reset();
    seIntentoEnviar = false;
    Object.keys(CAMPOS).forEach((campo) => mostrarError(campo, ""));
    actualizarListaDeReglas();
  }

  // ===== Guardado de información (solo nombre y correo; la contraseña nunca se guarda) =====
  function guardarUsuario() {
    const usuarios = leerDato("starblox.usuarios", []);
    const correo = valorDe("correo").trim().toLowerCase();

    if (usuarios.some((usuario) => usuario.correo === correo)) {
      mostrarError("correo", "Ese correo ya está registrado en este navegador.");
      CAMPOS.correo.entrada.focus();
      return false;
    }

    usuarios.push({
      nombre: valorDe("nombre").trim(),
      correo: correo,
      fecha: new Date().toISOString(),
    });
    guardarDato("starblox.usuarios", usuarios);
    return true;
  }

  // ===== Eventos de interacción =====
  Object.keys(CAMPOS).forEach((campo) => {
    CAMPOS[campo].entrada.addEventListener("input", () => {
      if (campo === "clave") actualizarListaDeReglas();
      if (!seIntentoEnviar) return;

      mostrarError(campo, VALIDADORES[campo]());
      if (campo === "clave" && valorDe("confirmacion")) {
        mostrarError("confirmacion", validarConfirmacion());
      }
    });
  });

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    seIntentoEnviar = true;
    $("#rm").textContent = "";

    const camposConError = validarTodosLosCampos();
    if (camposConError.length > 0) {
      CAMPOS[camposConError[0]].entrada.focus();
      mostrarAviso("Revisa los campos marcados.");
      return;
    }

    const nombre = valorDe("nombre").trim();
    if (!guardarUsuario()) return;

    $("#rm").textContent =
      "Cuenta creada para " + nombre + " (demostración). Tu contraseña no se guarda.";
    limpiarFormulario();
  });

  actualizarListaDeReglas();
})();
