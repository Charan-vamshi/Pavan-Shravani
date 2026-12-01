(function () {
  "use strict";

  // 1. HERO BACKGROUND VIDEO (Desktop / Mobile)
  (function initHeroVideo() {
    var video = document.getElementById('heroVideo');
    if (!video) return;
    var DESKTOP_SRC = './desktop_arti.webm';
    var MOBILE_SRC = './mobile_arti.webm';

    function pick() {
      return window.innerWidth >= 768 ? DESKTOP_SRC : MOBILE_SRC;
    }

    function tryPlay() {
      var p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          var resume = function () {
            video.play().catch(function () {});
            document.removeEventListener('touchstart', resume);
            document.removeEventListener('click', resume);
          };
          document.addEventListener('touchstart', resume, { once: true, passive: true });
          document.addEventListener('click', resume, { once: true });
        });
      }
    }

    video.src = pick();
    video.addEventListener('loadedmetadata', tryPlay);
    tryPlay();

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var wanted = pick();
        if (wanted && !video.src.endsWith(wanted.replace('./', ''))) {
          var wasPlaying = !video.paused;
          video.src = wanted;
          if (wasPlaying) tryPlay();
        }
      }, 300);
    });
  })();

  // 2. PRELOADER (minimum 2.2s so guests can read the invocation)
  var fill = document.getElementById('loadFill');
  var pct = document.getElementById('loadPct');
  var preloader = document.getElementById('preloader');
  var site = document.getElementById('site');

  var MIN_PRELOAD_MS = 2200;
  var startTime = Date.now();
  var loadInterval = setInterval(function () {
    var elapsed = Date.now() - startTime;
    var progress = Math.min(100, (elapsed / MIN_PRELOAD_MS) * 100);
    if (fill) fill.style.width = progress + '%';
    if (pct) pct.textContent = 'Loading ' + Math.floor(progress) + '%';

    if (progress >= 100) {
      clearInterval(loadInterval);
      setTimeout(function () {
        if (preloader) preloader.classList.add('hide');
        if (site) site.classList.add('reveal');
      }, 300);
    }
  }, 50);

  setTimeout(function () {
    if (preloader) preloader.classList.add('hide');
    if (site) site.classList.add('reveal');
  }, 6000);

  // 3. DEVOTIONAL GATE OPEN + GANESH HERO AUDIO (scoped to #hero only)
  var doorScene = document.getElementById('door-scene');
  var doorFrame = document.getElementById('doorFrame');
  var bgAudioEl = document.getElementById('bgMusic');
  var heroSection = document.getElementById('hero');
  var opened = false;
  var heroInView = true;

  function playHeroAudio() {
    if (!bgAudioEl || !opened || !heroInView) return;
    bgAudioEl.volume = 0.6;
    var p = bgAudioEl.play();
    if (p && typeof p.catch === 'function') p.catch(function () {});
  }

  function pauseHeroAudio() {
    if (!bgAudioEl || bgAudioEl.paused) return;
    bgAudioEl.pause();
  }

  if (heroSection && 'IntersectionObserver' in window) {
    var heroObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        heroInView = entry.isIntersecting;
        if (heroInView) {
          playHeroAudio();
        } else {
          pauseHeroAudio();
        }
      });
    }, { threshold: 0.3 });
    heroObserver.observe(heroSection);
  }

  function openDoor() {
    if (opened) return;
    opened = true;
    playHeroAudio();

    var leftLeaf = document.querySelector('.door-leaf.left');
    var rightLeaf = document.querySelector('.door-leaf.right');
    if (leftLeaf) leftLeaf.classList.remove('knock-left');
    if (rightLeaf) rightLeaf.classList.remove('knock-right');
    if (leftLeaf) void leftLeaf.offsetWidth;
    if (rightLeaf) void rightLeaf.offsetWidth;

    doorScene.classList.add('opened');
    var doorWall = document.getElementById('doorWall');
    if (doorWall) doorWall.style.opacity = '0';

    setTimeout(function () {
      doorScene.classList.add('dismiss');
    }, 1400);
  }

  if (doorFrame) {
    doorFrame.addEventListener('click', openDoor);
    doorFrame.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDoor();
      }
    });
  }

  // Lock scroll until the envelope is opened
  var scrollLocked = true;
  function lockScroll(on) {
    scrollLocked = on;
    document.documentElement.style.overflow = on ? 'hidden' : '';
    document.body.style.overflow = on ? 'hidden' : '';
  }
  lockScroll(true);

  // 4. HEAVY 3D ENVELOPE OPENING FROM BUTTON POSITION
  var envelopeBtn = document.getElementById('envelopeBtn');
  var envelopeStage = document.getElementById('envelopeStage');
  var stageEnvelope = document.getElementById('stageEnvelope');
  var stageSparkles = document.getElementById('stageSparkles');
  var coupleHero = document.getElementById('couple-hero');
  var envelopeOpened = false;

  function spawnSparkles() {
    if (!stageSparkles) return;
    var cx = window.innerWidth / 2;
    var cy = window.innerHeight / 2;
    for (var i = 0; i < 24; i++) {
      var dot = document.createElement('span');
      dot.className = 'sparkle-dot';
      var angle = (Math.PI * 2 * i) / 24 + (Math.random() * 0.2);
      var dist = 70 + Math.random() * 140;
      dot.style.left = cx + 'px';
      dot.style.top = cy + 'px';
      dot.style.setProperty('--tx', Math.cos(angle) * dist + 'px');
      dot.style.setProperty('--ty', Math.sin(angle) * dist + 'px');
      stageSparkles.appendChild(dot);
      (function (el) {
        setTimeout(function () { el.remove(); }, 1200);
      })(dot);
    }
  }

  function initPetals() {
    var layer = document.getElementById('petalsLayer');
    if (!layer || layer.children.length > 0) return;
    var classes = ['petal-marigold', 'petal-brass', 'petal-rose'];
    for (var i = 0; i < 18; i++) {
      var p = document.createElement('span');
      p.className = 'petal ' + classes[i % classes.length];
      var size = 10 + Math.random() * 10;
      p.style.width = size + 'px';
      p.style.height = (size * 1.25) + 'px';
      p.style.left = (Math.random() * 100) + '%';
      p.style.animationDuration = (6 + Math.random() * 6) + 's';
      p.style.animationDelay = (-Math.random() * 8) + 's';
      p.style.setProperty('--drift', ((Math.random() - 0.5) * 140) + 'px');
      p.style.setProperty('--spin', (260 + Math.random() * 240) + 'deg');
      layer.appendChild(p);
    }
  }

  if (envelopeBtn && envelopeStage && stageEnvelope) {
    envelopeBtn.addEventListener('click', function () {
      if (envelopeOpened) return;
      envelopeOpened = true;

      var rect = envelopeBtn.getBoundingClientRect();
      var startX = rect.left + rect.width / 2;
      var startY = rect.top + rect.height / 2;
      var centerX = window.innerWidth / 2;
      var centerY = window.innerHeight / 2;

      var dx = startX - centerX;
      var dy = startY - centerY;
      var startScale = Math.max(0.35, rect.width / 280);

      // Position stage envelope at exact bottom-right button origin
      stageEnvelope.style.left = (centerX - 140) + 'px';
      stageEnvelope.style.top = (centerY - 98) + 'px';
      stageEnvelope.style.transition = 'none';
      stageEnvelope.style.transform = 'translate3d(' + dx + 'px, ' + dy + 'px, 0) scale(' + startScale + ') rotateX(18deg) rotateY(-16deg) rotateZ(-4deg)';

      envelopeBtn.style.opacity = '0';
      envelopeBtn.style.pointerEvents = 'none';
      envelopeStage.classList.remove('hidden');

      // Force layout before animating to center
      void stageEnvelope.offsetWidth;

      envelopeStage.classList.add('active');
      stageEnvelope.style.transition = 'transform 1.05s cubic-bezier(.16, .85, .3, 1)';
      stageEnvelope.style.transform = 'translate3d(0px, 0px, 0) scale(1) rotateX(0deg) rotateY(0deg) rotateZ(0deg)';

      // Heavy sequential 3D opening
      setTimeout(function () {
        envelopeStage.classList.add('seal-break');
        spawnSparkles();
      }, 950);

      setTimeout(function () {
        envelopeStage.classList.add('flap-open');
      }, 1250);

      setTimeout(function () {
        envelopeStage.classList.add('card-rise');
      }, 1750);

      setTimeout(function () {
        if (coupleHero) {
          coupleHero.classList.remove('hidden');
          coupleHero.classList.add('flex');
        }
        initPetals();
        envelopeStage.classList.add('card-expand');
        lockScroll(false);
        if (coupleHero) {
          coupleHero.scrollIntoView({ behavior: 'instant' });
          setTimeout(function () {
            coupleHero.classList.add('revealed');
          }, 80);
        }
      }, 2650);

      setTimeout(function () {
        envelopeStage.classList.add('hidden');
      }, 3350);
    });
  }
})();
