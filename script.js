(() => {
  const stages = [
    {title:"CLÉ 01 // SIGNAL BINAIRE", text:"Un signal a été intercepté près du réfrigérateur. Déchiffre le message pour obtenir la première clé.", cipher:"01001100 01010101 01001110 01000101", hint:"Chaque groupe contient 8 chiffres. Convertis chaque octet binaire en caractère ASCII.", answer:"LUNE"},
    {title:"CLÉ 02 // ALPHABET DÉCALÉ", text:"Une note codée a été retrouvée dans un livre de la bibliothèque. Le système utilise un chiffrement de César.", cipher:"FRGH", hint:"Le texte a été décalé de trois lettres vers l’avant. Pour le lire, recule chaque lettre de trois positions.", answer:"CODE"},
    {title:"CLÉ 03 // TRANSMISSION MORSE", text:"Une transmission est cachée derrière un miroir. Les points et les traits forment un message.", cipher:".... --- .-. .-", hint:"Utilise le décodeur Morse. Chaque lettre est séparée par un espace.", answer:"HORA"},
    {title:"CLÉ 04 // SIGNATURE CHIMIQUE", text:"Une dernière séquence a été laissée près d’une lampe. Les symboles sont ceux d’éléments chimiques.", cipher:"Ne — O — N", hint:"Repère les numéros atomiques du néon, de l’oxygène et de l’azote, dans cet ordre.", answer:"1087"}
  ];
  const $ = id => document.getElementById(id);
  let stage = 0, remaining = 1800, timerId = null, started = false, hintShown = false;
  const intro=$("intro"), game=$("game"), ending=$("ending"), timeout=$("timeout");
  const saved = (() => { try { return JSON.parse(localStorage.getItem("nebula-save") || "null"); } catch { return null; } })();

  function updateClock(){ $("clock").textContent=new Date().toLocaleTimeString("fr-FR",{hour12:false}); }
  updateClock(); setInterval(updateClock,1000);
  function save(){ try { localStorage.setItem("nebula-save",JSON.stringify({stage,remaining,started})); } catch {} }
  function showStage(){
    const s=stages[stage]; $("stageTitle").textContent=s.title; $("stageText").textContent=s.text;
    $("cipher").textContent=s.cipher; $("stageTag").textContent=`ÉTAPE 0${stage+1}/04`;
    $("count").textContent=stage; [...$("keyTrack").children].forEach((el,i)=>el.classList.toggle("filled",i<stage));
    $("answer").value=""; $("feedback").textContent=""; $("feedback").className="feedback";
    $("hint").textContent=s.hint; $("hint").classList.toggle("hidden",!hintShown);
    $("hintBtn").textContent=hintShown?"MASQUER L’INDICE":"AFFICHER UN INDICE";
  }
  function updateTimer(){
    const m=Math.floor(remaining/60),s=remaining%60;
    $("timer").textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
    $("timer").classList.toggle("danger",remaining<=300);
    $("timeBar").style.width=`${Math.max(0,remaining/1800*100)}%`;
  }
  function stopTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
  function tick(){remaining--;updateTimer();save();if(remaining<=0){stopTimer();game.classList.add("hidden");timeout.classList.remove("hidden");localStorage.removeItem("nebula-save");}}
  function startTimer(){if(timerId)return;timerId=setInterval(tick,1000);}
  function begin(resume=false){
    intro.classList.add("hidden");ending.classList.add("hidden");timeout.classList.add("hidden");game.classList.remove("hidden");
    started=true;hintShown=false;showStage();updateTimer();startTimer();save();
    if(resume)$("feedback").textContent="SESSION PRÉCÉDENTE RESTAURÉE.";
  }
  function validate(){
    const value=$("answer").value.trim().toUpperCase().replace(/\s+/g,"");
    if(value===stages[stage].answer){
      $("feedback").textContent="CLÉ ACCEPTÉE // ACCÈS AUTORISÉ."; $("feedback").className="feedback good";
      stage++;hintShown=false;save();
      if(stage===stages.length){stopTimer();game.classList.add("hidden");ending.classList.remove("hidden");localStorage.removeItem("nebula-save");}
      else setTimeout(showStage,650);
    }else{$("feedback").textContent="CLÉ REFUSÉE // RÉESSAYER."; $("feedback").className="feedback";}
  }
  $("startBtn").addEventListener("click",()=>begin());
  $("validateBtn").addEventListener("click",validate);
  $("answer").addEventListener("keydown",e=>{if(e.key==="Enter")validate();});
  $("hintBtn").addEventListener("click",()=>{hintShown=!hintShown;$("hint").classList.toggle("hidden",!hintShown);$("hintBtn").textContent=hintShown?"MASQUER L’INDICE":"AFFICHER UN INDICE";});
  function reset(){stopTimer();stage=0;remaining=1800;started=false;hintShown=false;localStorage.removeItem("nebula-save");game.classList.add("hidden");ending.classList.add("hidden");timeout.classList.add("hidden");intro.classList.remove("hidden");updateTimer();}
  $("resetBtn").addEventListener("click",()=>{if(confirm("Réinitialiser toute la mission ?"))reset();});
  $("replayBtn").addEventListener("click",reset);$("retryBtn").addEventListener("click",reset);

  const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  $("caesarBtn").addEventListener("click",()=>{
    const shift=((parseInt($("caesarShift").value,10)||0)%26+26)%26;
    $("caesarOutput").textContent=[...$("caesarInput").value.toUpperCase()].map(c=>{const i=alphabet.indexOf(c);return i<0?c:alphabet[(i-shift+26)%26];}).join("");
  });
  const morse={".-":"A","-...":"B","-.-.":"C","-..":"D",".":"E","..-.":"F","--.":"G","....":"H","..":"I",".---":"J","-.-":"K",".-..":"L","--":"M","-.":"N","---":"O",".--.":"P","--.-":"Q",".-.":"R","...":"S","-":"T","..-":"U","...-":"V",".--":"W","-..-":"X","-.--":"Y","--..":"Z","-----":"0",".----":"1","..---":"2","...--":"3","....-":"4",".....":"5","-....":"6","--...":"7","---..":"8","----.":"9"};
  $("morseBtn").addEventListener("click",()=>{$("morseOutput").textContent=$("morseInput").value.trim().split(/\s{2,}|\//).map(word=>word.split(" ").map(code=>morse[code]||"?").join("")).join(" ");});
  $("binaryBtn").addEventListener("click",()=>{const parts=$("binaryInput").value.trim().split(/\s+/);if(!parts.length||parts.some(x=>!/^[01]{8}$/.test(x))){$("binaryOutput").textContent="Format attendu : groupes de 8 bits.";return;}$("binaryOutput").textContent=parts.map(x=>String.fromCharCode(parseInt(x,2))).join("");});

  if(saved && Number.isInteger(saved.stage) && saved.stage>=0 && saved.stage<4 && Number.isFinite(saved.remaining) && saved.remaining>0){
    stage=saved.stage;remaining=saved.remaining;
    const resume=document.createElement("button");resume.className="secondary";resume.style.marginTop="12px";resume.textContent="REPRENDRE LA SESSION";resume.addEventListener("click",()=>begin(true));$("intro").appendChild(resume);
  }
  updateTimer();
})(); 
