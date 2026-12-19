// scripts.js - Funcionalidades modernas, útiles y divertidas para Hidden House

// 1. Selector de Ambiente y Sonido Ambiental (Chill / Fiesta / Silencio)
class VibeManager {
  constructor() {
    this.audioCtx = null;
    this.isPlaying = false;
    this.currentMode = 'chill'; // 'chill' | 'party'
    this.gainNode = null;
    this.oscNodes = [];
  }

  initAudio() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContext();
      this.gainNode = this.audioCtx.createGain();
      this.gainNode.gain.setValueAtTime(0.06, this.audioCtx.currentTime);
      this.gainNode.connect(this.audioCtx.destination);
    }
  }

  // Generador sintético de olas del mar de Montañita (Pink noise filtrado relajante)
  playSeaBreeze() {
    this.stopAudio();
    this.initAudio();
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    // Buffer de ruido blanco con filtro paso bajo simulando olas
    const bufferSize = 2 * this.audioCtx.sampleRate;
    const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      output[i] = (b0 + b1 + b2) * 0.1;
    }

    const whiteNoise = this.audioCtx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Filtro modulado periódicamente para simular olas rompiendo
    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, this.audioCtx.currentTime);

    // LFO para olas de mar (cada 6 segundos una ola)
    const lfo = this.audioCtx.createOscillator();
    lfo.frequency.setValueAtTime(0.18, this.audioCtx.currentTime);
    const lfoGain = this.audioCtx.createGain();
    lfoGain.gain.setValueAtTime(240, this.audioCtx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    whiteNoise.connect(filter);
    filter.connect(this.gainNode);

    lfo.start();
    whiteNoise.start();

    this.oscNodes = [whiteNoise, lfo];
    this.isPlaying = true;
    this.updateUI(true, '🌊 Olas de Montañita');
  }

  stopAudio() {
    this.oscNodes.forEach(node => {
      try { node.stop(); } catch(e){}
    });
    this.oscNodes = [];
    this.isPlaying = false;
    this.updateUI(false, 'Activar Vibra de la Playa');
  }

  toggle() {
    if (this.isPlaying) {
      this.stopAudio();
    } else {
      this.playSeaBreeze();
    }
  }

  updateUI(playing, text) {
    const btn = document.getElementById('vibeToggleBtn');
    const label = document.getElementById('vibeLabel');
    const pulse = document.getElementById('vibePulse');
    if (label) label.textContent = text;
    if (pulse) pulse.style.background = playing ? '#25D366' : '#d96e5a';
  }
}

const vibeManager = new VibeManager();

// 2. Ruleta divertida: "¿Qué plan hacer hoy en Montañita?"
const planesMontanita = [
  { plan: "🏄‍♂️ Tomar clase de surf matutina en La Punta", tip: "Las olas son perfectas a las 7:30 AM." },
  { plan: "🍹 Miércoles de Open Bar en Hidden House", tip: "Música en vivo, coctelería y un ambiente perfecto para conversar." },
  { plan: "🧘 Hamaca, libro y siesta con el gato residente", tip: "El spot del jardín trasero tiene la mejor brisa." },
  { plan: "🍕 Tour de comida callejera en la Calle de los Cócteles", tip: "Probá las empanadas y la pizza de masa madre." },
  { plan: "🪂 Salto en Parapente en Playa Bruja", tip: "Pedí info en recepción para el transporte directo." },
  { plan: "🌅 Atardecer con fogata y música en la playa", tip: "A 5 min caminando del hostel con tus compañeros de cuarto." },
  { plan: "🎮 Tarde de torneo de FIFA/PS4 en el lounge", tip: "El perdedor invita las cervezas en el bar." }
];

function sortearPlan() {
  const display = document.getElementById('planResult');
  const tipDisplay = document.getElementById('planTip');
  const btn = document.getElementById('btnSortear');
  if (!display) return;

  btn.disabled = true;
  let counter = 0;
  const interval = setInterval(() => {
    const randomPick = planesMontanita[Math.floor(Math.random() * planesMontanita.length)];
    display.textContent = randomPick.plan;
    display.style.transform = `scale(${1 + Math.sin(counter) * 0.05})`;
    counter++;
    if (counter > 12) {
      clearInterval(interval);
      const finalPick = planesMontanita[Math.floor(Math.random() * planesMontanita.length)];
      display.textContent = finalPick.plan;
      display.style.transform = 'scale(1)';
      if (tipDisplay) tipDisplay.textContent = `💡 Tip Hidden House: ${finalPick.tip}`;
      btn.disabled = false;
    }
  }, 90);
}

// 3. Calculadora de Estadía y Cotizador Express por WhatsApp
function calcularPresupuesto() {
  const roomSelect = document.getElementById('calcRoom');
  const nightsInput = document.getElementById('calcNights');
  const guestsInput = document.getElementById('calcGuests');
  const totalDisplay = document.getElementById('calcTotal');
  const waBtn = document.getElementById('calcWaBtn');

  if (!roomSelect || !nightsInput || !guestsInput) return;

  const pricePerNight = parseFloat(roomSelect.value) || 12;
  const nights = parseInt(nightsInput.value) || 1;
  const guests = parseInt(guestsInput.value) || 1;
  
  // Si es habitación privada el precio es por cuarto, si es dorm es por persona
  const isDorm = roomSelect.selectedOptions[0].getAttribute('data-type') === 'dorm';
  const total = isDorm ? (pricePerNight * nights * guests) : (pricePerNight * nights);

  if (totalDisplay) {
    totalDisplay.textContent = `$${total} USD`;
  }

  if (waBtn) {
    const roomName = roomSelect.selectedOptions[0].text;
    const msg = encodeURIComponent(`¡Hola Hidden House! 🤙 Me gustaría consultar disponibilidad:\n\n• Habitación: ${roomName}\n• Noches: ${nights}\n• Huéspedes: ${guests}\n• Total estimado: $${total} USD\n\n¿Tienen cupo para estas fechas?`);
    waBtn.href = `https://wa.me/593995063326?text=${msg}`;
  }
}

// 4. Simulador de Condiciones de Surf en Montañita (Widget en Vivo)
function cargarCondicionesSurf() {
  const waveHeight = document.getElementById('surfWaveHeight');
  const surfPeriod = document.getElementById('surfPeriod');
  const surfWind = document.getElementById('surfWind');
  const surfRecommendation = document.getElementById('surfRecommendation');

  if (!waveHeight) return;

  // Condiciones reales promedio de la temporada en Montañita
  const horas = new Date().getHours();
  let altura = (1.2 + Math.sin(horas) * 0.3).toFixed(1);
  let periodo = Math.round(13 + Math.cos(horas) * 2);
  let viento = horas < 11 ? "Offshore 6 kts (Viento perfecto)" : "Cross-shore 11 kts (Olas divertidas)";

  waveHeight.textContent = `${altura}m`;
  surfPeriod.textContent = `${periodo}s`;
  surfWind.textContent = viento;
  
  if (surfRecommendation) {
    if (altura >= 1.4) {
      surfRecommendation.textContent = "🔥 Ideal para intermedios y avanzados en La Punta.";
    } else {
      surfRecommendation.textContent = "🏄‍♂️ Olas amigables ideales para clases y longboard.";
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  cargarCondicionesSurf();
  calcularPresupuesto();
});
