const navItems = [
  { id: "dashboard", label: "Übersicht", icon: "Ü", title: "Übersicht" },
  { id: "path", label: "Gesundheitspfad", icon: "P", title: "Mein Gesundheitspfad" },
  { id: "courses", label: "Kurse", icon: "K", title: "Meine Präventionskurse" },
  { id: "week", label: "Wochenplan", icon: "W", title: "Mein Wochenplan" },
  { id: "coach", label: "Jan fragen", icon: "J", title: "Jan fragen" },
  { id: "certificates", label: "Bescheinigungen", icon: "B", title: "Bescheinigungen" },
  { id: "progress", label: "Fortschritt", icon: "S", title: "Fortschritt & Selbstständigkeit" },
  { id: "library", label: "Bibliothek", icon: "V", title: "Bibliothek" },
];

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

const courses = [
  {
    title: "Stark und sicher im Alltag 60+",
    field: "Bewegungsgewohnheiten",
    status: "Hauptkurs",
    color: "",
    progress: 38,
    copy: "8 Wochen, 8 Einheiten, Kraft, Balance, Mobilität und Fallprävention für zuhause.",
  },
  {
    title: "Rücken, Nacken und Beweglichkeit 60+",
    field: "Beweglichkeit",
    status: "Nächster Kurs",
    color: "blue",
    progress: 0,
    copy: "Ruhige Routinen für Nacken, Rücken, Hüften, Haltung und alltagstaugliche Entlastung.",
  },
  {
    title: "Stress, Schlaf und Ressourcen im Alter",
    field: "Salutogenese",
    status: "Konzept",
    color: "amber",
    progress: 0,
    copy: "Atmung, Schlaf, Routinen, soziale Verbindung und persönliche Ressourcen stärken.",
  },
];

const certificates = [
  { title: "Teilnahmebescheinigung", meta: "Stark und sicher im Alltag 60+", ready: true },
  { title: "Rechnung / Zahlungsnachweis", meta: "Kursgebühr 169 EUR", ready: true },
  { title: "Kursdaten und Zertifizierungsreferenz", meta: "§20 SGB V, sobald zertifiziert", ready: false },
  { title: "Einreichhinweise Krankenkasse", meta: "Schritt-für-Schritt Dokument", ready: true },
];

const library = [
  { title: "Nacken ruhig mobilisieren", category: "Nacken", time: "9 Min", tone: "blue" },
  { title: "Starker Stand am Stuhl", category: "Kraft", time: "16 Min", tone: "" },
  { title: "Balance im Flur", category: "Balance", time: "12 Min", tone: "amber" },
  { title: "Rücken entlasten im Alltag", category: "Rücken", time: "11 Min", tone: "rose" },
  { title: "Protein und Kraft im Alter", category: "Ernährung", time: "8 Min", tone: "blue" },
  { title: "Atmung vor dem Schlafen", category: "Schlaf", time: "7 Min", tone: "amber" },
];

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
  view: "dashboard",
  pathResult: "Stark und sicher im Alltag 60+ · Einstieg mit Kraft und Balance, 3 kurze Routinen pro Woche.",
};

const nav = document.querySelector("#main-nav");
const root = document.querySelector("#view-root");
const title = document.querySelector("#view-title");
const toast = document.querySelector("#toast");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.setTimeout(() => toast.classList.remove("visible"), 2200);
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Aktion fehlgeschlagen." }));
    throw new Error(error.error || "Aktion fehlgeschlagen.");
  }
  return response.json();
}

async function loadDemoState() {
  try {
    const data = await api("/api/state");
    weeklyPlan.splice(0, weeklyPlan.length, ...data.weeklyPlan);
    courseUnits.splice(0, courseUnits.length, ...data.courseUnits);
    messages.splice(0, messages.length, ...data.messages);
    state.pathResult = data.pathResult;
  } catch (error) {
    showToast("Demo-Daten konnten nicht geladen werden.");
  }
}

function progressPercent(items) {
  return Math.round((items.filter((item) => item.done).length / items.length) * 100);
}

function updateStats() {
  document.querySelector("#weekly-score").textContent = `${progressPercent(weeklyPlan)}%`;
  document.querySelector("#course-score").textContent = `${courseUnits.filter((unit) => unit.done).length}/8`;
  document.querySelector("#independence-score").textContent = String(
    60 + Math.round(progressPercent(weeklyPlan) * 0.2) + courseUnits.filter((unit) => unit.done).length,
  );
}

function renderNav() {
  nav.innerHTML = navItems
    .map(
      (item) => `
        <button class="nav-item" type="button" data-view="${item.id}" aria-current="${state.view === item.id ? "page" : "false"}">
          <span class="nav-icon" aria-hidden="true">${item.icon}</span>
          <span>${item.label}</span>
        </button>
      `,
    )
    .join("");
}

