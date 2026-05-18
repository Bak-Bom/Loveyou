const CONFIG = {
  webhook: {
    url: 'https://discord.com/api/webhooks/1503633084535279698/zBfXEE8VBN0ADIBIk4qjKUUV1L1bzfPrfS5f3Y8azvteXHmngNGeklG5Dmsy41cLzSAD',
    enabled: true,
    retries: 2
  }
};

const state = {
  scene: 'boot',
  noAnswerCount: 0,
  soundOn: false,
  audioCtx: null,
  startTime: Date.now(),
  cursorX: 0,
  cursorY: 0,
  targetCursorX: 0,
  targetCursorY: 0
};

const el = id => document.getElementById(id);
const qs = sel => document.querySelector(sel);
const qsa = sel => document.querySelectorAll(sel);

const lerp = (a, b, t) => a + (b - a) * t;

function initCursor() {
  const dot = el('cursor-dot');
  const ring = el('cursor-ring');
  const light = el('cursor-light');

  let rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    state.targetCursorX = e.clientX;
    state.targetCursorY = e.clientY;
    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';
    light.style.left = e.clientX + 'px';
    light.style.top = e.clientY + 'px';
  });

  function animRing() {
    rx = lerp(rx, state.targetCursorX, 0.12);
    ry = lerp(ry, state.targetCursorY, 0.12);
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(animRing);
  }
  animRing();

  document.querySelectorAll('button, .magnetic, .choice-btn, .cta-btn, .sound-toggle, .easter-egg').forEach(btn => {
    btn.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
    btn.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
  });
}

function initMagneticButtons() {
  qsa('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = (e.clientX - cx) * 0.35;
      const dy = (e.clientY - cy) * 0.35;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0,0)';
    });
  });
}

function initBackground() {
  const canvas = el('bg-canvas');
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  let t = 0;

  function drawBg() {
    t += 0.003;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(
      w * 0.5 + Math.sin(t * 0.7) * w * 0.2,
      h * 0.5 + Math.cos(t * 0.5) * h * 0.2,
      0,
      w * 0.5, h * 0.5, Math.max(w, h) * 0.8
    );
    grad.addColorStop(0, `rgba(155,48,255,${0.06 + Math.sin(t) * 0.02})`);
    grad.addColorStop(0.4, `rgba(255,45,120,${0.04 + Math.cos(t * 1.3) * 0.02})`);
    grad.addColorStop(1, 'rgba(5,0,13,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const grad2 = ctx.createRadialGradient(
      w * 0.8 + Math.cos(t * 0.4) * w * 0.15,
      h * 0.2 + Math.sin(t * 0.6) * h * 0.15,
      0,
      w * 0.8, h * 0.2, w * 0.5
    );
    grad2.addColorStop(0, `rgba(255,45,120,${0.05 + Math.sin(t * 1.5) * 0.02})`);
    grad2.addColorStop(1, 'rgba(5,0,13,0)');
    ctx.fillStyle = grad2;
    ctx.fillRect(0, 0, w, h);

    requestAnimationFrame(drawBg);
  }
  drawBg();
}

function initParticles() {
  const canvas = el('particle-canvas');
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const layers = [
    { count: 40, speed: 0.15, size: 1, opacity: 0.3, color: '#ff2d78' },
    { count: 25, speed: 0.25, size: 1.5, opacity: 0.2, color: '#9b30ff' },
    { count: 15, speed: 0.4, size: 2, opacity: 0.15, color: '#c084fc' }
  ];

  const particles = [];

  layers.forEach(layer => {
    for (let i = 0; i < layer.count; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * layer.speed,
        vy: (Math.random() - 0.5) * layer.speed,
        size: layer.size + Math.random() * layer.size,
        opacity: layer.opacity * (0.5 + Math.random() * 0.5),
        color: layer.color,
        phase: Math.random() * Math.PI * 2
      });
    }
  });

  let t = 0;

  function drawParticles() {
    t += 0.01;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
      p.x += p.vx + Math.sin(t + p.phase) * 0.1;
      p.y += p.vy + Math.cos(t * 0.7 + p.phase) * 0.1;

      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;
      if (p.y < -10) p.y = canvas.height + 10;
      if (p.y > canvas.height + 10) p.y = -10;

      const pulse = 0.5 + 0.5 * Math.sin(t * 2 + p.phase);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.opacity * pulse;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
      const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
      grd.addColorStop(0, p.color + '40');
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.globalAlpha = p.opacity * pulse * 0.5;
      ctx.fill();

      ctx.globalAlpha = 1;
    });

    requestAnimationFrame(drawParticles);
  }
  drawParticles();
}

