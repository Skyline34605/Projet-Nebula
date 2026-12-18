
"use strict";

const TOTAL_TIME = 30 * 60;
const SAVE_KEY = "nebula-save";

const stages = [
  {
    title: "SIGNAL BINAIRE",
    description: "Un premier document a été dissimulé dans un endroit où l'on conserve les aliments au frais. Retrouve le document et utilise le bonne outil pour le décrypter.",
    answer: "RAT",
    hint: "Cherche dans le réfrigérateur(mais lequel :) )."
  },
  {
    title: "MESSAGE DÉCALÉ",
    description: "Un nouveau document attend dans la bibliothèque. Utilise la table de César avec un décalage de 3 pour retrouver le mot.",
    answer: "CODE",
    hint: "Le papier est caché dans un livre de la bibliothèque."
  },
  {
    title: "TRANSMISSION MORSE",
    description: "Une transmission a été dissimulée derrière une surface réfléchissante. Retrouve le document et décode le message avec la table Morse.",
    answer: "HORA",
    hint: "Regarde derrière un miroir."
  },
  {
    title: "IDENTIFICATION CHIMIQUE",
    description: "Le dernier document se trouve près d'une source de lumière. Utilise les numéros atomiques du tableau périodique pour trouver la combinaison.",
    answer: "1087",
    hint: "Cherche près d'une lampe. Utilise les numéros atomiques de Ne, O et N."
  }
];

const intro = document.getElementById("intro");
const game = document.getElementById("game");
const victory = document.getElementById("victory");
const failure = document.getElementById("failure");

const startButton = document.getElementById("startButton");
const resumeButton = document.getElementById("resumeButton");
const validateButton = document.getElementById("validateButton");
const hintButton = document.getElementById("hintButton");
const quitButton = document.getElementById("quitButton");
const replayButton = document.getElementById("replayButton");
const retryButton = document.getElementById("retryButton");

const timerDisplay = document.getElementById("timer");
const progressDisplay = document.getElementById("progress");
const progressBar = document.getElementById("progressBar");
const stageNumber = document.getElementById("stageNumber");
const stageTitle = document.getElementById("stageTitle");
const stageDescription = document.getElementById("stageDescription");
const answerInput = document.getElementById("answer");
const feedback = document.getElementById("feedback");
const hintText = document.getElementById("hintText");

let currentStage = 0;
let remainingTime = TOTAL_TIME;
let hintUsed = [];
let timerInterval = null;
let gameRunning = false;

function getSavedGame() {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (!saved) return null;

    const data = JSON.parse(saved);

    if (
      !Number.isInteger(data.currentStage) ||
      !Number.isFinite(data.remainingTime) ||
      data.currentStage < 0 ||
      data.currentStage >= stages.length ||
      data.remainingTime <= 0 ||
      !Array.isArray(data.hintUsed)
    ) {
      return null;
    }

    return data;
  } catch (error) {
    return null;
  }
}

function saveGame() {
  if (!gameRunning) return;

  const data = {
    currentStage,
    remainingTime,
    hintUsed
  };

  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

function deleteSave() {
  localStorage.removeItem(SAVE_KEY);
}

function showScreen(screen) {
  intro.classList.add("hidden");
  game.classList.add("hidden");
  victory.classList.add("hidden");
  failure.classList.add("hidden");

  screen.classList.remove("hidden");
}

function startNewGame() {
  stopTimer();
  currentStage = 0;
  remainingTime = TOTAL_TIME;
  hintUsed = [];

  gameRunning = true;

  deleteSave();
  showScreen(game);
  showStage();
  updateTimer();
  startTimer();
  saveGame();
}

function resumeGame() {
  const saved = getSavedGame();

  if (!saved) {
    startNewGame();
    return;
  }

  currentStage = saved.currentStage;
  remainingTime = saved.remainingTime;
  hintUsed = saved.hintUsed;

  gameRunning = true;

  showScreen(game);
  showStage();
  updateTimer();
  startTimer();
  saveGame();
}

function showStage() {
  const stage = stages[currentStage];

  stageNumber.textContent =
    "DOSSIER " + String(currentStage + 1).padStart(2, "0");

  stageTitle.textContent = stage.title;
  stageDescription.textContent = stage.description;

  progressDisplay.textContent =
    currentStage + " / " + stages.length;

  progressBar.style.width =
    (currentStage / stages.length * 100) + "%";

  answerInput.value = "";
  feedback.textContent = "";
  feedback.className = "";

  hintText.textContent = "";
  hintText.classList.add("hidden");

  hintButton.disabled = false;

  if (hintUsed.includes(currentStage)) {
    hintButton.textContent = "AFFICHER L'INDICE (DÉJÀ UTILISÉ)";
  } else {
    hintButton.textContent = "AFFICHER L'INDICE (-2 MIN)";
  }

  answerInput.focus();
}

function normalizeAnswer(value) {
  return value
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "");
}

