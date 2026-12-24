import { policy } from "./policy.mjs";
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { buildSync } from "esbuild";
import { settings, pages } from "./pages.mjs";
const installed = existsSync("node_modules/trumbowyg-plandalf");
const adapter = installed ? await import("./adapter.mjs") : null;
const files = new Map();
for (const [key, item] of Object.entries({
  ...pages,
  all: Object.values(pages).filter(Boolean),
})) {
  files.set(
    "/" + key,
    "<p>Photography course · $249</p>" +
      (installed
        ? await adapter.output(
            [item].flat().filter(Boolean),
            settings,
            "pages.mjs /" + key,
          )
        : ""),
  );
}
files.set("/comment", '<p>&lt;hr title="plandalf-buy comment"&gt;</p>');
if (installed) {
  for (const [name, path] of Object.entries({
    "jquery.js": "jquery/dist/jquery.min.js",
    "editor.css": "trumbowyg/dist/ui/trumbowyg.min.css",
    "icons.svg": "trumbowyg/dist/ui/icons.svg",
    "host.js": "trumbowyg/dist/trumbowyg.min.js",
    "history.js": "trumbowyg/dist/plugins/history/trumbowyg.history.min.js",
    "plugin.js": "trumbowyg-plandalf/trumbowyg.plandalf.js",
  }))
    files.set("/" + name, readFileSync("node_modules/" + path, "utf8"));
  const build = buildSync({
    entryPoints: ["form.mjs"],
    bundle: true,
    write: false,
    minify: true,
    globalName: "demo",
    outfile: "editor.js",
    loader: { ".svg": "dataurl" },
    define: { "process.env.NODE_ENV": '"production"' },
  });
  for (const f of build.outputFiles)
    files.set("/" + f.path.split("/").pop(), f.text);
  files.set(
    "/editor",
    '<link rel="stylesheet" href="/editor.css"><style>body{max-width:40em;margin:2em auto;padding:1em;font:16px/1.5 system-ui}button{font:inherit;padding:.5em}pre{white-space:pre-wrap;overflow-wrap:anywhere}#app{margin-top:2em}</style><form id="shop"></form><pre></pre><div id="app"></div><script src="/jquery.js"></script><script src="/host.js"></script><script src="/history.js"></script><script src="/plugin.js"></script><script src="/editor.js"></script>',
  );
}
createServer((req, res) => {
  const mime = req.url.endsWith(".svg")
    ? "image/svg+xml"
    : req.url.endsWith(".js")
      ? "application/javascript"
      : req.url.endsWith(".css")
        ? "text/css"
        : "text/html";
  res.writeHead(files.has(req.url) ? 200 : 404, {
    "Content-Type": mime + "; charset=utf-8",
    "Cache-Control": "no-store",
    ...(!req.url.startsWith("/editor")
      ? { "Content-Security-Policy": policy(settings.host) }
      : {}),
  });
  res.end(
    (mime === "text/html"
      ? '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Aperture School</title><h1>Aperture School</h1>'
      : "") + (files.get(req.url) || "Missing"),
  );
}).listen(19066, "127.0.0.1");
setInterval(() => {
  if (existsSync("stop-" + process.pid)) process.exit(0);
}, 60);