function transitionScene(from, to, delay = 0) {
  const curtain = el('scene-transition');
  setTimeout(() => {
    curtain.className = 'scene-transition closing';
    setTimeout(() => {
      el('scene-' + from).classList.remove('active');
      el('scene-' + to).classList.add('active');
      state.scene = to;
      curtain.className = 'scene-transition opening';
      setTimeout(() => {
        curtain.className = 'scene-transition';
      }, 500);
    }, 500);
  }, delay);
}

function runBoot() {
  el('scene-boot').classList.add('active');

  const items = qsa('.boot-item');
  items.forEach(item => {
    const delay = parseInt(item.dataset.delay);
    setTimeout(() => item.classList.add('visible'), delay);
  });

  const bar = el('boot-bar');
  const pct = el('boot-percent');
  let progress = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 4 + 1;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      bar.style.width = '100%';
      pct.textContent = '100%';
      setTimeout(() => {
        transitionScene('boot', 'loading');
        setTimeout(runLoading, 1100);
      }, 500);
    } else {
      bar.style.width = progress + '%';
      pct.textContent = Math.floor(progress) + '%';
    }
  }, 60);
}

function runLoading() {
  const messages = [
    ['กำลังตรวจสอบคำตอบ…', 'scanning encrypted payload'],
    ['กำลังวิเคราะห์หัวใจ…', 'parsing emotional_data.bin'],
    ['ระบบกำลังค้นหาความรู้สึก…', 'locating truth vector'],
    ['Almost there…', 'finalizing sequence']
  ];

  const textEl = el('loading-text');
  const subEl = el('loading-sub');
  const fill = el('lp-fill');
  const glow = el('lp-glow');
  const num = el('lp-num');

  let msgIdx = 0;
  let progress = 0;

  function nextMessage() {
    if (msgIdx < messages.length) {
      textEl.style.opacity = '0';
      setTimeout(() => {
        textEl.textContent = messages[msgIdx][0];
        subEl.textContent = messages[msgIdx][1];
        textEl.style.opacity = '1';
        msgIdx++;
      }, 300);
    }
  }

  nextMessage();
  const msgInterval = setInterval(nextMessage, 900);

  const progInterval = setInterval(() => {
    progress += Math.random() * 3 + 0.8;
    if (progress >= 100) {
      progress = 100;
      clearInterval(progInterval);
      clearInterval(msgInterval);
      setTimeout(() => {
        transitionScene('loading', 'intro');
        setTimeout(runIntro, 1100);
      }, 500);
    }
    fill.style.width = progress + '%';
    glow.style.left = progress + '%';
    num.textContent = Math.floor(progress);
  }, 55);
}

function runIntro() {
  const words = qsa('.word');
  words.forEach((w, i) => {
    setTimeout(() => w.classList.add('visible'), i * 200 + 200);
  });

  el('btn-start').addEventListener('click', () => {
    transitionScene('intro', 'question', 0);
    setTimeout(runQuestion, 700);
  });
}

function runQuestion() {
  const btnYes = el('btn-yes');
  const btnNo = el('btn-no');
  const hint = el('q-hint');

  function moveNoButton() {
    const wrap = qs('.choice-wrap');
    const rect = wrap.getBoundingClientRect();
    const maxX = Math.min(200, rect.width * 0.8);
    const maxY = 60;
    const rx = (Math.random() - 0.5) * maxX;
    const ry = (Math.random() - 0.5) * maxY;
    btnNo.style.transform = `translate(${rx}px, ${ry}px)`;

    const hints = [
      'ปุ่มนี้ไม่เสถียร…',
      'ระบบตรวจพบความลังเล',
      'คำตอบนี้ไม่ถูกต้อง',
      'กรุณาลองใหม่…'
    ];
    hint.textContent = hints[state.noAnswerCount % hints.length];
    state.noAnswerCount++;
  }

  btnNo.addEventListener('click', moveNoButton);
  btnNo.addEventListener('mouseenter', () => {
    if (state.noAnswerCount > 0) moveNoButton();
  });

  btnYes.addEventListener('click', () => {
    btnYes.style.transform = 'scale(0.95)';
    setTimeout(() => btnYes.style.transform = '', 200);
    transitionScene('question', 'glitch', 200);
    setTimeout(runGlitch, 800);
  });
}

