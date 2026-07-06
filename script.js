/* ==========================================================================
   PLASTIC POLLUTION — SCRIPT
   Vanilla JS only. Sections: utilities, sound, theme, welcome screen,
   nav + progress bar, scroll reveal, counters, confetti, badges,
   Game 1 Sorting, Game 2 Cleanup, Game 3 True/False, Game 4 Memory,
   Quiz, PWA registration.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /*  SOUND EFFECTS (Web Audio API — no external files needed)           */
  /* ------------------------------------------------------------------ */
  const Sound = (() => {
    let muted = localStorage.getItem('pp_muted') === 'true';
    let ctx = null;

    function getCtx() {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      return ctx;
    }

    function tone(freq, duration = 0.12, type = 'sine', vol = 0.15) {
      if (muted) return;
      try {
        const audioCtx = getCtx();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
      } catch (e) { /* audio unavailable, fail silently */ }
    }

    return {
      correct: () => { tone(660, 0.1); setTimeout(() => tone(880, 0.14), 90); },
      wrong: () => tone(160, 0.25, 'sawtooth', 0.12),
      click: () => tone(440, 0.06, 'triangle', 0.08),
      pop: () => tone(1000, 0.08, 'sine', 0.1),
      win: () => { tone(523, 0.12); setTimeout(() => tone(659, 0.12), 110); setTimeout(() => tone(784, 0.2), 220); },
      isMuted: () => muted,
      toggle: () => { muted = !muted; localStorage.setItem('pp_muted', muted); return muted; }
    };
  })();

  /* ------------------------------------------------------------------ */
  /*  THEME (dark mode)                                                  */
  /* ------------------------------------------------------------------ */
  const themeToggle = document.getElementById('theme-toggle');
  function applyTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    themeToggle.textContent = dark ? '☀️' : '🌙';
    themeToggle.setAttribute('aria-pressed', dark);
    localStorage.setItem('pp_dark', dark);
  }
  applyTheme(localStorage.getItem('pp_dark') === 'true');
  themeToggle.addEventListener('click', () => {
    Sound.click();
    applyTheme(!document.body.classList.contains('dark-mode'));
  });

  /* ------------------------------------------------------------------ */
  /*  SOUND TOGGLE BUTTON                                                */
  /* ------------------------------------------------------------------ */
  const soundToggle = document.getElementById('sound-toggle');
  function refreshSoundBtn() {
    const muted = Sound.isMuted();
    soundToggle.textContent = muted ? '🔇' : '🔊';
    soundToggle.setAttribute('aria-pressed', muted);
  }
  refreshSoundBtn();
  soundToggle.addEventListener('click', () => { Sound.toggle(); refreshSoundBtn(); });

  /* ------------------------------------------------------------------ */
  /*  WELCOME SCREEN                                                     */
  /* ------------------------------------------------------------------ */
  const welcomeScreen = document.getElementById('welcome-screen');
  document.getElementById('enter-site-btn').addEventListener('click', () => {
    Sound.click();
    welcomeScreen.classList.add('hidden');
    document.body.style.overflow = '';
  });
  document.body.style.overflow = 'hidden'; // lock scroll while splash shows

  document.getElementById('start-exploring-btn').addEventListener('click', () => {
    Sound.click();
    document.getElementById('explore').scrollIntoView({ behavior: 'smooth' });
  });

  /* ------------------------------------------------------------------ */
  /*  MOBILE NAV TOGGLE                                                  */
  /* ------------------------------------------------------------------ */
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', open);
  });
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', false);
    });
  });

  /* ------------------------------------------------------------------ */
  /*  PROGRESS BAR — tracks scroll position + section visits             */
  /* ------------------------------------------------------------------ */
  const progressBar = document.getElementById('progress-bar');
  function updateProgressBar() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgressBar, { passive: true });
  updateProgressBar();

  /* Highlight active nav link based on section in view */
  const sections = document.querySelectorAll('main section[id]');
  const navLinkMap = {};
  document.querySelectorAll('.nav-link').forEach(a => { navLinkMap[a.getAttribute('href').slice(1)] = a; });
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const link = navLinkMap[entry.target.id];
      if (link && entry.isIntersecting) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active-link'));
        link.classList.add('active-link');
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px' });
  sections.forEach(s => sectionObserver.observe(s));

  /* ------------------------------------------------------------------ */
  /*  SCROLL REVEAL ANIMATIONS                                           */
  /* ------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ------------------------------------------------------------------ */
  /*  ANIMATED COUNTERS                                                  */
  /* ------------------------------------------------------------------ */
  const counters = document.querySelectorAll('.stat-number');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1400;
      const start = performance.now();
      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  /* ------------------------------------------------------------------ */
  /*  CONFETTI                                                           */
  /* ------------------------------------------------------------------ */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const cctx = confettiCanvas.getContext('2d');
  let confettiPieces = [];
  let confettiRunning = false;

  function resizeConfettiCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfettiCanvas);
  resizeConfettiCanvas();

  function launchConfetti() {
    const colors = ['#17C3B2', '#7FF4E5', '#0E8E82', '#F4FBFA', '#0B2A45'];
    confettiPieces = Array.from({ length: 120 }, () => ({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 200,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedY: 2 + Math.random() * 3,
      speedX: -2 + Math.random() * 4,
      rotation: Math.random() * 360,
      rotSpeed: -6 + Math.random() * 12
    }));
    if (!confettiRunning) {
      confettiRunning = true;
      requestAnimationFrame(animateConfetti);
    }
    setTimeout(() => { confettiPieces = []; }, 3200);
  }

  function animateConfetti() {
    cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    if (confettiPieces.length === 0) { confettiRunning = false; return; }
    confettiPieces.forEach(p => {
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotSpeed;
      cctx.save();
      cctx.translate(p.x, p.y);
      cctx.rotate((p.rotation * Math.PI) / 180);
      cctx.fillStyle = p.color;
      cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      cctx.restore();
    });
    confettiPieces = confettiPieces.filter(p => p.y < confettiCanvas.height + 30);
    requestAnimationFrame(animateConfetti);
  }

  /* ------------------------------------------------------------------ */
  /*  BADGES                                                             */
  /* ------------------------------------------------------------------ */
  const badgeNames = {
    sorting: 'Sorter', cleanup: 'Cleaner', truefalse: 'Fact Checker',
    memory: 'Memory Master', quiz: 'Quiz Champion'
  };
  const badgeToast = document.getElementById('badge-toast');

  function earnBadge(key) {
    const already = localStorage.getItem('pp_badge_' + key) === 'true';
    localStorage.setItem('pp_badge_' + key, 'true');
    const el = document.querySelector(`.badge-item[data-badge="${key}"]`);
    if (el) el.classList.add('earned');
    if (!already) {
      badgeToast.textContent = `🏅 Badge earned: ${badgeNames[key]}!`;
      badgeToast.classList.add('show');
      setTimeout(() => badgeToast.classList.remove('show'), 2600);
    }
  }
  function loadBadges() {
    Object.keys(badgeNames).forEach(key => {
      if (localStorage.getItem('pp_badge_' + key) === 'true') {
        const el = document.querySelector(`.badge-item[data-badge="${key}"]`);
        if (el) el.classList.add('earned');
      }
    });
  }
  loadBadges();

  /* ==================================================================== */
  /*  GAME TABS SWITCHING                                                  */
  /* ==================================================================== */
  const gameTabs = document.querySelectorAll('.game-tab');
  const gamePanels = document.querySelectorAll('.game-panel');
  gameTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      Sound.click();
      gameTabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
      gamePanels.forEach(p => p.classList.remove('active'));
      document.getElementById('game-' + tab.dataset.game).classList.add('active');
    });
  });

  /* ==================================================================== */
  /*  GAME 1 — PLASTIC SORTING                                            */
  /* ==================================================================== */
  const sortingItems = [
    { emoji: '🍶', name: 'Plastic bottle', bin: 'plastic' },
    { emoji: '🛍️', name: 'Plastic bag', bin: 'plastic' },
    { emoji: '🥤', name: 'Plastic cup', bin: 'plastic' },
    { emoji: '🧴', name: 'Shampoo bottle', bin: 'plastic' },
    { emoji: '📰', name: 'Newspaper', bin: 'paper' },
    { emoji: '📦', name: 'Cardboard box', bin: 'paper' },
    { emoji: '📄', name: 'Paper sheet', bin: 'paper' },
    { emoji: '🍾', name: 'Glass bottle', bin: 'glass' },
    { emoji: '🫙', name: 'Glass jar', bin: 'glass' },
    { emoji: '🍎', name: 'Food scraps', bin: 'general' }
  ];
  let sortingDeck = [], sortingIndex = 0, sortingScore = 0;

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function initSorting() {
    sortingDeck = shuffle(sortingItems);
    sortingIndex = 0;
    sortingScore = 0;
    document.getElementById('sorting-score').textContent = '0';
    document.getElementById('sorting-result').hidden = true;
    document.getElementById('sorting-feedback').textContent = '';
    showSortingItem();
  }

  function showSortingItem() {
    if (sortingIndex >= sortingDeck.length) {
      finishSorting();
      return;
    }
    document.getElementById('sorting-count').textContent = sortingIndex + 1;
    const item = sortingDeck[sortingIndex];
    const el = document.getElementById('sorting-item');
    el.textContent = item.emoji;
    el.dataset.bin = item.bin;
    el.setAttribute('aria-label', item.name);
  }

  function finishSorting() {
    document.getElementById('sorting-result').hidden = false;
    document.getElementById('sorting-final').textContent = sortingScore;
    document.querySelector('.sorting-item-stage').style.visibility = 'hidden';
    document.getElementById('bins-row').style.visibility = 'hidden';
    if (sortingScore >= 7) { earnBadge('sorting'); launchConfetti(); Sound.win(); }
  }

  function handleSortingAttempt(chosenBin) {
    const el = document.getElementById('sorting-item');
    const correctBin = el.dataset.bin;
    const binEl = document.querySelector(`.bin[data-bin="${chosenBin}"]`);
    const feedback = document.getElementById('sorting-feedback');
    if (chosenBin === correctBin) {
      sortingScore++;
      Sound.correct();
      feedback.textContent = 'Correct! ✅';
      binEl.classList.add('correct-flash');
    } else {
      Sound.wrong();
      feedback.textContent = `Not quite — that belongs in ${correctBin}.`;
      binEl.classList.add('wrong-flash');
    }
    document.getElementById('sorting-score').textContent = sortingScore;
    setTimeout(() => {
      binEl.classList.remove('correct-flash', 'wrong-flash');
      feedback.textContent = '';
      sortingIndex++;
      showSortingItem();
    }, 700);
  }

  // Drag events (desktop)
  const sortingItemEl = document.getElementById('sorting-item');
  sortingItemEl.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('text/plain', 'drag');
    sortingItemEl.classList.add('dragging');
  });
  sortingItemEl.addEventListener('dragend', () => sortingItemEl.classList.remove('dragging'));

  document.querySelectorAll('.bin').forEach(bin => {
    bin.addEventListener('dragover', (e) => { e.preventDefault(); bin.classList.add('drag-over'); });
    bin.addEventListener('dragleave', () => bin.classList.remove('drag-over'));
    bin.addEventListener('drop', (e) => {
      e.preventDefault();
      bin.classList.remove('drag-over');
      handleSortingAttempt(bin.dataset.bin);
    });
    // Tap-to-sort for mobile (no native drag support needed)
    bin.addEventListener('click', () => {
      if (document.getElementById('sorting-result').hidden === false) return;
      handleSortingAttempt(bin.dataset.bin);
    });
  });
  // Keyboard support: focus item then press 1-4
  sortingItemEl.addEventListener('keydown', (e) => {
    const map = { '1': 'plastic', '2': 'paper', '3': 'glass', '4': 'general' };
    if (map[e.key]) handleSortingAttempt(map[e.key]);
  });

  document.getElementById('sorting-restart').addEventListener('click', () => {
    document.querySelector('.sorting-item-stage').style.visibility = 'visible';
    document.getElementById('bins-row').style.visibility = 'visible';
    initSorting();
  });

  initSorting();

  /* ==================================================================== */
  /*  GAME 2 — OCEAN CLEANUP                                              */
  /* ==================================================================== */
  const cleanupStage = document.getElementById('cleanup-stage');
  const cleanupStartBtn = document.getElementById('cleanup-start');
  let cleanupInterval = null, cleanupSpawnTimeout = null, cleanupTimeLeft = 60, cleanupScore = 0, cleanupRunning = false;
  const plasticEmojis = ['🛍️', '🥤', '🍶', '🧴', '🥡'];

  const cleanupHighScoreEl = document.getElementById('cleanup-highscore');
  cleanupHighScoreEl.textContent = localStorage.getItem('pp_cleanup_highscore') || '0';

  function startCleanupGame() {
    cleanupRunning = true;
    cleanupScore = 0;
    cleanupTimeLeft = 60;
    document.getElementById('cleanup-score').textContent = '0';
    document.getElementById('cleanup-timer').textContent = '60';
    cleanupStartBtn.remove();
    cleanupInterval = setInterval(() => {
      cleanupTimeLeft--;
      document.getElementById('cleanup-timer').textContent = cleanupTimeLeft;
      if (cleanupTimeLeft <= 0) endCleanupGame();
    }, 1000);
    spawnPlastic();
  }

  function spawnPlastic() {
    if (!cleanupRunning) return;
    const elapsed = 60 - cleanupTimeLeft;
    const speed = Math.max(2.2, 5 - elapsed * 0.04); // gets faster (harder) over time
    const spawnDelay = Math.max(380, 950 - elapsed * 8);

    const btn = document.createElement('button');
    btn.className = 'cleanup-plastic';
    btn.textContent = plasticEmojis[Math.floor(Math.random() * plasticEmojis.length)];
    btn.setAttribute('aria-label', 'Floating plastic — tap to remove');
    const stageW = cleanupStage.clientWidth;
    const stageH = cleanupStage.clientHeight;
    const startX = stageW + 20;
    const y = 20 + Math.random() * (stageH - 80);
    btn.style.top = y + 'px';
    btn.style.left = startX + 'px';
    btn.style.setProperty('--dx', (stageW + 100) + 'px');
    btn.style.animationDuration = speed + 's';
    cleanupStage.appendChild(btn);

    let clicked = false;
    btn.addEventListener('click', () => {
      if (clicked) return;
      clicked = true;
      cleanupScore++;
      Sound.pop();
      document.getElementById('cleanup-score').textContent = cleanupScore;
      const pop = document.createElement('div');
      pop.className = 'cleanup-pop';
      pop.textContent = '+1';
      pop.style.left = btn.style.left;
      pop.style.top = btn.style.top;
      cleanupStage.appendChild(pop);
      setTimeout(() => pop.remove(), 700);
      btn.remove();
    });

    btn.addEventListener('animationend', () => { if (!clicked) btn.remove(); });

    cleanupSpawnTimeout = setTimeout(spawnPlastic, spawnDelay);
  }

  function endCleanupGame() {
    cleanupRunning = false;
    clearInterval(cleanupInterval);
    clearTimeout(cleanupSpawnTimeout);
    document.querySelectorAll('.cleanup-plastic').forEach(el => el.remove());

    const highScore = parseInt(localStorage.getItem('pp_cleanup_highscore') || '0', 10);
    let newHigh = false;
    if (cleanupScore > highScore) {
      localStorage.setItem('pp_cleanup_highscore', cleanupScore);
      cleanupHighScoreEl.textContent = cleanupScore;
      newHigh = true;
    }
    earnBadge('cleanup');
    Sound.win();
    launchConfetti();

    const resultBtn = document.createElement('button');
    resultBtn.className = 'btn btn-primary';
    resultBtn.id = 'cleanup-start';
    resultBtn.textContent = `Score: ${cleanupScore}${newHigh ? ' — New High Score! 🎉' : ''} — Play Again`;
    resultBtn.addEventListener('click', () => { resultBtn.remove(); startCleanupGame(); });
    cleanupStage.appendChild(resultBtn);
  }

  cleanupStartBtn.addEventListener('click', startCleanupGame);

  /* ==================================================================== */
  /*  GAME 3 — TRUE OR FALSE                                              */
  /* ==================================================================== */
  const tfQuestions = [
    { text: 'Plastic bottles can take around 450 years to decompose.', answer: true },
    { text: 'Most plastic that has ever been made has been successfully recycled.', answer: false },
    { text: 'Microplastics have been found inside the human body.', answer: true },
    { text: 'Recycling alone can fully solve the plastic pollution problem.', answer: false },
    { text: 'Sea turtles sometimes mistake plastic bags for jellyfish.', answer: true },
    { text: 'Around 8 million tonnes of plastic enter the ocean every year.', answer: true },
    { text: 'Glass breaks down faster in the ocean than plastic does.', answer: false },
    { text: 'The Great Pacific Garbage Patch is a floating collection of marine debris.', answer: true },
    { text: 'All plastic items are recyclable everywhere in the world.', answer: false },
    { text: 'Over 700 marine species are known to be affected by plastic.', answer: true },
    { text: 'Single-use plastic items are designed to be used many times.', answer: false },
    { text: 'Plastic straws and cutlery are common items found on beaches.', answer: true },
    { text: 'Microfibres from synthetic clothing can pollute waterways when washed.', answer: true },
    { text: 'Plastic pollution only affects ocean animals, not humans.', answer: false },
    { text: 'Reusable bags and bottles can help reduce plastic waste.', answer: true }
  ];
  let tfDeck = [], tfIndex = 0, tfScore = 0;

  function initTF() {
    tfDeck = shuffle(tfQuestions);
    tfIndex = 0; tfScore = 0;
    document.getElementById('tf-score').textContent = '0';
    document.getElementById('tf-result').hidden = true;
    document.getElementById('tf-feedback').textContent = '';
    document.querySelector('.tf-buttons').style.display = 'flex';
    showTFQuestion();
  }

  function showTFQuestion() {
    if (tfIndex >= tfDeck.length) { finishTF(); return; }
    document.getElementById('tf-count').textContent = tfIndex + 1;
    document.getElementById('tf-statement').textContent = tfDeck[tfIndex].text;
  }

  function finishTF() {
    document.getElementById('tf-result').hidden = false;
    document.getElementById('tf-final').textContent = tfScore;
    document.querySelector('.tf-buttons').style.display = 'none';
    document.getElementById('tf-statement').textContent = 'Quiz complete!';
    if (tfScore >= 10) { earnBadge('truefalse'); launchConfetti(); Sound.win(); }
  }

  function answerTF(userAnswer) {
    if (tfIndex >= tfDeck.length) return;
    const correct = tfDeck[tfIndex].answer;
    const feedback = document.getElementById('tf-feedback');
    if (userAnswer === correct) {
      tfScore++;
      Sound.correct();
      feedback.textContent = 'Correct! ✅';
      feedback.style.color = 'var(--teal-dark)';
    } else {
      Sound.wrong();
      feedback.textContent = `Incorrect — the answer was ${correct ? 'True' : 'False'}.`;
      feedback.style.color = '#c44';
    }
    document.getElementById('tf-score').textContent = tfScore;
    setTimeout(() => {
      feedback.textContent = '';
      tfIndex++;
      showTFQuestion();
    }, 900);
  }

  document.getElementById('tf-true').addEventListener('click', () => answerTF(true));
  document.getElementById('tf-false').addEventListener('click', () => answerTF(false));
  document.getElementById('tf-restart').addEventListener('click', initTF);
  initTF();

  /* ==================================================================== */
  /*  GAME 4 — MEMORY MATCH                                               */
  /* ==================================================================== */
  const memorySymbols = [
    { key: 'turtle', emoji: '🐢' },
    { key: 'bottle', emoji: '🍶' },
    { key: 'bag', emoji: '🛍️' },
    { key: 'fish', emoji: '🐟' },
    { key: 'recycle', emoji: '♻️' },
    { key: 'ocean', emoji: '🌊' }
  ];
  let memoryMoves = 0, memoryMatches = 0, memoryFirstCard = null, memoryLock = false, memoryStartTime = null, memoryTimerInterval = null;

  function initMemory() {
    const grid = document.getElementById('memory-grid');
    grid.innerHTML = '';
    memoryMoves = 0; memoryMatches = 0; memoryFirstCard = null; memoryLock = false;
    document.getElementById('memory-moves').textContent = '0';
    document.getElementById('memory-time').textContent = '0s';
    document.getElementById('memory-result').hidden = true;
    clearInterval(memoryTimerInterval);
    memoryStartTime = null;

    const deck = shuffle([...memorySymbols, ...memorySymbols]);
    deck.forEach((item, i) => {
      const card = document.createElement('div');
      card.className = 'memory-card';
      card.dataset.key = item.key;
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', 'Memory card, face down');
      card.innerHTML = `
        <div class="memory-card-inner">
          <div class="memory-face memory-front">?</div>
          <div class="memory-face memory-back">${item.emoji}</div>
        </div>`;
      card.addEventListener('click', () => flipMemoryCard(card));
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipMemoryCard(card); } });
      grid.appendChild(card);
    });
  }

  function flipMemoryCard(card) {
    if (memoryLock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
    if (!memoryStartTime) {
      memoryStartTime = Date.now();
      memoryTimerInterval = setInterval(() => {
        document.getElementById('memory-time').textContent = Math.floor((Date.now() - memoryStartTime) / 1000) + 's';
      }, 1000);
    }
    Sound.click();
    card.classList.add('flipped');

    if (!memoryFirstCard) {
      memoryFirstCard = card;
      return;
    }
    memoryMoves++;
    document.getElementById('memory-moves').textContent = memoryMoves;

    if (card.dataset.key === memoryFirstCard.dataset.key) {
      card.classList.add('matched');
      memoryFirstCard.classList.add('matched');
      Sound.correct();
      memoryMatches++;
      memoryFirstCard = null;
      if (memoryMatches === memorySymbols.length) finishMemory();
    } else {
      memoryLock = true;
      Sound.wrong();
      setTimeout(() => {
        card.classList.remove('flipped');
        memoryFirstCard.classList.remove('flipped');
        memoryFirstCard = null;
        memoryLock = false;
      }, 800);
    }
  }

  function finishMemory() {
    clearInterval(memoryTimerInterval);
    const totalTime = Math.floor((Date.now() - memoryStartTime) / 1000);
    document.getElementById('memory-final-moves').textContent = memoryMoves;
    document.getElementById('memory-final-time').textContent = totalTime + 's';
    document.getElementById('memory-result').hidden = false;
    earnBadge('memory');
    Sound.win();
    launchConfetti();
  }

  document.getElementById('memory-restart').addEventListener('click', initMemory);
  initMemory();

  /* ==================================================================== */
  /*  QUIZ — 20 QUESTIONS, RANDOM ORDER, SCORE + EXPLANATIONS             */
  /* ==================================================================== */
  const quizBank = [
    { q: 'How many tonnes of plastic are estimated to enter the ocean each year?', options: ['80,000', '8 million', '80 million', '800'], correct: 1, exp: 'Around 8 million tonnes of plastic enter the ocean every year, according to widely-cited research.' },
    { q: 'About how long can a plastic bottle take to break down?', options: ['5 years', '50 years', '450 years', '4,500 years'], correct: 2, exp: 'A plastic bottle can take around 450 years to break down in the environment.' },
    { q: 'What are microplastics?', options: ['A type of biodegradable plastic', 'Plastic fragments smaller than 5mm', 'A recycling symbol', 'Plastic used only in medicine'], correct: 1, exp: 'Microplastics are tiny plastic fragments, generally smaller than 5mm.' },
    { q: 'Roughly how many marine species are affected by plastic pollution?', options: ['70', '700', '7,000', '70,000'], correct: 1, exp: 'More than 700 marine species are known to be affected by plastic pollution.' },
    { q: 'What percentage of all plastic ever made has been recycled?', options: ['Less than 10%', 'About 50%', 'About 75%', 'Almost 100%'], correct: 0, exp: 'Less than 10% of all plastic ever produced has actually been recycled.' },
    { q: 'Which of these is a source of ocean plastic?', options: ['Rivers and drains', 'Only ships at sea', 'Only factories', 'Volcanic activity'], correct: 0, exp: 'Much ocean plastic starts on land and is carried to the sea via rivers and drains.' },
    { q: 'Why do sea turtles sometimes eat plastic bags?', options: ['They taste like food', 'They mistake them for jellyfish', 'They are attracted to color', 'They are forced to'], correct: 1, exp: 'Floating plastic bags can resemble jellyfish, a common food for turtles.' },
    { q: 'What is the Great Pacific Garbage Patch?', options: ['An island made of rock', 'A large collection of floating marine debris', 'A recycling factory', 'A protected marine park'], correct: 1, exp: 'It is a large area of the Pacific Ocean where floating plastic debris accumulates.' },
    { q: 'Which material breaks down fastest in the environment?', options: ['Plastic', 'Glass', 'Food waste', 'Polystyrene'], correct: 2, exp: 'Food waste (organic matter) decomposes far faster than plastic, glass, or polystyrene.' },
    { q: 'Where have microplastics been found?', options: ['Only in oceans', 'Only in landfills', 'In food, water and the human body', 'Only in Antarctica'], correct: 2, exp: 'Microplastics have been detected in food, drinking water, and even inside the human body.' },
    { q: 'Which of these is a single-use plastic item?', options: ['A reusable lunchbox', 'A plastic drinking straw', 'A metal water bottle', 'A cotton tote bag'], correct: 1, exp: 'Plastic straws are typically used once and then thrown away.' },
    { q: 'What is a simple way to reduce plastic waste?', options: ['Use more plastic bags', 'Buy more bottled water', 'Carry a reusable bottle', 'Burn plastic waste at home'], correct: 2, exp: 'Carrying a reusable bottle avoids the need for single-use plastic bottles.' },
    { q: 'Why isn\'t recycling alone enough to solve plastic pollution?', options: ['Recycling is illegal in most places', 'Most plastic is never actually recycled', 'Recycled plastic is dangerous', 'There is no plastic left to recycle'], correct: 1, exp: 'The majority of plastic produced is never recycled, so reducing use matters just as much.' },
    { q: 'What can washing synthetic clothing release into water?', options: ['Microfibres', 'Only soap', 'Cotton dust', 'Nothing harmful'], correct: 0, exp: 'Synthetic fabrics can shed tiny plastic microfibres during washing, which enter waterways.' },
    { q: 'Which action helps protect oceans directly?', options: ['Joining a beach clean-up', 'Leaving litter on the sand', 'Using more plastic packaging', 'Ignoring recycling rules'], correct: 0, exp: 'Beach and river clean-ups directly remove plastic waste before it can reach the ocean.' },
    { q: 'What percentage best reflects how much of ocean plastic comes from land-based sources?', options: ['Almost none', 'A small minority', 'The majority', 'Exactly half'], correct: 2, exp: 'The majority of ocean plastic originates from land-based activities.' },
    { q: 'Which everyday swap reduces plastic bag use?', options: ['Reusable shopping bags', 'Extra plastic bags', 'Plastic wrap', 'Plastic bottles'], correct: 0, exp: 'Reusable shopping bags replace the need for single-use plastic bags.' },
    { q: 'What happens to large plastic items over time in the ocean?', options: ['They vanish completely', 'They break into smaller microplastics', 'They turn into glass', 'They sink and disappear forever'], correct: 1, exp: 'Ocean plastic breaks into smaller and smaller pieces, eventually forming microplastics.' },
    { q: 'Which of these best describes recycling correctly?', options: ['Cleaning and sorting items as per local rules', 'Throwing everything into one bin', 'Burning plastic in the garden', 'Burying plastic underground'], correct: 0, exp: 'Correct recycling means cleaning and sorting items according to local guidelines.' },
    { q: 'What is one way individuals can influence others on plastic pollution?', options: ['Keep it a secret', 'Encourage friends and family to reduce plastic use', 'Avoid discussing it', 'Only focus on themselves'], correct: 1, exp: 'Sharing knowledge and encouraging others helps spread positive habits through communities.' }
  ];

  let quizOrder = [], quizIndex = 0, quizScore = 0, quizAnswered = false, quizReview = [];

  function initQuiz() {
    quizOrder = shuffle(quizBank).map(q => ({ ...q, shuffledOptions: shuffleOptions(q) }));
    quizIndex = 0; quizScore = 0; quizReview = [];
    document.getElementById('quiz-intro').hidden = false;
    document.getElementById('quiz-play').hidden = true;
    document.getElementById('quiz-results').hidden = true;
  }

  function shuffleOptions(q) {
    const opts = q.options.map((text, i) => ({ text, isCorrect: i === q.correct }));
    return shuffle(opts);
  }

  function startQuiz() {
    document.getElementById('quiz-intro').hidden = true;
    document.getElementById('quiz-play').hidden = false;
    document.getElementById('quiz-score').textContent = '0';
    showQuizQuestion();
  }

  function showQuizQuestion() {
    quizAnswered = false;
    const item = quizOrder[quizIndex];
    document.getElementById('quiz-count').textContent = quizIndex + 1;
    document.getElementById('quiz-progress-fill').style.width = ((quizIndex) / quizOrder.length * 100) + '%';
    document.getElementById('quiz-question').textContent = item.q;
    document.getElementById('quiz-explanation').hidden = true;
    document.getElementById('quiz-next-btn').hidden = true;

    const optionsWrap = document.getElementById('quiz-options');
    optionsWrap.innerHTML = '';
    item.shuffledOptions.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.textContent = opt.text;
      btn.addEventListener('click', () => selectQuizAnswer(btn, opt, item));
      optionsWrap.appendChild(btn);
    });
  }

  function selectQuizAnswer(btn, opt, item) {
    if (quizAnswered) return;
    quizAnswered = true;
    const allBtns = document.querySelectorAll('.quiz-option');
    allBtns.forEach(b => b.disabled = true);

    if (opt.isCorrect) {
      btn.classList.add('correct');
      quizScore++;
      Sound.correct();
      quizReview.push({ q: item.q, correct: true });
    } else {
      btn.classList.add('incorrect');
      Sound.wrong();
      allBtns.forEach(b => { if (b.textContent === item.shuffledOptions.find(o => o.isCorrect).text) b.classList.add('correct'); });
      quizReview.push({ q: item.q, correct: false });
    }
    document.getElementById('quiz-score').textContent = quizScore;

    const expEl = document.getElementById('quiz-explanation');
    expEl.textContent = '💡 ' + item.exp;
    expEl.hidden = false;
    document.getElementById('quiz-next-btn').hidden = false;
  }

  document.getElementById('quiz-next-btn').addEventListener('click', () => {
    quizIndex++;
    if (quizIndex >= quizOrder.length) {
      finishQuiz();
    } else {
      showQuizQuestion();
    }
  });

  function finishQuiz() {
    document.getElementById('quiz-play').hidden = true;
    document.getElementById('quiz-results').hidden = false;
    document.getElementById('quiz-progress-fill').style.width = '100%';
    const pct = Math.round((quizScore / quizOrder.length) * 100);
    document.getElementById('quiz-final-score').textContent = `${quizScore} / ${quizOrder.length}`;
    document.getElementById('quiz-final-percent').textContent = `That's ${pct}% correct!`;

    const reviewWrap = document.getElementById('quiz-review');
    reviewWrap.innerHTML = '<h4>Review</h4>' + quizReview.map(r =>
      `<div class="review-item ${r.correct ? 'right' : 'wrong'}">${r.correct ? '✅' : '❌'} ${r.q}</div>`
    ).join('');

    if (pct >= 70) { earnBadge('quiz'); }
    launchConfetti();
    Sound.win();
  }

  document.getElementById('quiz-start-btn').addEventListener('click', startQuiz);
  document.getElementById('quiz-restart-btn').addEventListener('click', initQuiz);
  initQuiz();

  /* ------------------------------------------------------------------ */
  /*  PWA — Service worker registration (offline support)                */
  /* ------------------------------------------------------------------ */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {
        /* Offline support unavailable (e.g. running from file://) — safe to ignore */
      });
    });
  }

})();
