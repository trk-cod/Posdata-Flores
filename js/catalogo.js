async function cargarDocumentoXML(ruta) {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar ${ruta} (${respuesta.status}).`);
  }

  const texto = await respuesta.text();
  const documento = new DOMParser().parseFromString(texto, "application/xml");
  if (documento.querySelector("parsererror")) {
    throw new Error(`El archivo ${ruta} contiene errores de sintaxis XML.`);
  }
  return documento;
}

document.addEventListener("DOMContentLoaded", async () => {
  const catalogo = document.getElementById("catalogo");
  const tabla = document.getElementById("tabla-flores");
  const estado = document.getElementById("estado-catalogo");
  const filtros = [
    ...document.querySelectorAll(".filtros button[data-ocasion]"),
  ];

  function mostrarError(error) {
    estado.textContent = error.message;
    catalogo.setAttribute("aria-busy", "false");
    console.error(error);
  }

  estado.textContent = "Cargando catálogo…";

  try {
    if (location.protocol === "file:") {
      throw new Error("Abre el catálogo desde Live Server o GitHub Pages.");
    }
    if (typeof XSLTProcessor !== "function") {
      throw new Error("Este navegador no puede procesar el catálogo con XSLT.");
    }

    const [xml, xsl] = await Promise.all([
      cargarDocumentoXML("datos.xml"),
      cargarDocumentoXML("datos.xsl"),
    ]);
    const procesador = new XSLTProcessor();
    procesador.importStylesheet(xsl);

    function transformar(vista) {
      procesador.setParameter(null, "vista", vista);
      const resultado = procesador.transformToFragment(xml, document);
      if (!resultado) {
        throw new Error("No se pudo transformar el catálogo.");
      }
      return resultado;
    }

    function mostrarFlores(ocasion) {
      procesador.setParameter(null, "ocasion", ocasion);
      const tarjetas = transformar("tarjetas");
      const comparacion = transformar("tabla");
      const total = tarjetas.querySelectorAll(".flor-tarjeta").length;

      catalogo.replaceChildren(tarjetas);
      tabla.replaceChildren(comparacion);
      tabla.hidden = total === 0;
      catalogo.setAttribute("aria-busy", "false");
      filtros.forEach((filtro) => {
        filtro.setAttribute(
          "aria-pressed",
          String(filtro.dataset.ocasion === ocasion),
        );
      });

      if (total === 0) {
        estado.textContent = "Por ahora no hay flores para esta ocasión.";
      } else {
        estado.textContent = total === 1 ? "1 flor" : `${total} flores`;
      }
    }

    const pedida = new URLSearchParams(location.search).get("ocasion");
    const inicial = filtros.some((filtro) => filtro.dataset.ocasion === pedida)
      ? pedida
      : "todas";
    mostrarFlores(inicial);

    filtros.forEach((filtro) => {
      filtro.disabled = false;
      filtro.addEventListener("click", () => {
        try {
          mostrarFlores(filtro.dataset.ocasion);
        } catch (error) {
          mostrarError(error);
        }
      });
    });
  } catch (error) {
    mostrarError(error);
  }
});