function weeklyItemTemplate(item) {
  return `
    <label class="weekly-item">
      <input type="checkbox" data-weekly="${item.id}" ${item.done ? "checked" : ""} />
      <span>
        <span class="item-title">${item.title}</span>
        <span class="item-meta">${item.meta}</span>
      </span>
      <span class="pill">${item.done ? "Erledigt" : "Offen"}</span>
    </label>
  `;
}

function unitTemplate(unit) {
  return `
    <label class="unit-row">
      <input type="checkbox" data-unit="${unit.id}" ${unit.done ? "checked" : ""} />
      <span>
        <span class="item-title">${unit.title}</span>
        <span class="item-meta">${unit.meta}</span>
      </span>
      <span class="pill ${unit.done ? "" : "blue"}">${unit.done ? "Bestätigt" : "Starten"}</span>
    </label>
  `;
}

function renderDashboard() {
  root.innerHTML = `
    <div class="dashboard-grid">
      <section class="panel hero-panel">
        <div>
          <p class="card-kicker">Heute</p>
          <h2>Stark bleiben. Sicher bewegen. Selbstständig leben.</h2>
          <p class="lead">
            Ihr Startpfad kombiniert Kraft, Balance und Beweglichkeit mit persönlicher Begleitung.
            Zertifizierte Kurse können mit Teilnahmebescheinigung für die Krankenkasse dokumentiert werden.
          </p>
          <div class="metric-row">
            <div class="metric"><strong>3</strong><p class="metric-label">aktive Kurse</p></div>
            <div class="metric"><strong>5</strong><p class="metric-label">Wochenaktionen</p></div>
            <div class="metric"><strong>1</strong><p class="metric-label">Antwort vom Kursteam</p></div>
          </div>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <img src="assets/movement-path.svg" alt="" />
        </div>
      </section>

      <section class="panel">
        <h2>Diese Woche</h2>
        <div class="progress-bar" style="--progress: ${progressPercent(weeklyPlan)}%"><span></span></div>
        <div class="unit-list">${weeklyPlan.slice(0, 3).map(weeklyItemTemplate).join("")}</div>
      </section>
    </div>
  `;
}

function renderPath() {
  root.innerHTML = `
    <div class="two-column">
      <section class="panel">
        <h2>Mein Gesundheitspfad</h2>
        <form id="path-form" class="form-grid">
          <label>Alter
            <input name="age" type="number" min="55" max="100" value="67" />
          </label>
          <label>Mobilität
            <select name="mobility">
              <option>Ich bewege mich regelmäßig</option>
              <option selected>Ich möchte wieder sicherer werden</option>
              <option>Ich brauche sehr sanfte Einstiege</option>
            </select>
          </label>
          <label>Schwerpunkt
            <select name="goal">
              <option selected>Sicherer aufstehen und gehen</option>
              <option>Rücken und Nacken entlasten</option>
              <option>Stress und Schlaf stabilisieren</option>
              <option>Kraft und Ernährung verbessern</option>
            </select>
          </label>
          <label>Ausrüstung
            <select name="equipment">
              <option selected>Stuhl und Matte</option>
              <option>Theraband</option>
              <option>Keine Ausrüstung</option>
            </select>
          </label>
          <label class="full-width">Medizinische Hinweise
            <textarea name="redflags">Keine akuten Beschwerden. Knie manchmal unsicher bei Treppen.</textarea>
          </label>
          <button class="primary-action" type="submit">Pfad aktualisieren</button>
        </form>
        <div class="result-box" id="path-result">
          <strong>Empfohlener Startpfad</strong>
          ${escapeHtml(state.pathResult)}
        </div>
      </section>

      <section class="panel">
        <h2>Drei Säulen</h2>
        <div class="unit-list">
          <article class="metric"><strong>Verstehen</strong><p class="metric-label">Warum Kraft, Schlaf, Balance und Essen zählen.</p></article>
          <article class="metric"><strong>Handhaben</strong><p class="metric-label">Routinen, die zuhause realistisch bleiben.</p></article>
          <article class="metric"><strong>Bedeutsamkeit</strong><p class="metric-label">Selbstständigkeit, Familie, Reisen und Alltag.</p></article>
        </div>
      </section>
    </div>
  `;
}

