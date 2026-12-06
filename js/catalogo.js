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
    const xml = await cargarDocumentoXML("datos.xml");
    if (
      xml.documentElement.localName !== "floreria" ||
      !xml.querySelector("floreria > flor")
    ) {
      throw new Error(
        'datos.xml debe tener una raíz "floreria" con registros "flor".',
      );
    }

    function respaldo(ocasion) {
      catalogo.dataset.motor = "xml";
      return generarDesdeXML(xml, ocasion, filtros);
    }

    let generarVistas = respaldo;

    if (typeof XSLTProcessor === "function") {
      try {
        const xsl = await cargarDocumentoXML("datos.xsl");
        const procesador = new XSLTProcessor();
        procesador.importStylesheet(xsl);
        generarVistas = (ocasion) => {
          try {
            procesador.setParameter(null, "ocasion", ocasion);
            const [tarjetas, comparacion] = ["tarjetas", "tabla"].map(
              (vista) => {
                procesador.setParameter(null, "vista", vista);
                const resultado = procesador.transformToFragment(xml, document);
                if (!resultado) throw new Error("No se pudo aplicar XSLT.");
                return resultado;
              },
            );
            const esperadas = [
              ...xml.querySelectorAll("floreria > flor"),
            ].filter(
              (flor) =>
                ocasion === "todas" ||
                flor.querySelector("ocasion")?.textContent.trim() === ocasion,
            ).length;
            if (
              tarjetas.querySelectorAll(".flor-tarjeta").length !== esperadas ||
              comparacion.querySelectorAll("tbody tr").length !== esperadas ||
              !comparacion.querySelector("table")
            ) {
              throw new Error("datos.xsl devolvió un catálogo incompleto.");
            }
            catalogo.dataset.motor = "xslt";
            return [tarjetas, comparacion];
          } catch (error) {
            console.warn(error);
            return respaldo(ocasion);
          }
        };
      } catch (error) {
        console.warn(error);
      }
    }

    function mostrarFlores(ocasion) {
      const [tarjetas, comparacion] = generarVistas(ocasion);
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

function generarDesdeXML(xml, ocasion, filtros) {
  function elemento(etiqueta, texto = "", clase = "") {
    const nodo = document.createElement(etiqueta);
    nodo.textContent = texto;
    nodo.className = clase;
    return nodo;
  }

  const etiquetas = new Map(
    filtros.map((filtro) => [
      filtro.dataset.ocasion,
      filtro.textContent.trim(),
    ]),
  );
  const precioFormato = new Intl.NumberFormat("es-DO");
  const flores = [...xml.querySelectorAll("floreria > flor")]
    .map((flor) => {
      const leer = (campo) =>
        flor.querySelector(campo)?.textContent.trim() ?? "";
      return {
        nombre: leer("nombre"),
        significado: leer("significado"),
        ocasion: leer("ocasion"),
        color: leer("color"),
        cuidado: leer("cuidado"),
        descripcion: leer("descripcion"),
        imagen: leer("imagen"),
        precio: `RD$ ${precioFormato.format(Number(leer("precio")))}`,
        agotada: flor.getAttribute("disponible") === "no",
      };
    })
    .filter((flor) => ocasion === "todas" || flor.ocasion === ocasion)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  const tarjetas = document.createDocumentFragment();
  const tabla = elemento("table", "", "tabla-flores");
  tabla.createCaption().textContent = "Significado, color, precio y cuidados";
  const encabezado = tabla.createTHead().insertRow();
  for (const titulo of ["Flor", "Significado", "Color", "Precio", "Cuidado"]) {
    const celda = elemento("th", titulo);
    celda.scope = "col";
    encabezado.append(celda);
  }

  const filas = tabla.createTBody();
  for (const flor of flores) {
    const tarjeta = elemento("article", "", "flor-tarjeta");
    const foto = elemento("div", "", "flor-tarjeta__foto");
    const img = elemento("img");
    img.src = flor.imagen;
    img.alt = `Fotografía de ${flor.nombre}`;
    img.loading = "lazy";
    img.width = 800;
    img.height = 1000;
    foto.append(img);
    if (flor.agotada) foto.append(elemento("span", "Agotado", "insignia"));

    const cuerpo = elemento("div", "", "flor-tarjeta__cuerpo");
    const enlace = elemento("a", "Pedir este ramo", "boton boton--pequeno");
    enlace.href = `contact.html?flor=${encodeURIComponent(flor.nombre)}`;
    cuerpo.append(
      elemento(
        "p",
        etiquetas.get(flor.ocasion) ?? flor.ocasion,
        "flor-tarjeta__ocasion",
      ),
      elemento("h3", flor.nombre),
      elemento("p", flor.significado, "flor-tarjeta__significado"),
      elemento("p", flor.descripcion, "flor-tarjeta__desc"),
      elemento("p", flor.precio, "flor-tarjeta__precio"),
      enlace,
    );
    tarjeta.append(foto, cuerpo);
    tarjetas.append(tarjeta);

    const fila = filas.insertRow();
    const nombre = elemento("th", flor.nombre);
    nombre.scope = "row";
    fila.append(
      nombre,
      elemento("td", flor.significado),
      elemento("td", flor.color),
      elemento("td", flor.precio, "celda-precio"),
      elemento("td", flor.cuidado),
    );
  }

  const pie = tabla.createTFoot().insertRow();
  const total = elemento("th", "Flores mostradas");
  total.scope = "row";
  total.colSpan = 4;
  pie.append(total, elemento("td", String(flores.length)));
  return [tarjetas, tabla];
}
