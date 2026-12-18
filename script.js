
(() => {

  // ÉTAPES DE LA MISSION

  const stages = [
    {
      title: "CLÉ 01 // SIGNAL BINAIRE",
      text: "Un signal a été intercepté près du réfrigérateur. Retrouve le document physique dissimulé à cet endroit.",
      hint: "Le document contient un message composé de groupes de 8 chiffres. Utilise le tableau ASCII binaire.",
      answer: "LUNE"
    },
    {
      title: "CLÉ 02 // ALPHABET DÉCALÉ",
      text: "Une note mystérieuse attend dans les archives de la bibliothèque. Cherche à l'intérieur d'un livre.",
      hint: "Le message utilise un chiffrement de César. Le texte a été décalé de trois lettres vers l'avant. Recule chaque lettre de trois positions.",
      answer: "CODE"
    },
    {
      title: "CLÉ 03 // TRANSMISSION MORSE",
      text: "Une transmission a été dissimulée près de ton reflet. Cherche derrière le miroir.",
      hint: "Le document utilise des points et des traits. Utilise le tableau Morse pour retrouver le message.",
      answer: "HORA"
    },
    {
      title: "CLÉ 04 // SIGNATURE CHIMIQUE",
      text: "Une dernière séquence attend près d'une source de lumière. Examine la lampe.",
      hint: "Les symboles correspondent à des éléments chimiques. Utilise leurs numéros atomiques dans l'ordre indiqué.",
      answer: "1087"
    }
  ];

  const $ = id => document.getElementById(id);

  let stage = 0;
  let remaining = 1800;
  let timerId = null;
  let started = false;
  let hintShown = false;
  let hintUsed = [];

  const intro = $("intro");
  const game = $("game");
  const ending = $("ending");
  const timeout = $("timeout");

  // CHARGEMENT DE LA SAUVEGARDE

  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem("nebula-save") || "null");
    } catch {
      return null;
    }
  })();

  // HORLOGE

  function updateClock() {
    $("clock").textContent = new Date().toLocaleTimeString(
      "fr-FR",
      { hour12: false }
    );
  }

  updateClock();
  setInterval(updateClock, 1000);

  // SAUVEGARDE

  function save() {
    try {
      localStorage.setItem(
        "nebula-save",
        JSON.stringify({
          stage,
          remaining,
          started,
          hintUsed
        })
      );
    } catch {}
  }

  // AFFICHAGE DES ÉTAPES

  function showStage() {
    const s = stages[stage];

    $("stageTitle").textContent = s.title;
    $("stageText").textContent = s.text;
    $("stageTag").textContent = `ÉTAPE 0${stage + 1}/04`;

    $("count").textContent = stage;

    [...$("keyTrack").children].forEach((el, i) => {
      el.classList.toggle("filled", i < stage);
    });

    $("answer").value = "";
    $("feedback").textContent = "";
    $("feedback").className = "feedback";

    $("hint").textContent = s.hint;
    $("hint").classList.toggle("hidden", !hintShown);

    $("hintBtn").textContent = hintShown
      ? "MASQUER L'INDICE"
      : "AFFICHER UN INDICE";
  }

  // CHRONOMÈTRE

  function updateTimer() {
    const m = Math.floor(remaining / 60);
    const s = remaining % 60;

    $("timer").textContent =
      `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;

    $("timer").classList.toggle("danger", remaining <= 300);

    $("timeBar").style.width =
      `${Math.max(0, remaining / 1800 * 100)}%`;
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function endGame() {
    stopTimer();

    game.classList.add("hidden");
    timeout.classList.remove("hidden");

    localStorage.removeItem("nebula-save");
  }

  function tick() {
    remaining--;

    if (remaining <= 0) {
      remaining = 0;
      updateTimer();
      endGame();
      return;
    }

    updateTimer();
    save();
  }

  function startTimer() {
    if (timerId) return;

    timerId = setInterval(tick, 1000);
  }

  // DÉMARRAGE

  function begin(resume = false) {
    intro.classList.add("hidden");
    ending.classList.add("hidden");
    timeout.classList.add("hidden");
    game.classList.remove("hidden");

    started = true;
    hintShown = false;

    showStage();
    updateTimer();
    startTimer();
    save();

    if (resume) {
      $("feedback").textContent =
        "SESSION PRÉCÉDENTE RESTAURÉE.";
    }
  }

  // VALIDATION

  function validate() {
    const value = $("answer").value
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");

    if (!value) {
      $("feedback").textContent = "SAISIR UNE CLÉ AVANT VALIDATION.";
      return;
    }

    if (value === stages[stage].answer) {

      $("feedback").textContent =
        "CLÉ ACCEPTÉE // ACCÈS AUTORISÉ.";

      $("feedback").className = "feedback good";

      stage++;
      hintShown = false;

      save();

      if (stage === stages.length) {

        stopTimer();

        game.classList.add("hidden");
        ending.classList.remove("hidden");

        localStorage.removeItem("nebula-save");

      } else {
        setTimeout(showStage, 650);
      }

    } else {

      $("feedback").textContent =
        "CLÉ REFUSÉE // RÉESSAYER.";

      $("feedback").className = "feedback";
    }
  }

  // BOUTONS PRINCIPAUX

  $("startBtn").addEventListener("click", () => begin());

  $("validateBtn").addEventListener("click", validate);

  $("answer").addEventListener("keydown", e => {
    if (e.key === "Enter") validate();
  });

  // INDICES AVEC PÉNALITÉ DE TEMPS

  $("hintBtn").addEventListener("click", () => {

    const alreadyUsed = hintUsed.includes(stage);

    if (!hintShown && !alreadyUsed) {

      remaining = Math.max(0, remaining - 120);

      hintUsed.push(stage);

      updateTimer();
      save();

      $("feedback").textContent =
        "PÉNALITÉ APPLIQUÉE : 2 MINUTES RETIRÉES.";

      $("feedback").className = "feedback";

      if (remaining <= 0) {
        endGame();
        return;
      }
    }

    hintShown = !hintShown;

    $("hint").classList.toggle("hidden", !hintShown);

    $("hintBtn").textContent = hintShown
      ? "MASQUER L'INDICE"
      : "AFFICHER UN INDICE";
  });

  // RÉINITIALISATION

  function reset() {
    stopTimer();

    stage = 0;
    remaining = 1800;
    started = false;
    hintShown = false;
    hintUsed = [];

    localStorage.removeItem("nebula-save");

    game.classList.add("hidden");
    ending.classList.add("hidden");
    timeout.classList.add("hidden");

    intro.classList.remove("hidden");

    const resumeButton = $("resumeButton");

    if (resumeButton) {
      resumeButton.remove();
    }

    updateTimer();
  }

  $("resetBtn").addEventListener("click", () => {
    if (confirm("Réinitialiser toute la mission ?")) {
      reset();
    }
  });

  $("replayBtn").addEventListener("click", reset);
  $("retryBtn").addEventListener("click", reset);

  // REPRISE D'UNE SESSION

  if (
    saved &&
    Number.isInteger(saved.stage) &&
    saved.stage >= 0 &&
    saved.stage < stages.length &&
    Number.isFinite(saved.remaining) &&
    saved.remaining > 0
  ) {

    stage = saved.stage;
    remaining = saved.remaining;

    hintUsed = Array.isArray(saved.hintUsed)
      ? saved.hintUsed
      : [];

    const resume = document.createElement("button");

    resume.id = "resumeButton";
    resume.className = "secondary";
    resume.style.marginTop = "12px";
    resume.textContent = "REPRENDRE LA SESSION";

    resume.addEventListener("click", () => begin(true));

    $("intro").appendChild(resume);
  }

  updateTimer();

})();
