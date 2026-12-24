const ciudades = new Set(["Tijuana", "Buenos Aires", "Denpasar", "Beijing", "Tokyo"]);

function https(valor) {
  if (typeof valor !== "string") return null;
  try {
    const url = new URL(valor.startsWith("//") ? "https:" + valor : valor);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    // Omitir enlaces defectuosos sin descartar el resto de la respuesta.
  }
  return null;
}

// Cada proveedor tiene su propio contrato. El navegador recibe solo los campos usados.
const servicios = {
  clima: {
    variable: "WEATHERAPI_KEY",
    ruta: "https://api.weatherapi.com/v1/forecast.json",
    parametros: (q, key) => ({ q, key, days: 3, lang: "es" }),
    extraer({ current, forecast }) {
      return {
        temperatura: current.temp_c,
        condicion: current.condition.text,
        icono: https(current.condition.icon),
        dias: forecast.forecastday.map(({ date, day }) => ({
          fecha: date,
          maxima: day.maxtemp_c,
          minima: day.mintemp_c,
          condicion: day.condition.text,
        })),
      };
    },
  },
  noticias: {
    variable: "NEWSDATA_API_KEY",
    ruta: "https://newsdata.io/api/1/latest",
    parametros: (q, apikey) => ({ q, apikey, language: "es" }),
    extraer: ({ results }) => results.slice(0, 4).map(item => ({
      titulo: item.title,
      enlace: https(item.link),
      imagen: https(item.image_url),
      descripcion: item.description,
    })),
  },
  imagen: {
    variable: "PEXELS_API_KEY",
    ruta: "https://api.pexels.com/v1/search",
    parametros: query => ({ query, per_page: 1 }),
    extraer({ photos }) {
      const foto = photos[0];
      if (!foto || !https(foto.src.large)) return null;
      return {
        url: https(foto.src.large),
        autor: foto.photographer,
        fuente: https(foto.url),
        alt: foto.alt,
      };
    },
  },
};

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const ciudad = params.get("ciudad");
  const tipo = params.get("tipo");
  if (!ciudades.has(ciudad) || !Object.hasOwn(servicios, tipo)) {
    return Response.json({ error: "Consulta no disponible." }, { status: 400 });
  }

  const servicio = servicios[tipo];
  const clave = process.env[servicio.variable];
  if (!clave) {
    return Response.json({ error: "Este servicio aún no está configurado." }, { status: 503 });
  }
  const url = new URL(servicio.ruta);
  url.search = new URLSearchParams(servicio.parametros(ciudad, clave));
  try {
    const respuesta = await fetch(url, {
      headers: tipo === "imagen" ? { Authorization: clave } : {},
      signal: AbortSignal.timeout(8000),
      redirect: "error",
    });
    if (!respuesta.ok) throw new Error();
    const datos = servicio.extraer(await respuesta.json());
    return Response.json(datos, {
      headers: { "Vercel-CDN-Cache-Control": "public, s-maxage=900" },
    });
  } catch {
    return Response.json({ error: "El proveedor no está disponible. Inténtalo más tarde." }, { status: 502 });
  }
}
