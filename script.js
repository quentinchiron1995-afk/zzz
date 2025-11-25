// PAGES
const pages = {
    sound: document.getElementById('page-sound'),
    home: document.getElementById('page-home'),
    rules: document.getElementById('page-rules'),
    menu: document.getElementById('page-menu'),
    game: document.getElementById('page-game')
};

// ELEMENTS
const btnActivateSound = document.getElementById('btn-activate-sound');
const btnToggleSound = document.getElementById('btn-toggle-sound');
const btnPlay = document.getElementById('btn-play');
const btnRules = document.getElementById('btn-rules');
const btnEndGame = document.getElementById('btn-end-game');
const chronoEl = document.getElementById('chrono');
const diffs = document.querySelectorAll('.diff');
const btnBacks = document.querySelectorAll('.btn-back');

// AUDIO — musique principale EN HTML5
const bgMusic = document.getElementById("music");
bgMusic.volume = 1;

// AUDIOCONTEXT pour coups.mp3
let audioCtx = null;
let coupsBuffer = null;

let musicMuted = false;

// CHRONO
let timerInterval = null;
let timeLeft = 0;

// ---------------------------
//        FONCTION PAGES
// ---------------------------
function showPage(page){
    Object.values(pages).forEach(p=>p.classList.remove('active'));
    page.classList.add('active');

    // volume selon pages
    bgMusic.volume = (page === pages.home) ? 1 : 0.003;
}

// ---------------------------
//       FONCTION MUTE
// ---------------------------
function toggleMute(){
    musicMuted = !musicMuted;
    bgMusic.muted = musicMuted;
    btnToggleSound.textContent = musicMuted ? "🔇" : "🔊";
}

// ---------------------------
//      CHARGER COUPS.MP3
// ---------------------------
async function loadCoupsBuffer() {
    try {
        const res = await fetch("coups.mp3");
        const arrayBuffer = await res.arrayBuffer();
        coupsBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        console.log("Coups chargé !");
    } catch (err) {
        console.error("Erreur coups :", err);
    }
}

// ---------------------------
//    LIRE COUPS EN BUFFER
// ---------------------------
function playCoups() {
    if (!audioCtx || !coupsBuffer) return;

    const source = audioCtx.createBufferSource();
    source.buffer = coupsBuffer;
    source.connect(audioCtx.destination);
    source.start();
}

// ---------------------------
//      CHRONOMÈTRE
// ---------------------------
function startTimer(duration){
    clearInterval(timerInterval);
    timeLeft = duration;
    updateChrono();
    btnEndGame.style.display = 'none';

    timerInterval = setInterval(()=>{
        timeLeft--;
        updateChrono();
        if(timeLeft <= 0){
            clearInterval(timerInterval);
            chronoEl.textContent = '00:00';
            playCoups();   // 🔥 JOUER COUPS A LA FIN !
            btnEndGame.style.display = 'block';
        }
    },1000);
}

function updateChrono(){
    const m = Math.floor(timeLeft/60);
    const s = timeLeft%60;
    chronoEl.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function clearTimer(){
    if(timerInterval){ clearInterval(timerInterval); timerInterval=null; }
}

// ---------------------------
//       EVENT : START
// ---------------------------
btnActivateSound.addEventListener('click', async () => {

    // 1 — créer un AudioContext
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    // 2 — lancer la musique d'accueil
    try {
        await bgMusic.play();
        console.log("Musique OK");
    } catch(e){
        console.log("Erreur musique :", e);
    }

    // 3 — charger coups.mp3 en buffer
    await loadCoupsBuffer();

    // 4 — aller à l'accueil
    showPage(pages.home);
});

// ---------------------------
//      EVENTS NAVIGATION
// ---------------------------
btnToggleSound.addEventListener('click', toggleMute);
btnPlay.addEventListener('click', ()=>showPage(pages.menu));
btnRules.addEventListener('click', ()=>showPage(pages.rules));

btnBacks.forEach(b=>b.addEventListener('click', ()=>{
    clearTimer();
    btnEndGame.style.display = 'none';
    showPage(pages.home);
}));

diffs.forEach(d=>{
    d.addEventListener('click', ()=>{
        const sec = parseInt(d.dataset.sec);
        startTimer(sec);
        showPage(pages.game);
    });
});

btnEndGame.addEventListener('click', ()=>{
    showPage(pages.menu);
    btnEndGame.style.display='none';
});
btnActivateSound.addEventListener('click', async () => {

    // 1 — créer AudioContext et débloquer
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') await audioCtx.resume();

    // 2 — lancer la musique d'accueil
    try { await bgMusic.play(); } 
    catch(e){ console.log("Erreur musique :", e); }

    // 3 — charger coups.mp3 en buffer si pas déjà
    if(!coupsBuffer) await loadCoupsBuffer();

    // 4 — aller à l'accueil
    showPage(pages.home);
});

// Jouer coups (chaque fois crée une nouvelle source)
function playCoups() {
    if (!audioCtx || !coupsBuffer) return;

    const src = audioCtx.createBufferSource();
    src.buffer = coupsBuffer;
    src.connect(audioCtx.destination);
    src.start();
}
async function playCoups() {
    if (!audioCtx || !coupsBuffer) return;

    if (audioCtx.state === 'suspended') {
        await audioCtx.resume(); // important sur mobile !
    }

    const src = audioCtx.createBufferSource();
    src.buffer = coupsBuffer;
    src.connect(audioCtx.destination);
    src.start();
}
