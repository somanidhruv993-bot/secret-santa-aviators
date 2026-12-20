// Local preview: serves the site and runs the same reveal function as Netlify.
//   SANTA_SECRET="any-long-random-text" node dev-server.js
const http = require("http");
const fs = require("fs");
const path = require("path");
const { handler } = require("./netlify/functions/reveal.js");

const ROOT = __dirname;
const PUBLIC_FILES = /^\/(index\.html|css\/[\w.-]+|js\/[\w.-]+|assets\/(characters|audio)\/[\w.-]+)$/;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".webp": "image/webp", ".mp3": "audio/mpeg", ".png": "image/png",
};

http
  .createServer((req, res) => {
    const url = req.url.split("?")[0];
    if (url === "/api/reveal") {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", async () => {
        const r = await handler({ httpMethod: req.method, body });
        res.writeHead(r.statusCode, r.headers);
        res.end(r.body);
      });
      return;
    }
    const p = url === "/" ? "/index.html" : url;
    if (!PUBLIC_FILES.test(p)) { res.writeHead(404); return res.end("Not found"); }
    fs.readFile(path.join(ROOT, p), (err, data) => {
      if (err) { res.writeHead(404); return res.end("Not found"); }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
      res.end(data);
    });
  })
  .listen(process.env.PORT || 8080, () => console.log("Preview on http://localhost:" + (process.env.PORT || 8080)));
