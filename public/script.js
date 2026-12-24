const descripciones = {
  Tijuana:
    "Tijuana es una ciudad fronteriza mexicana ubicada en Baja California, conocida por su vibrante vida cultural y mercado.",
  "Buenos Aires":
    "Buenos Aires, la capital de Argentina, es una metrópolis cosmopolita con gran patrimonio arquitectónico y cultural.",
  Denpasar:
    "Denpasar es la capital de Bali, Indonesia, famosa por sus playas, templos y resorts de lujo.",
  Beijing:
    "Beijing es la capital de China, con una historia milenaria y monumentos icónicos como la Gran Muralla.",
  Tokyo:
    "Tokyo es la capital de Japón y una de las metrópolis más modernas del mundo.",
};

const selector = document.querySelector("#selectorCiudad");
const modal = document.querySelector("#foto");
modal.querySelector("button").onclick = () => modal.close();

function nodo(tag, texto = "", clase = "") {
  const elemento = document.createElement(tag);
  elemento.textContent = texto;
  elemento.className = clase;
  return elemento;
}

function imagen(src, alt) {
  const img = new Image();
  img.src = src;
  img.alt = alt;
  return img;
}

function enlace(href, etiqueta) {
  if (!href) return nodo("p", etiqueta);
  const a = nodo("a", etiqueta);
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

function clima(datos, ciudad, panel) {
  const actual = nodo("div", "", "clima-actual");
  actual.append(nodo("strong", datos.temperatura + " °C"), nodo("p", datos.condicion));
  if (datos.icono) actual.append(imagen(datos.icono, ""));
  const dias = nodo("ul");
  for (const dia of datos.dias) {
    const fila = nodo("li");
    fila.append(nodo("strong", dia.fecha), nodo("p", dia.condicion),
      nodo("p", dia.minima + " °C a " + dia.maxima + " °C"));
    dias.append(fila);
  }
  panel.replaceChildren(nodo("h2", "Clima en " + ciudad), actual, nodo("h3", "Previsión"), dias);
}

function noticias(datos, ciudad, panel) {
  panel.replaceChildren(nodo("h2", "Noticias de " + ciudad));
  if (!datos.length) return panel.append("Sin noticias recientes en español.");
  const lista = nodo("ul");
  for (const noticia of datos) {
    const item = nodo("li", "", "block-noticia");
    if (noticia.imagen) item.append(imagen(noticia.imagen, ""));
    item.append(enlace(noticia.enlace, noticia.titulo || "Leer noticia"));
    if (noticia.descripcion) item.append(nodo("p", noticia.descripcion));
    lista.append(item);
  }
  panel.append(lista);
}

function foto(datos, ciudad, panel) {
  if (!datos) {
    panel.textContent = "No hay fotografías disponibles.";
    return;
  }
  const ampliar = nodo("button", "", "imagen-container");
  ampliar.setAttribute("aria-label", "Ampliar foto de " + ciudad);
  const alt = datos.alt || "Fotografía de " + ciudad;
  ampliar.append(imagen(datos.url, alt));
  ampliar.onclick = () => {
    const img = modal.querySelector("img");
    img.src = datos.url;
    img.alt = alt;
    modal.showModal();
  };
  panel.replaceChildren(nodo("h2", ciudad), ampliar, enlace(datos.fuente, "Foto de " + datos.autor + " en Pexels"),
    nodo("p", descripciones[ciudad], "descripcion-imagen"));
}

// Cada panel gestiona su propia consulta y descarta resultados de la ciudad anterior.
function conectar(tipo, botonId, mostrar) {
  const boton = document.getElementById(botonId);
  const panel = document.getElementById(tipo);
  const inicial = panel.textContent.trim();
  let activa;
  selector.addEventListener("change", () => {
    activa?.abort();
    panel.textContent = inicial;
    boton.disabled = false;
  });
  boton.onclick = async () => {
    activa = new AbortController();
    const { signal } = activa;
    const ciudad = selector.value;
    boton.disabled = true;
    panel.textContent = "Consultando…";
    try {
      const consulta = new URLSearchParams({ ciudad, tipo });
      const respuesta = await fetch("/api/consulta?" + consulta, { signal });
      const datos = await respuesta.json();
      if (signal.aborted) return;
      if (respuesta.ok) mostrar(datos, ciudad, panel);
      else panel.textContent = datos.error;
    } catch {
      if (!signal.aborted) panel.textContent = "No se pudo completar la consulta.";
    } finally {
      if (!signal.aborted) boton.disabled = false;
    }
  };
}

conectar("clima", "btnClima", clima);
conectar("noticias", "btnNoticias", noticias);
conectar("imagen", "btnImagen", foto);
