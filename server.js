// Minimal zero-dependency static file server for the birthday site.
const http = require("http")
const fs = require("fs")
const path = require("path")

const PORT = process.env.PORT || 3000
const ROOT = __dirname

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
}

const server = http.createServer((req, res) => {
  try {
    let urlPath = decodeURIComponent(req.url.split("?")[0])
    if (urlPath === "/") urlPath = "/index.html"

    // Prevent path traversal
    const safePath = path.normalize(path.join(ROOT, urlPath))
    if (!safePath.startsWith(ROOT)) {
      res.writeHead(403)
      res.end("Forbidden")
      return
    }

    fs.stat(safePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" })
        res.end("<h1>404 Not Found</h1>")
        return
      }

      const ext = path.extname(safePath).toLowerCase()
      const contentType = MIME[ext] || "application/octet-stream"

      // Support range requests for video/audio streaming
      const range = req.headers.range
      if (range && (ext === ".mp4" || ext === ".webm" || ext === ".mp3")) {
        const parts = range.replace(/bytes=/, "").split("-")
        const start = parseInt(parts[0], 10)
        const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1
        const chunkSize = end - start + 1
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${stats.size}`,
          "Accept-Ranges": "bytes",
          "Content-Length": chunkSize,
          "Content-Type": contentType,
        })
        fs.createReadStream(safePath, { start, end }).pipe(res)
        return
      }

      res.writeHead(200, { "Content-Type": contentType })
      fs.createReadStream(safePath).pipe(res)
    })
  } catch (e) {
    res.writeHead(500)
    res.end("Server error")
  }
})

server.listen(PORT, () => {
  console.log(`[v0] Birthday site running on http://localhost:${PORT}`)
})