function renderCourses() {
  root.innerHTML = `
    <section class="course-grid">
      ${courses
        .map(
          (course) => `
          <article class="card course-card">
            <header>
              <div>
                <p class="card-kicker">${course.field}</p>
                <h3>${course.title}</h3>
              </div>
              <span class="pill ${course.color}">${course.status}</span>
            </header>
            <p class="lead">${course.copy}</p>
            <div class="progress-bar" style="--progress: ${course.progress}%"><span></span></div>
            <button class="secondary-action" type="button">Kurs anzeigen</button>
          </article>
        `,
        )
        .join("")}
    </section>

    <section class="panel" style="margin-top:16px">
      <h2>Stark und sicher im Alltag 60+</h2>
      <div class="unit-list">${courseUnits.map(unitTemplate).join("")}</div>
    </section>
  `;
}

function renderWeek() {
  root.innerHTML = `
    <section class="two-column">
      <div class="panel">
        <h2>Mein Wochenplan</h2>
        <div class="unit-list">${weeklyPlan.map(weeklyItemTemplate).join("")}</div>
      </div>
      <aside class="panel">
        <h2>Wochenrhythmus</h2>
        <div class="metric-row">
          <div class="metric"><strong>2x</strong><p class="metric-label">Kraft</p></div>
          <div class="metric"><strong>1x</strong><p class="metric-label">Balance</p></div>
          <div class="metric"><strong>1x</strong><p class="metric-label">Mobilität</p></div>
        </div>
        <p class="lead">Kurze Einheiten, klare Wiederholung, kein Leistungsdruck.</p>
      </aside>
    </section>
  `;
}

function renderCoach() {
  root.innerHTML = `
    <section class="two-column">
      <div class="panel">
        <h2>Jan fragen</h2>
        <div class="message-list" id="message-list">
          ${messages
            .map(
              (message) => `
                <article class="message-row">
                  <span class="avatar">${message.author.slice(0, 1)}</span>
                  <div>
                    <p class="item-title">${escapeHtml(message.author)}</p>
                    <p class="item-meta">${escapeHtml(message.text)}</p>
                  </div>
                </article>
              `,
            )
            .join("")}
        </div>
        <form id="coach-form">
          <label>Nachricht
            <textarea name="message">Ich möchte meine Treppen-Übung prüfen lassen.</textarea>
          </label>
          <button class="primary-action" type="submit" style="margin-top:10px">Senden</button>
        </form>
      </div>
      <aside class="panel">
        <h2>Begleitung</h2>
        <div class="unit-list">
          <article class="metric"><strong>Fragerunde</strong><p class="metric-label">Jeden Mittwoch, 18:00 Uhr.</p></article>
          <article class="metric"><strong>Einzelgespräch</strong><p class="metric-label">Optionaler monatlicher Termin.</p></article>
          <article class="metric"><strong>Hinweis</strong><p class="metric-label">Begleitung und Motivation, keine medizinische Diagnose.</p></article>
        </div>
      </aside>
    </section>
  `;
}

function downloadCertificate(title) {
  window.location.href = `/api/certificates/${encodeURIComponent(title)}`;
}