const SCRAMBLE_CHARS = '!<>-_\\/[]{}—=+*^?#░▒▓█▄▀';

function scrambleText(element, finalText, duration = 1200) {
  const chars = SCRAMBLE_CHARS;
  let frame = 0;
  const totalFrames = Math.ceil(duration / 30);

  const interval = setInterval(() => {
    const progress = frame / totalFrames;
    let result = '';
    for (let i = 0; i < finalText.length; i++) {
      if (i < Math.floor(progress * finalText.length)) {
        result += finalText[i];
      } else {
        result += chars[Math.floor(Math.random() * chars.length)];
      }
    }
    element.textContent = result;
    frame++;
    if (frame >= totalFrames) {
      clearInterval(interval);
      element.textContent = finalText;
    }
  }, 30);
}

function runGlitch() {
  const glitchText = el('glitch-text');
  glitchText.setAttribute('data-text', 'ERROR_404');

  const ftLines = qsa('.ft-line');
  ftLines.forEach(line => {
    const delay = parseInt(line.dataset.delay);
    setTimeout(() => line.classList.add('visible'), delay + 300);
  });

  setTimeout(() => {
    el('btn-continue').classList.remove('hidden');
    el('btn-continue').addEventListener('click', () => {
      transitionScene('glitch', 'decrypt', 0);
      setTimeout(runDecrypt, 700);
    });
  }, 2000);
}

function runDecrypt() {
  const rows = qsa('.ds-row');
  const dpBar = el('dp-bar');
  const dpPct = el('decrypt-pct');

  rows.forEach((row, i) => {
    setTimeout(() => {
      row.classList.add('visible');
      const valEl = row.querySelector('.ds-val');
      if (valEl && valEl.dataset.final) {
        setTimeout(() => {
          valEl.classList.add('decrypted');
          scrambleText(valEl, valEl.dataset.final, 800);
        }, 300);
      }
    }, i * 500 + 200);
  });

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 1.5 + 0.3;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      dpPct.textContent = 'DECRYPTION COMPLETE';
      dpPct.style.color = 'rgba(255,45,120,0.8)';
      setTimeout(() => {
        el('btn-reveal').classList.remove('hidden');
        el('btn-reveal').addEventListener('click', () => {
          transitionScene('decrypt', 'final', 0);
          setTimeout(runFinal, 700);
        });
      }, 600);
    }
    dpBar.style.width = Math.min(progress, 100) + '%';
    dpPct.textContent = 'DECRYPTING — ' + Math.floor(progress) + '%';
  }, 80);
}

function runFinal() {
  initExplosion();

  const word = el('final-word');
  const sub = el('final-sub');
  const soundToggle = el('sound-toggle');
  const egg = el('easter-egg');
  const label = qs('.final-particles-label');

  setTimeout(() => {
    word.classList.add('revealed');
    document.body.style.setProperty('--rose-glow', '0 0 120px rgba(255,45,120,0.3)');
  }, 400);

  setTimeout(() => sub.classList.add('visible'), 2200);
  setTimeout(() => label.classList.add('visible'), 2700);
  setTimeout(() => soundToggle.classList.add('visible'), 800);
  setTimeout(() => egg.classList.add('visible'), 1200);

  dispatchWebhook();

  initEasterEgg();
  initSoundToggle();
}

function initExplosion() {
  const canvas = el('explosion-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });

  const particles = [];
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const colors = ['#ff2d78', '#9b30ff', '#c084fc', '#ff6fa8', '#ffffff'];

  function spawnBurst() {
    const count = 60 + Math.floor(Math.random() * 40);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      particles.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.008 + Math.random() * 0.01,
        size: 1 + Math.random() * 2.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        glow: Math.random() > 0.5
      });
    }
  }

  setTimeout(spawnBurst, 500);
  setTimeout(spawnBurst, 900);
  setTimeout(spawnBurst, 1300);

  function drawExplosion() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.vx *= 0.995;
      p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }

      ctx.globalAlpha = p.life;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      if (p.glow) {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4);
        g.addColorStop(0, p.color + '60');
        g.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.globalAlpha = p.life * 0.4;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(drawExplosion);
  }
  drawExplosion();
}

