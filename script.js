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

  // 4. LUXURY ENVELOPE TAP-TO-OPEN
  var envelopeBtn = document.getElementById('envelopeBtn');
  if (envelopeBtn) {
    envelopeBtn.addEventListener('click', function () {
      envelopeBtn.classList.add('opened');
    });
  }
})();