function validateAnswer() {
  if (!gameRunning) return;

  const userAnswer = normalizeAnswer(answerInput.value);
  const correctAnswer = normalizeAnswer(stages[currentStage].answer);

  if (!userAnswer) {
    feedback.textContent = "ERREUR : SAISIS UNE RÉPONSE.";
    feedback.className = "error";
    return;
  }

  if (userAnswer === correctAnswer) {
    feedback.textContent = "RÉPONSE ACCEPTÉE. ACCÈS AUTORISÉ.";
    feedback.className = "success";

    currentStage++;

    saveGame();

    if (currentStage >= stages.length) {
      winGame();
    } else {
      setTimeout(() => {
        if (!gameRunning) return;
        showStage();
        saveGame();
      }, 700);
    }
  } else {
    feedback.textContent = "RÉPONSE INCORRECTE. RÉESSAIE.";
    feedback.className = "error";
    answerInput.select();
  }
}

function useHint() {
  if (!gameRunning) return;

  const stage = stages[currentStage];

  if (!hintUsed.includes(currentStage)) {
    remainingTime -= 120;

    if (remainingTime <= 0) {
      remainingTime = 0;
      updateTimer();
      saveGame();
      endGame();
      return;
    }

    hintUsed.push(currentStage);
    updateTimer();
    saveGame();
  }

  hintText.textContent = "INDICE : " + stage.hint;
  hintText.classList.remove("hidden");

  hintButton.textContent = "MASQUER L'INDICE";
}

function startTimer() {
  stopTimer();

  timerInterval = setInterval(() => {
    if (!gameRunning) return;

    remainingTime--;

    if (remainingTime <= 0) {
      remainingTime = 0;
      updateTimer();
      saveGame();
      endGame();
      return;
    }

    updateTimer();
    saveGame();
  }, 1000);
}

function stopTimer() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateTimer() {
  const minutes = Math.floor(remainingTime / 60);
  const seconds = remainingTime % 60;

  timerDisplay.textContent =
    String(minutes).padStart(2, "0") + ":" +
    String(seconds).padStart(2, "0");

  timerDisplay.classList.toggle(
    "danger",
    remainingTime <= 300
  );
}

function winGame() {
  gameRunning = false;
  stopTimer();
  deleteSave();

  progressDisplay.textContent = "4 / 4";
  progressBar.style.width = "100%";

  showScreen(victory);
}

function endGame() {
  gameRunning = false;
  stopTimer();
  deleteSave();

  showScreen(failure);
}

function resetGame() {
  gameRunning = false;
  stopTimer();

  deleteSave();

  currentStage = 0;
  remainingTime = TOTAL_TIME;
  hintUsed = [];

  resumeButton.classList.add("hidden");
  showScreen(intro);
}

startButton.addEventListener("click", startNewGame);
resumeButton.addEventListener("click", resumeGame);
validateButton.addEventListener("click", validateAnswer);
hintButton.addEventListener("click", () => {
  if (hintText.classList.contains("hidden")) {
    useHint();
  } else {
    hintText.classList.add("hidden");
    hintButton.textContent = "AFFICHER L'INDICE";
  }
});

quitButton.addEventListener("click", resetGame);
replayButton.addEventListener("click", startNewGame);
retryButton.addEventListener("click", startNewGame);

answerInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    validateAnswer();
  }
});

// Vérifie s'il existe une ancienne partie à reprendre.
const existingSave = getSavedGame();

if (existingSave) {
  resumeButton.classList.remove("hidden");
}
