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

  // 3. DEVOTIONAL GATE OPEN + GANESH HERO AUDIO
  var doorScene = document.getElementById('door-scene');
  var doorFrame = document.getElementById('doorFrame');
  var bgAudioEl = document.getElementById('bgMusic');
  var weddingAudioEl = document.getElementById('weddingMusic');
  var musicToggleBtn = document.getElementById('musicToggleBtn');
  var musicIconOn = document.getElementById('musicIconOn');
  var musicIconOff = document.getElementById('musicIconOff');
  var heroSection = document.getElementById('hero');
  var heroVideo = document.getElementById('heroVideo');
  var opened = false;
  var audioFadeTimer = null;
  var weddingFadeTimer = null;

  function playHeroAudio() {
    if (!bgAudioEl) return;
    if (audioFadeTimer) { clearInterval(audioFadeTimer); audioFadeTimer = null; }
    bgAudioEl.volume = 0.6;
    var p = bgAudioEl.play();
    if (p && typeof p.catch === 'function') p.catch(function () {});
  }

  // Smooth slope fade-out when envelope is tapped
  function fadeOutHeroAudio(durationMs) {
    if (!bgAudioEl || bgAudioEl.paused) return;
    if (audioFadeTimer) clearInterval(audioFadeTimer);
    var startVol = bgAudioEl.volume || 0.6;
    var steps = 40;
    var step = 0;
    audioFadeTimer = setInterval(function () {
      step++;
      var progress = step / steps;
      var curve = 0.5 * (1 + Math.cos(Math.PI * progress));
      bgAudioEl.volume = Math.max(0, startVol * curve);
      if (step >= steps) {
        clearInterval(audioFadeTimer);
        audioFadeTimer = null;
        bgAudioEl.pause();
        bgAudioEl.volume = 0;
      }
    }, (durationMs || 2000) / steps);
  }

  // Smooth slope fade-in for scrollable wedding pages BGM
  function fadeInWeddingAudio(durationMs) {
    if (!weddingAudioEl) return;
    if (weddingFadeTimer) clearInterval(weddingFadeTimer);
    weddingAudioEl.volume = 0;
    var p = weddingAudioEl.play();
    if (p && typeof p.catch === 'function') p.catch(function () {});
    var targetVol = 0.55;
    var steps = 40;
    var step = 0;
    weddingFadeTimer = setInterval(function () {
      step++;
      var progress = step / steps;
      var curve = 0.5 * (1 - Math.cos(Math.PI * progress));
      weddingAudioEl.volume = Math.min(targetVol, targetVol * curve);
      if (step >= steps) {
        clearInterval(weddingFadeTimer);
        weddingFadeTimer = null;
      }
    }, (durationMs || 2200) / steps);
  }

  function updateMusicIcon() {
    if (!weddingAudioEl || !musicIconOn || !musicIconOff) return;
    var paused = weddingAudioEl.paused;
    musicIconOn.classList.toggle('hidden', paused);
    musicIconOff.classList.toggle('hidden', !paused);
  }

  if (musicToggleBtn && weddingAudioEl) {
    musicToggleBtn.addEventListener('click', function () {
      if (weddingAudioEl.paused) {
        weddingAudioEl.volume = 0.55;
        weddingAudioEl.play().catch(function () {});
      } else {
        weddingAudioEl.pause();
      }
      updateMusicIcon();
    });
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

  // 4. REFERENCE ENVELOPE <-> LETTER ANIMATION + INTERACTIVE COUPLE HERO
  var envelopeBtn = document.getElementById('envelopeBtn');
  var inviteFlap = document.getElementById('inviteFlap');
  var inviteFlapBack = document.getElementById('inviteFlapBack');
  var inviteCardInner = document.getElementById('inviteCardInner');
  var inviteSeal = document.getElementById('inviteSeal');
  var envTapHand = document.getElementById('envTapHand');
  var letterOverlay = document.getElementById('letterOverlay');
  var letterCard = document.getElementById('letterCard');
  var letterTitle = document.getElementById('letterTitle');
  var letterNames = document.getElementById('letterNames');
  var letterTop = document.getElementById('letterTop');
  var letterBottom = document.getElementById('letterBottom');
  var coupleHero = document.getElementById('couple-hero');
  var countdownSection = document.getElementById('countdown-section');
  var eventsSection = document.getElementById('events-section');
  var coupleMotionWrap = document.getElementById('coupleMotionWrap');
  var envelopeOpened = false;

  if (envelopeBtn) envelopeBtn.style.transition = 'opacity .5s ease';

  function placeCard(r) {
    letterCard.style.left = r.left + 'px';
    letterCard.style.top = r.top + 'px';
    letterCard.style.width = r.width + 'px';
    letterCard.style.height = r.height + 'px';
  }
  function fullRect() {
    return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  }
  function setFonts(t, n) {
    letterTitle.style.fontSize = t + 'px';
    letterNames.style.fontSize = n + 'px';
    letterTop.style.fontSize = (t * 0.42) + 'px';
    letterBottom.style.fontSize = (n * 0.78) + 'px';
  }
  function smallFonts(w) { setFonts(w * 0.13, w * 0.10); }
  function fullFonts() {
    var w = window.innerWidth;
    setFonts(Math.min(w * 0.105, 50), Math.min(w * 0.085, 40));
  }

  function initPetals() {
    var layer = document.getElementById('petalsLayer');
    if (!layer || layer.children.length > 0) return;
    var classes = ['petal-marigold', 'petal-brass', 'petal-rose'];
    var count = window.innerWidth < 640 ? 18 : 28;
    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      p.className = 'petal ' + classes[i % classes.length];
      var size = 9 + Math.random() * 10;
      p.style.width = size + 'px';
      p.style.height = (size * 0.85) + 'px';
      p.style.left = (Math.random() * 100) + '%';
      p.style.animationDuration = (9 + Math.random() * 8) + 's';
      p.style.animationDelay = (-Math.random() * 10) + 's';
      p.style.setProperty('--drift', Math.round((Math.random() - 0.5) * 200) + 'px');
      p.style.setProperty('--spin', Math.round(180 + Math.random() * 360) + 'deg');
      layer.appendChild(p);
    }
  }

  function initInteractiveMotion() {
    if (!coupleHero || !coupleMotionWrap) return;
    function tilt(clientX, clientY) {
      var nx = (clientX / window.innerWidth - 0.5) * 2;
      var ny = (clientY / window.innerHeight - 0.5) * 2;
      coupleMotionWrap.style.transform = 'translate3d(' + (-nx * 10) + 'px, ' + (-ny * 10) + 'px, 0) scale(1.02)';
    }
    coupleHero.addEventListener('pointermove', function (e) {
      tilt(e.clientX, e.clientY);
    }, { passive: true });
    coupleHero.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches[0]) tilt(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    // Subtle mobile tilt parallax when DeviceOrientation is permitted
    window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null || e.beta == null) return;
      var gx = Math.max(-1, Math.min(1, e.gamma / 25));
      var gy = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
      coupleMotionWrap.style.transform = 'translate3d(' + (-gx * 10) + 'px, ' + (-gy * 8) + 'px, 0) scale(1.02)';
    }, { passive: true });
  }

  if (envelopeBtn && letterOverlay && letterCard) {
    envelopeBtn.addEventListener('click', function () {
      if (envelopeOpened) return;
      envelopeOpened = true;
      envelopeBtn.style.pointerEvents = 'none';
      if (envTapHand) envTapHand.style.opacity = '0';

      // Smooth slope crossfade: Ganesh mantra out, wedding BGM in
      fadeOutHeroAudio(2200);
      fadeInWeddingAudio(2200);
      if (musicToggleBtn) {
        musicToggleBtn.classList.remove('hidden');
        musicToggleBtn.classList.add('flex');
      }

      // Step 1: Seal lifts off & front flap folds up
      envelopeBtn.classList.add('opened');
      if (inviteSeal) inviteSeal.classList.add('opened');
      if (inviteFlap) inviteFlap.classList.add('opened');

      setTimeout(function () {
        if (inviteFlapBack) inviteFlapBack.classList.add('opened');
      }, 250);

      setTimeout(function () {
        if (inviteCardInner) inviteCardInner.classList.add('opened');
      }, 520);

      // Step 2: Pull letter card from exact envelope mouth to full screen
      setTimeout(function () {
        var r = inviteCardInner.getBoundingClientRect();
        letterCard.classList.remove('anim', 'full');
        placeCard(r);
        smallFonts(r.width);
        letterOverlay.style.transition = 'none';
        letterOverlay.style.opacity = '1';
        letterOverlay.classList.add('on');
        void letterCard.offsetWidth;

        letterCard.classList.add('anim', 'full');
        placeCard(fullRect());
        fullFonts();
        setTimeout(function () { envelopeBtn.style.opacity = '0'; }, 700);

        // Step 3: Hide Ganesh video hero permanently so user cannot scroll back to it
        setTimeout(function () {
          if (heroVideo) heroVideo.pause();
          if (heroSection) heroSection.style.display = 'none';

          if (coupleHero) {
            coupleHero.classList.remove('hidden');
            coupleHero.classList.add('flex');
          }
          if (countdownSection) {
            countdownSection.classList.remove('hidden');
            countdownSection.classList.add('flex');
          }
          if (eventsSection) {
            eventsSection.classList.remove('hidden');
            eventsSection.classList.add('flex');
          }
          initPetals();
          initInteractiveMotion();
          lockScroll(false);
          window.scrollTo(0, 0);

          // Dissolve letter card into the interactive couple motion hero
          letterCard.style.transition = 'transform .8s cubic-bezier(.3,.6,.3,1)';
          letterCard.style.transform = 'scale(1.05)';
          letterOverlay.style.transition = 'opacity .8s ease';
          letterOverlay.style.opacity = '0';

          setTimeout(function () {
            letterOverlay.classList.remove('on');
            letterCard.style.transition = '';
            letterCard.style.transform = '';
            if (coupleHero) coupleHero.classList.add('revealed');
          }, 850);
        }, 1000);
      }, 1250);
    });
  }

  // 5. LIVE COUNTDOWN (Dec 28, 2026 9:30 AM IST) + SCROLL REVEAL + CALENDAR
  var WEDDING_TIME = new Date('2026-12-28T09:30:00+05:30').getTime();
  var cdDays = document.getElementById('cdDays');
  var cdHours = document.getElementById('cdHours');
  var cdMinutes = document.getElementById('cdMinutes');
  var cdSeconds = document.getElementById('cdSeconds');
  var cdSecBox = cdSeconds ? cdSeconds.parentElement : null;

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function updateCountdown() {
    var diff = Math.max(0, WEDDING_TIME - Date.now());
    var d = Math.floor(diff / 86400000);
    var h = Math.floor((diff % 86400000) / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    var s = Math.floor((diff % 60000) / 1000);
    if (cdDays) cdDays.textContent = pad(d);
    if (cdHours) cdHours.textContent = pad(h);
    if (cdMinutes) cdMinutes.textContent = pad(m);
    if (cdSeconds) cdSeconds.textContent = pad(s);
    if (cdSecBox) {
      cdSecBox.classList.add('tick-glow');
      setTimeout(function () { cdSecBox.classList.remove('tick-glow'); }, 280);
    }
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  (function initFireflies() {
    var layer = document.getElementById('firefliesLayer');
    if (!layer) return;
    var count = window.innerWidth < 640 ? 18 : 28;
    for (var i = 0; i < count; i++) {
      var f = document.createElement('span');
      f.className = 'firefly';
      var size = 4 + Math.random() * 6;
      f.style.width = size + 'px';
      f.style.height = size + 'px';
      f.style.left = (Math.random() * 96) + '%';
      f.style.top = (10 + Math.random() * 80) + '%';
      f.style.setProperty('--dur', (5 + Math.random() * 6) + 's');
      f.style.setProperty('--fx', Math.round((Math.random() - 0.5) * 60) + 'px');
      f.style.setProperty('--fy', Math.round(-20 - Math.random() * 50) + 'px');
      f.style.animationDelay = (-Math.random() * 6) + 's';
      layer.appendChild(f);
    }
  })();

  if ('IntersectionObserver' in window) {
    var cdObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        if (entry.target === eventsSection && !eventsSection.classList.contains('scroll-unrolled')) {
          setTimeout(function () {
            eventsSection.classList.add('scroll-unrolled');
          }, 320);
        }
      });
    }, { threshold: 0.25 });
    if (countdownSection) cdObs.observe(countdownSection);
    if (eventsSection) cdObs.observe(eventsSection);
  }

  var addToCalBtn = document.getElementById('addToCalBtn');
  if (addToCalBtn) {
    addToCalBtn.addEventListener('click', function () {
      var ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Pavan-Shravani//Wedding//EN',
        'BEGIN:VEVENT',
        'DTSTART:20261228T040000Z',
        'DTEND:20261228T060000Z',
        'SUMMARY:Pavan & Shravani Wedding (Manchala Vari Pelli Pilupu)',
        'DESCRIPTION:Shubh Vivah Muhurtham of Chi. Veera Pavan Reddy & Chi. Ku. Sou. Shravani Reddy',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');
      var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'Pavan-Shravani-Wedding.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }
})();