function renderCertificates() {
  root.innerHTML = `
    <section class="panel">
      <h2>Bescheinigungen</h2>
      <p class="lead">
        Bei zertifizierten Kursen nach §20 SGB V können gesetzliche Krankenkassen die Kosten anteilig
        oder vollständig erstatten. Die genaue Erstattung hängt von der Krankenkasse ab.
      </p>
      <div class="certificate-grid">
        ${certificates
          .map(
            (certificate) => `
              <article class="certificate-row">
                <span class="nav-icon" aria-hidden="true">${certificate.ready ? "✓" : "…"}</span>
                <span>
                  <span class="item-title">${certificate.title}</span>
                  <span class="item-meta">${certificate.meta}</span>
                </span>
                <button class="${certificate.ready ? "secondary-action" : "quiet-action"}" type="button" data-certificate="${certificate.title}" ${
                  certificate.ready ? "" : "disabled"
                }>${certificate.ready ? "Herunterladen" : "Wartet"}</button>
              </article>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderProgress() {
  root.innerHTML = `
    <section class="panel">
      <h2>Fortschritt & Selbstständigkeit</h2>
      <div class="metric-row">
        <div class="metric"><strong>78%</strong><p class="metric-label">Sicherheit beim Aufstehen</p></div>
        <div class="metric"><strong>64%</strong><p class="metric-label">Sicherheit auf Treppen</p></div>
        <div class="metric"><strong>${progressPercent(weeklyPlan)}%</strong><p class="metric-label">Regelmäßigkeit pro Woche</p></div>
      </div>
      <div class="unit-list">
        <article class="unit-row"><span class="nav-icon">1</span><span><span class="item-title">Balanceübung abgeschlossen</span><span class="item-meta">2 Einheiten in den letzten 7 Tagen</span></span><span class="pill">Gut</span></article>
        <article class="unit-row"><span class="nav-icon">2</span><span><span class="item-title">Beweglichkeitsroutine erledigt</span><span class="item-meta">Nächste Routine offen</span></span><span class="pill amber">Dran bleiben</span></article>
        <article class="unit-row"><span class="nav-icon">3</span><span><span class="item-title">Kraft im Alltag</span><span class="item-meta">Aufstehen, Tragen, Treppen</span></span><span class="pill blue">Aufbau</span></article>
      </div>
    </section>
  `;
}

function renderLibrary(filter = "Alle") {
  const filtered = filter === "Alle" ? library : library.filter((item) => item.category === filter);
  const categories = ["Alle", ...new Set(library.map((item) => item.category))];
  root.innerHTML = `
    <section class="panel">
      <div class="library-toolbar">
        <h2>Bibliothek</h2>
        <select id="library-filter" aria-label="Kategorie">
          ${categories.map((category) => `<option ${category === filter ? "selected" : ""}>${category}</option>`).join("")}
        </select>
      </div>
      <div class="library-grid">
        ${filtered
          .map(
            (item) => `
              <article class="card library-card">
                <header>
                  <div>
                    <p class="card-kicker">${item.category}</p>
                    <h3>${item.title}</h3>
                  </div>
                  <span class="pill ${item.tone}">${item.time}</span>
                </header>
                <div class="progress-bar" style="--progress: 0%"><span></span></div>
                <button class="secondary-action" type="button">Video starten</button>
              </article>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

const renderers = {
  dashboard: renderDashboard,
  path: renderPath,
  courses: renderCourses,
  week: renderWeek,
  coach: renderCoach,
  certificates: renderCertificates,
  progress: renderProgress,
  library: renderLibrary,
};

function setView(view) {
  state.view = view;
  title.textContent = navItems.find((item) => item.id === view)?.title || "Übersicht";
  renderNav();
  renderers[view]();
  updateStats();
}

document.addEventListener("click", async (event) => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) {
    setView(viewButton.dataset.view);
    return;
  }

  const certificateButton = event.target.closest("[data-certificate]");
  if (certificateButton) {
    downloadCertificate(certificateButton.dataset.certificate);
    showToast("Dokument wird heruntergeladen.");
  }
});

document.addEventListener("change", async (event) => {
  const weeklyInput = event.target.closest("[data-weekly]");
  if (weeklyInput) {
    const item = weeklyPlan.find((entry) => entry.id === weeklyInput.dataset.weekly);
    item.done = weeklyInput.checked;
    try {
      await api(`/api/weekly/${encodeURIComponent(item.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ done: item.done }),
      });
      setView(state.view);
    } catch (error) {
      item.done = !item.done;
      setView(state.view);
      showToast(error.message);
    }
    return;
  }

  const unitInput = event.target.closest("[data-unit]");
  if (unitInput) {
    const item = courseUnits.find((entry) => entry.id === unitInput.dataset.unit);
    item.done = unitInput.checked;
    try {
      await api(`/api/units/${encodeURIComponent(item.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ done: item.done }),
      });
      setView(state.view);
    } catch (error) {
      item.done = !item.done;
      setView(state.view);
      showToast(error.message);
    }
    return;
  }

  if (event.target.id === "library-filter") {
    renderLibrary(event.target.value);
  }
});

document.addEventListener("submit", async (event) => {
  if (event.target.id === "path-form") {
    event.preventDefault();
    const form = new FormData(event.target);
    const goal = form.get("goal");
    const age = form.get("age");
    try {
      const data = await api("/api/path", {
        method: "POST",
        body: JSON.stringify({ goal, age }),
      });
      state.pathResult = data.pathResult;
      document.querySelector("#path-result").innerHTML = `<strong>Empfohlener Startpfad</strong>${escapeHtml(state.pathResult)}`;
      showToast("Startpfad aktualisiert.");
    } catch (error) {
      showToast(error.message);
    }
  }

  if (event.target.id === "coach-form") {
    event.preventDefault();
    const form = new FormData(event.target);
    try {
      const data = await api("/api/messages", {
        method: "POST",
        body: JSON.stringify({ message: form.get("message") }),
      });
      messages.splice(0, messages.length, ...data.messages);
      setView("coach");
      showToast("Nachricht gesendet.");
    } catch (error) {
      showToast(error.message);
    }
  }
});

document.querySelector("#reminder-button").addEventListener("click", async () => {
  try {
    const data = await api("/api/reminders", { method: "POST" });
    showToast(data.message);
  } catch (error) {
    showToast(error.message);
  }
});

async function init() {
  await loadDemoState();
  setView("dashboard");
}

init();
