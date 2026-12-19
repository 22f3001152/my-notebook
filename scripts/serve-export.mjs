import http from "node:http";
import { promises as fs } from "node:fs";
import path from "node:path";
const root = path.resolve("out");
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".json": "application/json",
};
http
  .createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(
        new URL(req.url ?? "/", "http://localhost").pathname,
      );
      if (prefix && pathname !== prefix && !pathname.startsWith(`${prefix}/`))
        throw new Error("not mounted");
      const local = pathname.slice(prefix.length) || "/";
      if (
        local.split("/").some((s) => s === ".." || s.startsWith(".")) ||
        local.includes("\\")
      )
        throw new Error("unsafe path");
      let file = path.resolve(root, `.${local}`);
      if (!file.startsWith(`${root}/`) && file !== root)
        throw new Error("unsafe path");
      let info = await fs.stat(file);
      if (info.isDirectory()) {
        if (!pathname.endsWith("/")) {
          res.writeHead(308, {
            Location: `${pathname}/${new URL(req.url ?? "/", "http://localhost").search}`,
          });
          res.end();
          return;
        }
        file = path.join(file, "index.html");
        info = await fs.stat(file);
      }
      if (!info.isFile()) throw new Error("not a file");
      res.writeHead(200, {
        "Content-Type": types[path.extname(file)] ?? "application/octet-stream",
        "Cache-Control": "no-store",
      });
      res.end(req.method === "HEAD" ? undefined : await fs.readFile(file));
    } catch {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end(
        await fs
          .readFile(path.join(root, "404.html"))
          .catch(() => Buffer.from("Not found")),
      );
    }
  })
  .listen(4173, "127.0.0.1", () =>
    console.log(`Export served at http://127.0.0.1:4173${prefix}/`),
  );
