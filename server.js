const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const port = process.env.PORT || 3000;

const weeklyPlan = [
  { id: "strength-a", title: "Kraft: Beine und Aufstehen", meta: "25 Minuten", done: true },
  { id: "balance", title: "Balance: sicher stehen", meta: "14 Minuten", done: true },
  { id: "mobility", title: "Beweglichkeit: Hüfte und Rücken", meta: "18 Minuten", done: false },
  { id: "education", title: "Lektion: Kraft und Selbstständigkeit", meta: "12 Minuten", done: false },
  { id: "strength-b", title: "Kraft: Tragen und Treppen", meta: "22 Minuten", done: false },
];

const courseUnits = [
  "Altern, Kraft und Unabhängigkeit verstehen",
  "Sichere Bewegungsgrundlagen",
  "Beine, Standfestigkeit und Aufstehen",
  "Balance und Gangstabilität",
  "Rücken, Hüfte und Haltung",
  "Tragen, Heben und Treppen",
  "Mobilität und Faszien",
  "Persönlicher Weiterführungsplan",
].map((title, index) => ({
  id: `unit-${index + 1}`,
  title,
  meta: `Einheit ${index + 1} · 60 Minuten`,
  done: index < 3,
}));

const messages = [
  {
    author: "Jan",
    text: "Guter Start. Achte diese Woche besonders darauf, beim Aufstehen beide Füße stabil unter den Knien zu haben.",
  },
  {
    author: "Sie",
    text: "Die Balance-Übung klappt besser, wenn ich mich am Tisch orientiere.",
  },
];

const state = {
  pathResult: "Stark und sicher im Alltag 60+ · Einstieg mit Kraft und Balance, 3 kurze Routinen pro Woche.",
  reminder: "Erinnerung für Mittwoch 18:00 Uhr ist aktiv.",
};

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function sendJson(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(data));
}

function sendText(response, status, text, headers = {}) {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8", ...headers });
  response.end(text);
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 100_000) {
        request.destroy();
        reject(new Error("Request body too large"));
      }
    });
    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function safeFilePath(urlPath) {
  const requestedPath = urlPath === "/" ? "/index.html" : urlPath;
  const filePath = path.normalize(path.join(root, requestedPath));
  return filePath.startsWith(root) ? filePath : null;
}

function slug(value) {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function handleApi(request, response, url) {
  if (request.method === "GET" && url.pathname === "/api/health") {
    sendJson(response, 200, { ok: true });
    return true;
  }

  if (request.method === "GET" && url.pathname === "/api/state") {
    sendJson(response, 200, { weeklyPlan, courseUnits, messages, ...state });
    return true;
  }

  if (request.method === "PATCH" && url.pathname.startsWith("/api/weekly/")) {
    const id = decodeURIComponent(url.pathname.replace("/api/weekly/", ""));
    const item = weeklyPlan.find((entry) => entry.id === id);
    if (!item) {
      sendJson(response, 404, { error: "Wochenaktion nicht gefunden." });
      return true;
    }
    const body = await readBody(request);
    item.done = Boolean(body.done);
    sendJson(response, 200, item);
    return true;
  }

  if (request.method === "PATCH" && url.pathname.startsWith("/api/units/")) {
    const id = decodeURIComponent(url.pathname.replace("/api/units/", ""));
    const item = courseUnits.find((entry) => entry.id === id);
    if (!item) {
      sendJson(response, 404, { error: "Kurseinheit nicht gefunden." });
      return true;
    }
    const body = await readBody(request);
    item.done = Boolean(body.done);
    sendJson(response, 200, item);
    return true;
  }

  if (request.method === "POST" && url.pathname === "/api/path") {
    const body = await readBody(request);
    const goal = body.goal || "Sicherer aufstehen und gehen";
    const age = body.age || "60+";
    state.pathResult = `${goal} · Einstieg mit ${age} Jahren, kurzen Einheiten und Rückmeldung durch Jan nach Woche 1.`;
    sendJson(response, 200, { pathResult: state.pathResult });
    return true;
  }

  if (request.method === "POST" && url.pathname === "/api/messages") {
    const body = await readBody(request);
    const text = String(body.message || "").trim();
    if (!text) {
      sendJson(response, 400, { error: "Nachricht darf nicht leer sein." });
      return true;
    }
    const message = { author: "Sie", text };
    messages.push(message);
    sendJson(response, 201, { message, messages });
    return true;
  }

  if (request.method === "POST" && url.pathname === "/api/reminders") {
    sendJson(response, 200, { message: state.reminder });
    return true;
  }

  if (request.method === "GET" && url.pathname.startsWith("/api/certificates/")) {
    const title = decodeURIComponent(url.pathname.replace("/api/certificates/", ""));
    const content = [
      "StarkBleiben",
      title,
      "Kurs: Stark und sicher im Alltag 60+",
      "Hinweis: Erstattung ist abhängig von Zertifizierung und Krankenkasse.",
      "Teilnehmerstatus: Beispielansicht",
    ].join("\n");
    sendText(response, 200, content, {
      "Content-Disposition": `attachment; filename="${slug(title)}.txt"`,
    });
    return true;
  }

  return false;
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  try {
    if (url.pathname.startsWith("/api/")) {
      const handled = await handleApi(request, response, url);
      if (!handled) {
        sendJson(response, 404, { error: "API-Endpunkt nicht gefunden." });
      }
      return;
    }

    const filePath = safeFilePath(url.pathname);
    if (!filePath) {
      sendText(response, 403, "Nicht erlaubt.");
      return;
    }

    fs.readFile(filePath, (error, data) => {
      if (error) {
        sendText(response, error.code === "ENOENT" ? 404 : 500, "Datei nicht gefunden.");
        return;
      }
      response.writeHead(200, {
        "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream",
      });
      response.end(data);
    });
  } catch (error) {
    sendJson(response, 500, { error: "Serverfehler.", detail: error.message });
  }
});

server.listen(port, () => {
  console.log(`StarkBleiben läuft auf Port ${port}`);
});
