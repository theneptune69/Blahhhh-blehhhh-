(() => {
  const SNAPCHAT_HANDLE = 'your_snapchat_handle'; // <-- Replace with your real Snapchat username

  const state = {
    gift1Done: false,
    gift2Done: false,
    gift3Done: false,
    gift1Unlocked: false,
    gift2Unlocked: false,
    gift3Unlocked: false,
    pantyAnswer: '',
    braAnswer: '',
    missAnswer: '',
    gift3Dodges: 0,
    noClicks: 0,
    pendingGateGift: null
  };

  const screens = {
    intro: document.getElementById('screen-intro'),
    proposal: document.getElementById('screen-proposal'),
    hub: document.getElementById('screen-hub'),
    gift1: document.getElementById('screen-gift1'),
    gift2: document.getElementById('screen-gift2'),
    gift3: document.getElementById('screen-gift3')
  };

  const toastEl = document.getElementById('toast');
  const burstLayer = document.getElementById('burst-layer');

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[name].classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (name === 'hub') syncGiftHubGlow();
  }

  function playSoftKissSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(980, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.24);
    } catch {}
  }

  function spawnBurst(emojis, count = 28, originX = null, originY = null) {
    const startX = originX ?? window.innerWidth * 0.5;
    const startY = originY ?? window.innerHeight * 0.55;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'burst-item';
      el.textContent = emojis[i % emojis.length];
      el.style.left = `${startX}px`;
      el.style.top = `${startY}px`;
      el.style.setProperty('--tx', `${(Math.random() - 0.5) * 460}px`);
      el.style.setProperty('--ty', `${-80 - Math.random() * 380}px`);
      el.style.setProperty('--rot', `${(Math.random() - 0.5) * 540}deg`);
      el.style.setProperty('--size', `${18 + Math.random() * 18}px`);
      el.style.setProperty('--dur', `${1.6 + Math.random() * 1.4}s`);
      burstLayer.appendChild(el);
      setTimeout(() => el.remove(), 3100);
    }
  }

  // Falling Snowflakes
  const snowLayer = document.getElementById('snow-layer');
  setInterval(() => {
    const flake = document.createElement('span');
    flake.className = 'snowflake';
    flake.textContent = Math.random() > 0.35 ? '❄' : '✦';
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${10 + Math.random() * 12}px`;
    flake.style.setProperty('--drift', `${(Math.random() - 0.5) * 110}px`);
    const dur = 5.5 + Math.random() * 5.5;
    flake.style.animationDuration = `${dur}s`;
    snowLayer.appendChild(flake);
    setTimeout(() => flake.remove(), dur * 1000);
  }, 420);

  // Screen 1 -> Screen 2
  document.getElementById('btn-to-proposal').addEventListener('click', (e) => {
    spawnBurst(['✨', '💖', '🎄'], 16, e.clientX || null, e.clientY || null);
    showScreen('proposal');
  });

  // Screen 2: Proposal NO dodge + YES growth
  const btnNo = document.getElementById('btn-no');
  const btnYes = document.getElementById('btn-yes');
  const catReaction = document.getElementById('cat-reaction');
  const catMouth = document.getElementById('cat-mouth');
  const noMessages = ['Are you sure?', 'Try again baby!', 'Wrong button!', 'Nice try, my wife 😼', 'Nope, press YES!'];

  function dodgeNoButton() {
    state.noClicks += 1;
    const msg = noMessages[(state.noClicks - 1) % noMessages.length];
    catReaction.textContent = msg;
    catMouth.textContent = 'O';
    showToast(msg);

    const dx = (Math.random() - 0.5) * 210;
    const dy = (Math.random() - 0.5) * 120;
    const scale = Math.max(0.55, 1 - state.noClicks * 0.08);
    btnNo.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;

    const yesScale = Math.min(1.65, 1 + state.noClicks * 0.12);
    btnYes.style.transform = `scale(${yesScale})`;
  }

  btnNo.addEventListener('pointerenter', dodgeNoButton);
  btnNo.addEventListener('click', (e) => { e.preventDefault(); dodgeNoButton(); });
  btnYes.addEventListener('click', (e) => {
    spawnBurst(['🎉', '💖', '💍', '✨', '🎄'], 42, e.clientX || null, e.clientY || null);
    showScreen('hub');
  });

  // Screen 3: Gift Hub Glow & State Sync
  const gift1Btn = document.getElementById('gift-1-btn');
  const gift2Btn = document.getElementById('gift-2-btn');
  const gift3Btn = document.getElementById('gift-3-btn');

  function syncGiftHubGlow() {
    gift1Btn.classList.toggle('glow-active', !state.gift1Done);
    gift2Btn.classList.toggle('glow-active', state.gift1Done && !state.gift2Done);
    gift3Btn.classList.toggle('glow-active', state.gift2Done && !state.gift3Done);

    gift1Btn.classList.toggle('done', state.gift1Done);
    gift2Btn.classList.toggle('done', state.gift2Done);
    gift3Btn.classList.toggle('done', state.gift3Done);

    if (state.gift1Done) document.getElementById('gift-1-status').textContent = 'Opened ✓';
    if (state.gift2Done) document.getElementById('gift-2-status').textContent = 'Opened ✓';
    if (state.gift3Done) document.getElementById('gift-3-status').textContent = 'Opened ✓';
  }

  // Question Gate Modal (Gifts 1 & 2)
  const gateModal = document.getElementById('gate-modal');
  const gateQuestion = document.getElementById('gate-question');
  const gateInput = document.getElementById('gate-input');
  const gateForm = document.getElementById('gate-form');

  function openGate(giftNum) {
    state.pendingGateGift = giftNum;
    gateQuestion.textContent = giftNum === 1
      ? '"What the panty colour baby 👉🏻👈🏻😋!?"'
      : '"What\'s the colour of bra darlingg?"';
    gateInput.value = '';
    gateModal.classList.remove('hidden');
    setTimeout(() => gateInput.focus(), 60);
  }

  document.getElementById('gate-cancel').addEventListener('click', () => {
    gateModal.classList.add('hidden');
    state.pendingGateGift = null;
  });

  gateForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = gateInput.value.trim();
    if (!val) return;
    const g = state.pendingGateGift;
    gateModal.classList.add('hidden');

    if (g === 1) {
      state.pantyAnswer = val;
      state.gift1Unlocked = true;
      document.getElementById('gift1-answer-note').textContent = `Ooh "${val}"?! Good girl, enjoy our song 💕`;
      showScreen('gift1');
    } else if (g === 2) {
      state.braAnswer = val;
      state.gift2Unlocked = true;
      document.getElementById('gift2-answer-note').textContent = `"${val}" noted darlingg — welcome to our soft corner 💕`;
      showScreen('gift2');
    }
  });

  gift1Btn.addEventListener('click', () => state.gift1Unlocked ? showScreen('gift1') : openGate(1));
  gift2Btn.addEventListener('click', () => state.gift2Unlocked ? showScreen('gift2') : openGate(2));

  // Gift 3: Runaway Tease (3–4 dodges) -> Kiss Dare
  const teaseLines = ['Too slow baby!', 'Gotta catch it first!', 'Almost got it!', 'Okay okay, one more…!'];
  function dodgeGift3(e) {
    if (state.gift3Unlocked || state.gift3Dodges >= 4) return;
    if (e.type === 'pointerdown') e.preventDefault();
    const msg = teaseLines[state.gift3Dodges % teaseLines.length];
    state.gift3Dodges += 1;
    showToast(msg);

    const x = (Math.random() - 0.5) * 150;
    const y = (Math.random() - 0.5) * 70;
    gift3Btn.style.transform = `translate(${x}px, ${y}px)`;

    if (state.gift3Dodges >= 4) {
      setTimeout(() => {
        gift3Btn.style.transform = 'translate(0, 0)';
        showToast('Fine, you caught it! Tap to open 💋');
      }, 420);
    }
  }
  gift3Btn.addEventListener('pointerenter', dodgeGift3);
  gift3Btn.addEventListener('click', (e) => {
    if (state.gift3Dodges < 4) { dodgeGift3(e); return; }
    state.gift3Unlocked ? showScreen('gift3') : openKissModal();
  });

  // Back buttons completing gifts
  document.querySelectorAll('[data-complete-gift]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = Number(btn.dataset.completeGift);
      if (g === 1) state.gift1Done = true;
      if (g === 2) state.gift2Done = true;
      if (g === 3) state.gift3Done = true;
      audioEl.pause();
      syncAudioUI();
      stopCameraStream();
      showScreen('hub');
    });
  });

  // Shared Audio Player (Gift 1 & Gift 2)
  const audioEl = document.getElementById('custom-song');
  const btnPlay1 = document.getElementById('btn-play-song');
  const btnPlay2 = document.getElementById('btn-play-song-2');
  const vinylDisc = document.getElementById('vinyl-disc');
  const vinylTonearm = document.getElementById('vinyl-tonearm');
  const prog1 = document.getElementById('song-progress');
  const prog2 = document.getElementById('song-progress-2');
  const cur1 = document.getElementById('song-current');
  const cur2 = document.getElementById('song-current-2');
  const dur1 = document.getElementById('song-duration');
  const dur2 = document.getElementById('song-duration-2');
  const audioStatus = document.getElementById('audio-status');

  const fmtTime = (sec) => {
    if (!Number.isFinite(sec)) return '0:00';
    return `${Math.floor(sec / 60)}:${Math.floor(sec % 60).toString().padStart(2, '0')}`;
  };

  function syncAudioUI() {
    const playing = !audioEl.paused;
    vinylDisc.classList.toggle('playing', playing);
    vinylTonearm.classList.toggle('playing', playing);
    btnPlay1.textContent = playing ? '⏸ Pause' : '▶ Play';
    btnPlay2.textContent = playing ? '⏸ Pause Song' : '▶ Play Song';
  }

  async function togglePlay() {
    if (audioEl.paused) {
      try {
        await audioEl.play();
        audioStatus.textContent = 'Playing our Christmas track 💖';
      } catch {
        vinylDisc.classList.toggle('playing');
        vinylTonearm.classList.toggle('playing');
        audioStatus.textContent = 'No song.mp3 found yet — showing vinyl preview.';
        return;
      }
    } else {
      audioEl.pause();
    }
    syncAudioUI();
  }

  btnPlay1.addEventListener('click', togglePlay);
  btnPlay2.addEventListener('click', togglePlay);

  audioEl.addEventListener('loadedmetadata', () => {
    const t = fmtTime(audioEl.duration);
    dur1.textContent = t;
    dur2.textContent = t;
  });

  audioEl.addEventListener('timeupdate', () => {
    if (!audioEl.duration) return;
    const pct = (audioEl.currentTime / audioEl.duration) * 100;
    prog1.value = pct;
    prog2.value = pct;
    const c = fmtTime(audioEl.currentTime);
    const d = fmtTime(audioEl.duration);
    cur1.textContent = c; cur2.textContent = c;
    dur1.textContent = d; dur2.textContent = d;
  });

  [prog1, prog2].forEach(p => {
    p.addEventListener('input', () => {
      if (!audioEl.duration) return;
      audioEl.currentTime = (p.value / 100) * audioEl.duration;
    });
  });

  // Gift 2: "How Much Do You Miss Me?" Interactive Section
  const missChips = document.querySelectorAll('.miss-chip');
  const missSlider = document.getElementById('miss-slider');
  const missPercent = document.getElementById('miss-percent');
  const missReply = document.getElementById('miss-reply');
  const missRecorded = document.getElementById('miss-recorded');

  function showMissAnswer(label) {
    state.missAnswer = label;
    missRecorded.textContent = `You picked: ${label}`;
    missReply.classList.remove('hidden');
  }

  missChips.forEach(chip => {
    chip.addEventListener('click', () => {
      missChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      showMissAnswer(chip.dataset.miss);
      spawnBurst(['💖', '🥺', '✨'], 12);
    });
  });

  missSlider.addEventListener('input', () => {
    missPercent.textContent = `${missSlider.value}%`;
    missChips.forEach(c => c.classList.remove('active'));
    showMissAnswer(`${missSlider.value}% missing you`);
  });

  // Gift 3: Mic & Camera Kiss Verification
  const kissModal = document.getElementById('kiss-modal');
  const tabMic = document.getElementById('tab-mic');
  const tabCam = document.getElementById('tab-cam');
  const panelMic = document.getElementById('panel-mic');
  const panelCam = document.getElementById('panel-cam');
  const micStatus = document.getElementById('mic-status');
  const waveBars = Array.from(document.querySelectorAll('.wave-meter span'));
  const kissVideo = document.getElementById('kiss-video');
  let camStream = null;
  let floatKissTimer = null;

  function stopCameraStream() {
    if (camStream) { camStream.getTracks().forEach(t => t.stop()); camStream = null; }
  }
  function openKissModal() { kissModal.classList.remove('hidden'); }
  document.getElementById('kiss-cancel').addEventListener('click', () => { stopCameraStream(); kissModal.classList.add('hidden'); });

  tabMic.addEventListener('click', () => {
    tabMic.classList.add('active'); tabCam.classList.remove('active');
    panelMic.classList.remove('hidden'); panelCam.classList.add('hidden');
    stopCameraStream();
  });

  tabCam.addEventListener('click', async () => {
    tabCam.classList.add('active'); tabMic.classList.remove('active');
    panelCam.classList.remove('hidden'); panelMic.classList.add('hidden');
    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      kissVideo.srcObject = camStream;
    } catch {
      document.getElementById('cam-status').textContent = 'Camera blocked or unavailable — tap confirm if you blew a kiss!';
    }
  });

  function startContinuousKisses() {
    if (floatKissTimer) return;
    const container = document.getElementById('continuous-kisses');
    floatKissTimer = setInterval(() => {
      const k = document.createElement('span');
      k.className = 'drift-kiss';
      k.textContent = Math.random() > 0.3 ? '💋' : '💕';
      k.style.setProperty('--kx', `${(Math.random() - 0.5) * 180}px`);
      container.appendChild(k);
      setTimeout(() => k.remove(), 3500);
    }, 650);
  }

  function unlockGift3() {
    stopCameraStream();
    kissModal.classList.add('hidden');
    state.gift3Unlocked = true;
    playSoftKissSound();
    spawnBurst(['💋', '😘', '💖', '✨'], 34);
    startContinuousKisses();
    showScreen('gift3');
  }

  document.getElementById('btn-start-mic').addEventListener('click', async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micStatus.textContent = 'Mic API unavailable — try Camera Kiss tab.';
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      let peak = 0;
      micStatus.textContent = 'Listening… send daddy that MWAH! 💋';

      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        if (avg > peak) peak = avg;
        waveBars.forEach((bar, idx) => { bar.style.height = `${Math.max(10, Math.min(52, (data[idx * 4] || 10) * 0.35))}px`; });
        rafId = requestAnimationFrame(tick);
      };
      let rafId = requestAnimationFrame(tick);

      setTimeout(() => {
        cancelAnimationFrame(rafId);
        stream.getTracks().forEach(t => t.stop());
        ctx.close();
        waveBars.forEach(b => { b.style.height = '14px'; });
        if (peak >= 22) unlockGift3();
        else {
          micStatus.textContent = "I didn't hear it! Try again baby";
          showToast("I didn't hear it! Try again baby");
        }
      }, 3000);
    } catch {
      micStatus.textContent = 'Mic permission denied — switch to Camera Kiss to confirm!';
    }
  });

  document.getElementById('btn-confirm-cam').addEventListener('click', unlockGift3);

  // Final Snapchat CTA -> Full-screen kiss shower -> Copy/Open Snapchat -> Return to Intro
  document.getElementById('btn-snapchat').addEventListener('click', async () => {
    playSoftKissSound();
    const rect = document.getElementById('snap-boy').getBoundingClientRect();
    const ox = rect.left + rect.width * 0.5;
    const oy = rect.top + rect.height * 0.65;

    const note = document.getElementById('snap-note');
    note.classList.remove('hidden');
    if (navigator.clipboard && SNAPCHAT_HANDLE !== 'your_snapchat_handle') {
      try {
        await navigator.clipboard.writeText(SNAPCHAT_HANDLE);
        note.textContent = `Copied @${SNAPCHAT_HANDLE} — come straight to daddy on Snapchat 💕`;
      } catch {
        note.textContent = `Find me on Snapchat: @${SNAPCHAT_HANDLE} 💕`;
      }
    } else {
      note.textContent = 'Kiss shower incoming… returning home in a moment 💕';
    }

    const shower = setInterval(() => spawnBurst(['💋', '😘', '💕'], 18, ox, oy), 260);

    setTimeout(() => {
      clearInterval(shower);
      if (SNAPCHAT_HANDLE !== 'your_snapchat_handle') {
        window.open(`https://www.snapchat.com/add/${encodeURIComponent(SNAPCHAT_HANDLE)}`, '_blank', 'noopener');
      }
      state.gift1Done = false; state.gift2Done = false; state.gift3Done = false;
      state.gift1Unlocked = false; state.gift2Unlocked = false; state.gift3Unlocked = false;
      state.gift3Dodges = 0; state.noClicks = 0;
      btnNo.style.transform = ''; btnYes.style.transform = ''; gift3Btn.style.transform = '';
      document.getElementById('gift-1-status').textContent = 'Vinyl & Song';
      document.getElementById('gift-2-status').textContent = 'Photos & Miss Me';
      document.getElementById('gift-3-status').textContent = 'Kiss Vault';
      note.classList.add('hidden');
      showScreen('intro');
    }, 3000);
  });
})();
