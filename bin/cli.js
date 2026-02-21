#!/usr/bin/env node

const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const DEFAULT_PORT = 4173;
const GRAPH_ENDPOINT = "/__nestjs-graph";

// Parse arguments
const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h") || args.length === 0) {
  console.log(`
  \x1b[32m╔═══════════════════════════════════════════════════════════╗
  ║           NestJS Graph Visualizer                         ║
  ╚═══════════════════════════════════════════════════════════╝\x1b[0m

  \x1b[1mUsage:\x1b[0m
    npx nestjs-visualized <nestjs-app-url> [options]

  \x1b[1mExamples:\x1b[0m
    npx nestjs-visualized http://localhost:3000
    npx nestjs-visualized http://localhost:3000 --port 5000

  \x1b[1mOptions:\x1b[0m
    --port, -p <port>    Port for the visualizer (default: ${DEFAULT_PORT})
    --help, -h           Show this help message

  \x1b[1mSetup (in your NestJS app):\x1b[0m

    1. Enable snapshot mode and add the graph endpoint:

    \x1b[36m// main.ts
    import { NestFactory } from '@nestjs/core';
    import { SerializedGraph } from '@nestjs/core/inspector';
    import { AppModule } from './app.module';

    async function bootstrap() {
      const app = await NestFactory.create(AppModule, {
        snapshot: true,  // Enable graph snapshot
      });

      // Expose graph endpoint for the visualizer
      const httpAdapter = app.getHttpAdapter();
      httpAdapter.get('/__nestjs-graph', (req, res) => {
        const graph = app.get(SerializedGraph);
        res.json(JSON.parse(graph.toString()));
      });

      await app.listen(3000);
    }
    bootstrap();\x1b[0m

    2. Run your NestJS app, then run:
       \x1b[33mnpx nestjs-visualized http://localhost:3000\x1b[0m
`);
  process.exit(0);
}

// Parse port option
let port = DEFAULT_PORT;
const portIndex = args.findIndex((a) => a === "--port" || a === "-p");
if (portIndex !== -1 && args[portIndex + 1]) {
  port = parseInt(args[portIndex + 1], 10);
  if (isNaN(port)) {
    console.error("\x1b[31mError: Invalid port number\x1b[0m");
    process.exit(1);
  }
}

// Get target URL
const targetUrl = args.find(
  (a) => !a.startsWith("-") && (portIndex === -1 || a !== args[portIndex + 1])
);
if (!targetUrl) {
  console.error("\x1b[31mError: Please provide the NestJS app URL\x1b[0m");
  console.log("Run with --help for usage information");
  process.exit(1);
}

// Normalize URL
let baseUrl = targetUrl;
if (!baseUrl.startsWith("http://") && !baseUrl.startsWith("https://")) {
  baseUrl = "http://" + baseUrl;
}
baseUrl = baseUrl.replace(/\/$/, "");

const graphUrl = baseUrl + GRAPH_ENDPOINT;

console.log(`\x1b[32m
╔═══════════════════════════════════════════════════════════╗
║           NestJS Graph Visualizer                         ║
╚═══════════════════════════════════════════════════════════╝\x1b[0m
`);
console.log(`\x1b[36m→\x1b[0m Fetching graph from: ${graphUrl}`);

// Fetch the graph
function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith("https") ? https : http;
    const req = client.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return fetchUrl(res.headers.location).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => resolve(data));
    });
    req.on("error", reject);
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error("Request timeout"));
    });
  });
}

async function main() {
  let graphData;

  try {
    const response = await fetchUrl(graphUrl);
    graphData = JSON.parse(response);
    console.log(`\x1b[32m✓\x1b[0m Graph fetched successfully (${Object.keys(graphData.nodes || {}).length} nodes)`);
  } catch (error) {
    console.error(`\n\x1b[31m✗ Failed to fetch graph from ${graphUrl}\x1b[0m`);
    console.error(`  ${error.message}\n`);
    console.log(`\x1b[33mMake sure your NestJS app:\x1b[0m`);
    console.log(`  1. Is running at ${baseUrl}`);
    console.log(`  2. Has the /__nestjs-graph endpoint exposed`);
    console.log(`\nRun \x1b[36mnpx nestjs-visualized --help\x1b[0m for setup instructions\n`);
    process.exit(1);
  }

  // Find the dist directory
  const distDir = path.join(__dirname, "..", "out");

  if (!fs.existsSync(distDir)) {
    console.error("\x1b[31m✗ Build files not found. The package may not be properly installed.\x1b[0m");
    process.exit(1);
  }

  // MIME types
  const mimeTypes = {
    ".html": "text/html",
    ".js": "application/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
  };

  // Create server
  const server = http.createServer((req, res) => {
    // CORS headers - restrict to localhost origins
    const origin = req.headers.origin || "";
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
    }
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

    // Serve the graph data
    if (req.url === "/api/graph") {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(graphData));
      return;
    }

    // Serve static files
    let filePath = req.url.split("?")[0];
    if (filePath === "/") filePath = "/index.html";
    if (filePath === "/graph") filePath = "/graph.html";

    const fullPath = path.resolve(distDir, "." + filePath);

    // Prevent path traversal
    if (!fullPath.startsWith(distDir + path.sep) && fullPath !== distDir) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    // Try with .html extension if not found
    let actualPath = fullPath;
    if (!fs.existsSync(actualPath) && !path.extname(actualPath)) {
      actualPath = fullPath + ".html";
    }

    if (!fs.existsSync(actualPath)) {
      // Fallback to index for SPA routing
      actualPath = path.join(distDir, "index.html");
    }

    const ext = path.extname(actualPath);
    const contentType = mimeTypes[ext] || "application/octet-stream";

    fs.readFile(actualPath, (err, content) => {
      if (err) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      res.setHeader("Content-Type", contentType);
      res.end(content);
    });
  });

  server.listen(port, () => {
    const url = `http://localhost:${port}/graph?source=api`;
    console.log(`\x1b[32m✓\x1b[0m Visualizer running at: \x1b[36m${url}\x1b[0m`);
    console.log(`\n\x1b[90mPress Ctrl+C to stop\x1b[0m\n`);

    // Open browser
    const openCommand =
      process.platform === "darwin"
        ? "open"
        : process.platform === "win32"
        ? "start"
        : "xdg-open";

    exec(`${openCommand} "${url}"`, (err) => {
      if (err) {
        console.log(`\x1b[33m→\x1b[0m Open your browser to: ${url}`);
      }
    });
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`\x1b[31m✗ Port ${port} is already in use\x1b[0m`);
      console.log(`  Try: npx nestjs-visualized ${targetUrl} --port ${port + 1}`);
    } else {
      console.error(`\x1b[31m✗ Server error: ${err.message}\x1b[0m`);
    }
    process.exit(1);
  });
}

main();
