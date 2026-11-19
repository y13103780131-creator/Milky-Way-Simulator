import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { realpath, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const galaxyRoot = fileURLToPath(new URL("./", import.meta.url));
const solarRoot = fileURLToPath(new URL("../太阳系漫游模拟器桌面版/resources/", import.meta.url));
const galaxyFiles = new Set(["index.html", "styles.css", "galaxy.js", "galaxy-volume.js", "stellar-system.js", "vendor/three.min.js"]);
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
};

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
    if (pathname === "/favicon.ico") {
      response.writeHead(204).end();
      return;
    }
    const solar = pathname.startsWith("/solar/");
    const filename = solar ? pathname.slice(7) : pathname.slice(1) || "index.html";
    if (!solar && !galaxyFiles.has(filename)) {
      response.writeHead(404).end();
      return;
    }
    const root = await realpath(solar ? solarRoot : galaxyRoot);
    const file = await realpath(resolve(root, filename));
    const withinRoot = relative(root, file);
    const type = mime[extname(file).toLowerCase()];
    if (!type || withinRoot === ".." || withinRoot.startsWith(".." + sep) || isAbsolute(withinRoot)) {
      response.writeHead(404).end();
      return;
    }
    const details = await stat(file);
    if (!details.isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      "Content-Type": type, "Content-Length": details.size, "X-Content-Type-Options": "nosniff",
    });
    if (request.method === "HEAD") response.end();
    else {
      const stream = createReadStream(file);
      stream.on("error", () => response.destroy());
      stream.pipe(response);
    }
  } catch (error) {
    response.writeHead(error instanceof URIError ? 400 : 404).end();
  }
});

// Bind only to loopback. The OS assigns a free port so multiple checkouts can run together.
server.listen(0, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${server.address().port}/`;
  console.log(url);
  if (!process.argv.includes("--open")) return;
  const opener = process.platform === "win32" ? "explorer.exe" : process.platform === "darwin" ? "open" : "xdg-open";
  const child = spawn(opener, [url], { stdio: "ignore", windowsHide: true });
  child.on("error", () => console.log("Open the URL above in your browser."));
});
