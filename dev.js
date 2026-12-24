import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { GET } from "./api/consulta.js";

const origin = "http://127.0.0.1:3000";
const assets = new Map([
  ["/index.html", "text/html"],
  ["/script.js", "text/javascript"],
  ["/style.css", "text/css"],
]);

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, origin);
    if (req.method !== "GET") return res.writeHead(405).end();
    if (url.pathname === "/api/consulta") {
      const response = await GET(new Request(url));
      res.writeHead(response.status, { "Content-Type": "application/json" });
      return res.end(await response.text());
    }
    const route = url.pathname === "/" ? "/index.html" : url.pathname;
    if (!assets.has(route)) return res.writeHead(404).end();
    const contents = await readFile("public" + route);
    res.writeHead(200, { "Content-Type": assets.get(route) + "; charset=utf-8" });
    res.end(contents);
  } catch {
    res.writeHead(500).end();
  }
}).listen(3000, "127.0.0.1", () => console.log(origin));
