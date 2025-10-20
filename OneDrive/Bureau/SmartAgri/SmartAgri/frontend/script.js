const API = "http://localhost:5000";
let token = localStorage.getItem("token");
let chart;
let simulationInterval;
let audioCtx;
let alertLog = [];

// ---------- Gestion affichage ----------
function show(section) {
  document.getElementById("auth-section").classList.add("hidden");
  document.getElementById("dashboard").classList.add("hidden");
  document.getElementById(section).classList.remove("hidden");
}

if (token) {
  show("dashboard");
  loadFields();
}

// ---------- AUTH ----------
async function register() {
  const name = document.getElementById("registerName").value;
  const email = document.getElementById("registerEmail").value;
  const password = document.getElementById("registerPassword").value;

  const res = await fetch(`${API}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  if (res.ok) alert("✅ Compte créé ! Connectez-vous.");
  else alert("❌ Erreur lors de l'inscription.");
}

async function login() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (data.token) {
    token = data.token;
    localStorage.setItem("token", token);
    show("dashboard");
    loadFields();
  } else alert("❌ Identifiants invalides");
}

function logout() {
  localStorage.removeItem("token");
  token = null;
  clearInterval(simulationInterval);
  show("auth-section");
}

// ---------- PARCELLES ----------
async function createField() {
  const name = document.getElementById("fieldName").value;
  const crop = document.getElementById("cropType").value;
  const location = document.getElementById("address").value;

  await fetch(`${API}/fields`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name, crop, location }),
  });

  loadFields();
}

async function loadFields() {
  const res = await fetch(`${API}/fields`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const fields = await res.json();
  const container = document.getElementById("fields");
  container.innerHTML = "";

  fields.forEach(f => {
    container.innerHTML += `
      <div class="col-md-4">
        <div class="card border-success shadow-sm field-card" id="field-${f._id}">
          <div class="card-body">
            <h5 class="card-title">${f.name}</h5>
            <p class="card-text">
              🌿 Culture : ${f.crop}<br>
              📍 Adresse : ${f.location || "—"}<br>
              🆔 <code>${f._id}</code>
            </p>
          </div>
        </div>
      </div>`;
  });
}

// ---------- CAPTEURS ----------
async function sendData() {
  const fieldId = document.getElementById("sensorFieldId").value;
  const type = document.getElementById("sensorType").value;
  const value = parseFloat(document.getElementById("sensorValue").value);

  await fetch(`${API}/sensors`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}` 
    },
    body: JSON.stringify({ fieldId, type, name: type, value }),
  });

  alert("📡 Donnée envoyée !");
}

// ---------- AFFICHAGE DES DONNÉES ----------
async function getData() {
  const fieldId = document.getElementById("queryFieldId").value;
  if (!fieldId) return alert("Entrez un ID de parcelle");

  const res = await fetch(`${API}/sensors`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const sensors = await res.json();
  const tempData = sensors.filter(s => s.field === fieldId && s.type === "temperature");
  const humData = sensors.filter(s => s.field === fieldId && s.type === "humidity");

  const labels = tempData.map(d => new Date(d.createdAt).toLocaleTimeString());

  if (chart) chart.destroy();
  const ctx = document.getElementById("sensorChart");

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        { label: "🌡 Température", data: tempData.map(d => d.value), borderColor: "#d32f2f", tension: 0.3 },
        { label: "💧 Humidité", data: humData.map(d => d.value), borderColor: "#0288d1", tension: 0.3 },
      ]
    },
    options: {
      animation: false,
      scales: { y: { beginAtZero: true } },
    },
  });

  const lastTemp = tempData[tempData.length - 1]?.value;
  const lastHum = humData[humData.length - 1]?.value;
  checkAlerts(fieldId, lastTemp, lastHum);
}

// ---------- ALERTES ----------
function checkAlerts(fieldId, temp, hum) {
  const card = document.getElementById(`field-${fieldId}`);
  if (!card) return;
  card.classList.remove("alert-hot", "alert-dry");

  if (temp > 30) {
    card.classList.add("alert-hot");
    playBeep(800);
    showAlert(`🔥 Température élevée (${temp.toFixed(1)}°C)`);
  } else if (hum < 45) {
    card.classList.add("alert-dry");
    playBeep(400);
    showAlert(`💧 Humidité faible (${hum.toFixed(1)}%)`);
  }
}

function showAlert(message) {
  const alertBox = document.createElement("div");
  alertBox.className =
    "alert alert-danger position-fixed top-0 start-50 translate-middle-x mt-3 shadow";
  alertBox.textContent = message;
  document.body.appendChild(alertBox);
  setTimeout(() => alertBox.remove(), 4000);
}

function playBeep(freq = 600) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.3);
  } catch (e) { console.log("Audio non supporté", e); }
}

// ---------- SIMULATION ----------
function startSimulation() {
  const fieldId = document.getElementById("queryFieldId").value.trim();
  if (!fieldId) return alert("⚠️ Entrez l’ID d’une parcelle pour la simulation !");

  clearInterval(simulationInterval);
  getData();
  alert("▶️ Simulation démarrée !");

  simulationInterval = setInterval(async () => {
    const temp = 20 + Math.random() * 15;
    const hum = 40 + Math.random() * 50;

    try {
      await fetch(`${API}/sensors`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ fieldId, type: "temperature", name: "Température", value: temp }),
      });

      await fetch(`${API}/sensors`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ fieldId, type: "humidity", name: "Humidité", value: hum }),
      });

      await getData();
    } catch (error) { console.error("Erreur simulation :", error); }
  }, 5000);
}

function stopSimulation() {
  clearInterval(simulationInterval);
  alert("🛑 Simulation arrêtée.");
}
