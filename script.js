
const stages = [
  {
    title: "Point de recherche 01",
    clue: "Le froid conserve bien plus que les aliments. Cherche là où la température reste basse.",
    password: "LUNE"
  },
  {
    title: "Point de recherche 02",
    clue: "Les archives du laboratoire sont silencieuses. Un ancien savoir attend entre deux pages.",
    password: "CODE"
  },
  {
    title: "Point de recherche 03",
    clue: "Ton reflet connaît peut-être la vérité. Regarde derrière lui.",
    password: "HORA"
  },
  {
    title: "Point de recherche 04",
    clue: "La lumière révèle ce que l'obscurité dissimule. Examine sa source.",
    password: "1087"
  }
];

let current = 0;
let remaining = 30 * 60;

const timerEl = document.getElementById("timer");
const timerBar = document.getElementById("timer-bar");
const completedEl = document.getElementById("completed");
const progressBar = document.getElementById("progress-bar");
const titleEl = document.getElementById("step-title");
const clueEl = document.getElementById("clue");
const tagEl = document.getElementById("step-tag");
const answerEl = document.getElementById("answer");
const feedbackEl = document.getElementById("feedback");
const form = document.getElementById("answer-form");

function renderStage() {
  const stage = stages[current];

  titleEl.textContent = stage.title;
  clueEl.textContent = stage.clue;
  tagEl.textContent = `ÉTAPE 0${current + 1} / 04`;

  completedEl.textContent = current;
  progressBar.style.width =
    `${(current / stages.length) * 100}%`;

  answerEl.value = "";
  answerEl.focus();

  feedbackEl.textContent = "";
  feedbackEl.className = "";
}

function updateTimer() {
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  timerEl.textContent =
    `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  timerBar.style.width = `${remaining / 1800 * 100}%`;

  if (remaining <= 0) {
    clearInterval(timerInterval);
    timerEl.textContent = "00:00";

    feedbackEl.textContent =
      "TEMPS ÉCOULÉ — Le protocole est arrivé à expiration.";

    answerEl.disabled = true;
    form.querySelector("button").disabled = true;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (remaining <= 0 || current >= stages.length) return;

  const entered = answerEl.value.trim().toUpperCase();

  if (entered === stages[current].password) {
    current++;

    completedEl.textContent = current;
    progressBar.style.width =
      `${(current / stages.length) * 100}%`;

    if (current === stages.length) {
      clearInterval(timerInterval);

      document.getElementById("mission")
        .classList.add("hidden");

      document.getElementById("final-panel")
        .classList.remove("hidden");

    } else {
      renderStage();
      feedbackEl.textContent =
        "IDENTIFIANT ACCEPTÉ — Nouvelle directive déverrouillée.";
      feedbackEl.className = "good";
    }

  } else {
    feedbackEl.textContent =
      "ACCÈS REFUSÉ — Vérifie ton déchiffrage et réessaie.";

    feedbackEl.className = "";
    answerEl.select();
  }
});

renderStage();
updateTimer();

const timerInterval = setInterval(() => {
  if (remaining > 0) remaining--;
  updateTimer();
}, 1000);
