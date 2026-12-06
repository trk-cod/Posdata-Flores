document.addEventListener("DOMContentLoaded", () => {
  const formulario = document.querySelector("#formulario-contacto");
  if (!formulario) return;

  const campos = [...formulario.querySelectorAll("input, select, textarea")];
  const { nombre, telefono, ramo, fecha, mensaje } = formulario.elements;
  const contador = document.querySelector("#contador-mensaje");
  const exito = document.querySelector("#mensaje-exito");

  const hoy = new Date();
  fecha.min = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

  const flor = new URLSearchParams(location.search).get("flor");
  if ([...ramo.options].some((opcion) => opcion.value === flor)) {
    ramo.value = flor;
  }

  const errores = {
    nombre: {
      valueMissing: "Escribe tu nombre completo.",
      tooShort: "Usa al menos 3 caracteres.",
      tooLong: "El nombre admite hasta 60 caracteres.",
    },
    correo: {
      valueMissing: "Escribe tu correo.",
      typeMismatch: "Escribe un correo válido.",
      tooLong: "El correo admite hasta 254 caracteres.",
    },
    telefono: {
      valueMissing: "Escribe tu teléfono.",
      patternMismatch: "Usa un número dominicano con 809, 829 o 849.",
    },
    ramo: { valueMissing: "Elige un ramo o pide una recomendación." },
    fecha: {
      valueMissing: "Elige una fecha.",
      rangeUnderflow: "Elige hoy o una fecha posterior.",
    },
    mensaje: {
      valueMissing: "Escribe una dedicatoria.",
      tooShort: "Escribe al menos 10 caracteres.",
      tooLong: "La dedicatoria admite hasta 300 caracteres.",
    },
    acepto: { valueMissing: "Marca la casilla para continuar." },
  };

  function validar(campo) {
    campo.setCustomValidity("");
    if (
      campo === nombre &&
      !/^[\p{L}\p{M} .’'-]{3,}$/u.test(campo.value.trim()) &&
      campo.value
    ) {
      campo.setCustomValidity(
        "Escribe un nombre de al menos 3 caracteres con letras.",
      );
    }
    if (campo === mensaje && campo.value && campo.value.trim().length < 10) {
      campo.setCustomValidity(
        "Escribe al menos 10 caracteres en la dedicatoria.",
      );
    }

    const valido = campo.validity.valid;
    const mensajes = errores[campo.id];
    const motivo = Object.keys(mensajes).find((tipo) => campo.validity[tipo]);
    document.getElementById(`error-${campo.id}`).textContent = valido
      ? ""
      : mensajes[motivo] || campo.validationMessage;
    if (valido) campo.removeAttribute("aria-invalid");
    else campo.setAttribute("aria-invalid", "true");
    return valido;
  }

  telefono.addEventListener("input", () => {
    const valor = telefono.value;
    const limpio = valor.replace(/[^0-9 -]/g, "");
    if (valor !== limpio) {
      const cursor = telefono.selectionStart ?? valor.length;
      const posicion = valor.slice(0, cursor).replace(/[^0-9 -]/g, "").length;
      telefono.value = limpio;
      telefono.setSelectionRange(posicion, posicion);
    }
  });

  campos.forEach((campo) => {
    campo.addEventListener("blur", () => validar(campo));
    campo.addEventListener("input", () => {
      exito.textContent = "";
      if (campo.hasAttribute("aria-invalid")) validar(campo);
    });
  });

  mensaje.addEventListener("input", () => {
    contador.textContent = `${mensaje.value.length} / ${mensaje.maxLength}`;
  });

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    exito.textContent = "";
    const invalidos = campos.filter((campo) => !validar(campo));
    if (invalidos.length) {
      invalidos[0].focus();
      return;
    }
    exito.textContent = `¡Gracias, ${nombre.value.trim()}! Revisamos los datos de tu pedido y todo está listo.`;
  });
});
