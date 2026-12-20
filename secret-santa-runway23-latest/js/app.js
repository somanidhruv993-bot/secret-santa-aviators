const CREW = [
  { name: "Rachel", slug: "rachel" },
  { name: "Meet Langaliya", slug: "meet-langaliya" },
  { name: "Mitva", slug: "mitva" },
  { name: "Rachna", slug: "rachna" },
  { name: "Meet Patel", slug: "meet-patel" },
  { name: "Neha Bhadra", slug: "neha-bhadra" },
  { name: "Dhruval", slug: "dhruval" },
  { name: "Arjun", slug: "arjun" },
  { name: "Dax", slug: "dax" },
  { name: "Divyansh", slug: "divyansh" },
  { name: "Sur", slug: "sur" },
  { name: "Devang", slug: "devang" },
  { name: "Mukul", slug: "mukul" }
];

const DRAW_KEY = "rwy23_secret_santa_draw_v1";
const PHOTO_KEY = "rwy23_secret_santa_photos_v1";
let soundOn = true;
let audioCtx = null;

const crewSelect = document.getElementById("crewSelect");
const santaAudio = document.getElementById("santaAudio");
const audioToggle = document.getElementById("audioToggle");
const introScreen = document.getElementById("introScreen");
const selectScreen = document.getElementById("selectScreen");
const revealModal = document.getElementById("revealModal");
const adminDrawer = document.getElementById("adminDrawer");

CREW.forEach(p => {
  const opt = document.createElement("option");
  opt.value = p.name;
  opt.textContent = p.name;
  crewSelect.appendChild(opt);
});

function unlockAudio() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx && !audioCtx) audioCtx = new Ctx();
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  } catch (e) {}
}

function playSynthLaugh() {
  unlockAudio();
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  [165, 185, 208].forEach((freq, i) => {
    const t = now + i * 0.34;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.24, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  });
}

function playSound() {
  if (!soundOn) return;
  unlockAudio();
  try {
    santaAudio.currentTime = 0;
    const p = santaAudio.play();
    if (p && p.catch) p.catch(() => playSynthLaugh());
  } catch (e) {
    playSynthLaugh();
  }
}

function getAssignments() {
  try {
    const saved = localStorage.getItem(DRAW_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  const names = CREW.map(p => p.name);
  let rec = [...names];
  for (let a = 0; a < 200; a++) {
    for (let i = rec.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rec[i], rec[j]] = [rec[j], rec[i]];
    }
    if (names.every((n, i) => n !== rec[i])) break;
  }
  const map = {};
  names.forEach((n, i) => { map[n] = rec[i] === n ? names[(i + 1) % names.length] : rec[i]; });
  try { localStorage.setItem(DRAW_KEY, JSON.stringify(map)); } catch (e) {}
  return map;
}

function getSavedPhotos() {
  try { return JSON.parse(localStorage.getItem(PHOTO_KEY) || "{}"); } catch (e) { return {}; }
}

function renderPhotoStatus() {
  const photos = getSavedPhotos();
  const box = document.getElementById("photoStatus");
  box.innerHTML = CREW.map(p => `<div>${photos[p.slug] ? "✅" : "📁"} ${p.name} → assets/${p.slug}.png</div>`).join("");
}

document.getElementById("enterBtn").addEventListener("click", () => {
  unlockAudio();
  introScreen.classList.add("hidden");
  selectScreen.classList.remove("hidden");
});

document.getElementById("backBtn").addEventListener("click", () => {
  selectScreen.classList.add("hidden");
  introScreen.classList.remove("hidden");
});

audioToggle.addEventListener("click", () => {
  soundOn = !soundOn;
  audioToggle.textContent = soundOn ? "🔊 Sound On" : "🔇 Muted";
  if (!soundOn) santaAudio.pause();
});

document.getElementById("adminToggle").addEventListener("click", () => {
  renderPhotoStatus();
  adminDrawer.classList.remove("hidden");
});

document.getElementById("closeAdminBtn").addEventListener("click", () => {
  adminDrawer.classList.add("hidden");
});

document.getElementById("clearPhotosBtn").addEventListener("click", () => {
  localStorage.removeItem(PHOTO_KEY);
  renderPhotoStatus();
});

document.getElementById("bulkPhotos").addEventListener("change", (e) => {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  const photos = getSavedPhotos();
  files.forEach(file => {
    const clean = file.name.toLowerCase().replace(/\.png\.png$/, ".png").replace(/\.(png|jpg|jpeg|webp)$/, "");
    const match = CREW.find(p => clean.includes(p.slug) || clean.includes(p.slug.replace("-", "")));
    if (!match) return;
    const reader = new FileReader();
    reader.onload = () => {
      photos[match.slug] = reader.result;
      try { localStorage.setItem(PHOTO_KEY, JSON.stringify(photos)); } catch (err) {}
      renderPhotoStatus();
    };
    reader.readAsDataURL(file);
  });
});

document.getElementById("revealBtn").addEventListener("click", () => {
  const giver = crewSelect.value;
  if (!giver) return crewSelect.focus();
  const recipient = getAssignments()[giver];
  const person = CREW.find(p => p.name === recipient) || { name: recipient, slug: "" };
  const photos = getSavedPhotos();

  document.getElementById("recipientName").textContent = person.name;
  const box = document.getElementById("recipientAvatar");
  box.innerHTML = "";
  const img = document.createElement("img");
  img.alt = person.name;
  img.src = photos[person.slug] || `assets/${person.slug}.png`;
  img.onerror = () => {
    box.innerHTML = `<div style="padding:18px;color:#f5c86b;font-weight:700;">🎅 ${person.name}<br><span style="font-size:0.8rem;color:#cbd5e1;font-weight:400;">Add assets/${person.slug}.png or upload in Crew Photos</span></div>`;
  };
  box.appendChild(img);

  revealModal.classList.remove("hidden");
  playSound();
});

document.getElementById("closeRevealBtn").addEventListener("click", () => revealModal.classList.add("hidden"));
document.getElementById("homeRevealBtn").addEventListener("click", () => {
  revealModal.classList.add("hidden");
  selectScreen.classList.add("hidden");
  introScreen.classList.remove("hidden");
});

// Snow
const c = document.getElementById("snowCanvas");
const ctx = c.getContext("2d");
function fit() { c.width = innerWidth; c.height = innerHeight; }
addEventListener("resize", fit); fit();
const flakes = Array.from({ length: 70 }, () => ({
  x: Math.random() * c.width, y: Math.random() * c.height,
  r: Math.random() * 2.4 + 0.8, s: Math.random() * 1.1 + 0.4
}));
(function snow() {
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.beginPath();
  flakes.forEach(f => { ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); });
  ctx.fill();
  flakes.forEach(f => { f.y += f.s; if (f.y > c.height) { f.y = -5; f.x = Math.random() * c.width; } });
  requestAnimationFrame(snow);
})();
