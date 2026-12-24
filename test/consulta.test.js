import test from "node:test";
import assert from "node:assert/strict";
import { GET } from "../api/consulta.js";
import { readFile } from "node:fs/promises";

function consultar(tipo, ciudad = "Buenos Aires") {
  return GET(new Request("http://localhost/api/consulta?" + new URLSearchParams({ ciudad, tipo })));
}

test("no acepta destinos o ciudades arbitrarios", async () => {
  assert.equal((await consultar("__proto__")).status, 400);
  assert.equal((await consultar("imagen", "otra")).status, 400);
});

test("informa de claves ausentes", async () => {
  delete process.env.WEATHERAPI_KEY;
  assert.equal((await consultar("clima")).status, 503);
});

test("contratos del servidor y datos públicos", async t => {
  const marker = "prueba-local";
  process.env.WEATHERAPI_KEY = marker;
  process.env.NEWSDATA_API_KEY = marker;
  process.env.PEXELS_API_KEY = marker;
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    const params = url.searchParams;
    assert.equal(params.get("q") || params.get("query"), "Buenos Aires");
    if (url.hostname === "api.weatherapi.com") {
      assert.equal(params.get("key"), marker);
      return Response.json({
        current: { temp_c: 24, condition: { text: "Sol", icon: "//example.com/sun.png" } },
        forecast: { forecastday: [] },
        privado: marker,
      });
    }
    if (url.hostname === "newsdata.io") {
      assert.equal(params.get("apikey"), marker);
      return Response.json({ results: [{ link: "javascript:alert()", title: "Noticia" }] });
    }
    assert.equal(opts.headers.Authorization, marker);
    return Response.json({ photos: [] });
  });
  const respuesta = await (await consultar("clima")).json();
  assert.equal(respuesta.icono, "https://example.com/sun.png");
  assert.equal(respuesta.temperatura, 24);
  assert.equal(respuesta.privado, undefined);
  const items = await (await consultar("noticias")).json();
  assert.equal(items[0].enlace, null);
  assert.equal(await (await consultar("imagen")).json(), null);
});

test("no transmite errores internos del proveedor", async t => {
  process.env.WEATHERAPI_KEY = "prueba-local";
  t.mock.method(globalThis, "fetch", async url => { throw new Error(url.href); });
  const respuesta = await consultar("clima");
  assert.equal(respuesta.status, 502);
  assert.doesNotMatch(await respuesta.text(), /prueba-local/);
});

test("el navegador solo consulta la función local", async () => {
  const script = await readFile("public/script.js", "utf8");
  assert.match(script, /\/api\/consulta/);
  assert.doesNotMatch(script, /API_KEY|WEATHERAPI_KEY|Authorization|api\.pexels|newsdata\.io/i);
});