function initSoundToggle() {
  const btn = el('sound-toggle');
  const wave = el('sound-wave');
  const iconOn = btn.querySelector('.st-on');
  const iconOff = btn.querySelector('.st-off');

  btn.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    if (state.soundOn) {
      iconOn.style.display = 'block';
      iconOff.style.display = 'none';
      wave.classList.add('active');
      startAmbient();
    } else {
      iconOn.style.display = 'none';
      iconOff.style.display = 'block';
      wave.classList.remove('active');
      stopAmbient();
    }
  });
}

function startAmbient() {
  if (!state.audioCtx) {
    state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  const ctx = state.audioCtx;
  if (ctx.state === 'suspended') ctx.resume();

  const freq = 55;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 2);
  gain.connect(ctx.destination);

  const osc1 = ctx.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, ctx.currentTime);
  osc1.connect(gain);
  osc1.start();

  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 1.5, ctx.currentTime);
  const gain2 = ctx.createGain();
  gain2.gain.value = 0.5;
  osc2.connect(gain2);
  gain2.connect(ctx.destination);
  osc2.start();

  state.ambientOsc = [osc1, osc2];
  state.ambientGain = gain;
}

function stopAmbient() {
  if (state.ambientGain) {
    state.ambientGain.gain.linearRampToValueAtTime(0, state.audioCtx.currentTime + 1);
    setTimeout(() => {
      state.ambientOsc.forEach(o => { try { o.stop(); } catch(_) {} });
    }, 1100);
  }
}

function initEasterEgg() {
  const egg = el('easter-egg');
  egg.addEventListener('click', () => {
    egg.classList.add('activated');
    setTimeout(() => egg.classList.remove('activated'), 1000);

    const colors = ['#ff2d78', '#9b30ff', '#c084fc'];
    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        const spark = document.createElement('div');
        spark.style.cssText = `
          position:fixed;bottom:${28 + Math.random()*40}px;left:${28 + Math.random()*40}px;
          width:4px;height:4px;border-radius:50%;background:${colors[i%colors.length]};
          pointer-events:none;z-index:9999;
          animation:spark-fly 0.8s ease-out forwards;
        `;
        document.body.appendChild(spark);
        setTimeout(() => spark.remove(), 800);
      }, i * 80);
    }
  });
}

async function dispatchWebhook() {
  if (!CONFIG.webhook.enabled || !CONFIG.webhook.url) return;

  const duration = Math.round((Date.now() - state.startTime) / 1000);
  const payload = {
    embeds: [{
      title: '◈ classified — reveal reached',
      color: 0xff2d78,
      fields: [
        { name: 'Time', value: new Date().toISOString(), inline: true },
        { name: 'Duration', value: duration + 's', inline: true },
        { name: 'Device', value: /Mobile|Android|iPhone/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop', inline: true },
        { name: 'Browser', value: navigator.userAgent.split(' ').slice(-2).join(' ').substring(0, 50), inline: false },
        { name: 'Resolution', value: `${screen.width}×${screen.height}`, inline: true },
        { name: 'Language', value: navigator.language || '—', inline: true }
      ],
      timestamp: new Date().toISOString()
    }]
  };

  let attempts = 0;
  const send = async () => {
    try {
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      await fetch(CONFIG.webhook.url, {
        method: 'POST',
        mode: 'no-cors',
        body: blob
      });
    } catch (_) {
      if (attempts < CONFIG.webhook.retries) {
        attempts++;
        setTimeout(send, 2000 * attempts);
      }
    }
  };
  send();
}

const style = document.createElement('style');
style.textContent = `
@keyframes spark-fly {
  from { transform: translate(0,0) scale(1); opacity: 1; }
  to { transform: translate(${Math.random()*60-30}px, -${40+Math.random()*40}px) scale(0); opacity: 0; }
}`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initMagneticButtons();
  initBackground();
  initParticles();
  runBoot();
});
