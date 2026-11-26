/* Renders the cursor-following image trail on the single-screen portfolio. */
(function () {
  "use strict";

  var data = window.PORTFOLIO;
  var hero = data && data.hero ? data.hero : [];
  var heroSection = document.getElementById("top");
  var trail = document.getElementById("heroTrail");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var trailCursor = 0;
  var trailAlive = [];
  var lastPoint = null;
  var MAX_ALIVE = 6;
  var HOLD_MS = 900;
  var OUT_MS = 560;

  function spawnTrailImage(x, y, dx, dy) {
    var item = hero[trailCursor % hero.length];
    trailCursor += 1;

    var figure = document.createElement("figure");
    figure.className = "hero__item";
    if (item.width > item.height * 1.12) {
      figure.className += " is-wide";
    }

    var scatter = 26;
    figure.style.left = x + (Math.random() * 2 - 1) * scatter + "px";
    figure.style.top = y + (Math.random() * 2 - 1) * scatter + "px";

    var img = document.createElement("img");
    img.src = item.src;
    img.alt = "";
    img.width = item.width;
    img.height = item.height;
    img.decoding = "async";
    figure.appendChild(img);

    var tilt = Number((Math.random() * 10 - 5).toFixed(2));
    var lead = { x: (dx || 0) * 0.25, y: (dy || 0) * 0.25 };
    figure.style.transform =
      "translate(-50%, -50%) translate(" + lead.x + "px, " + lead.y + "px) rotate(" +
      (tilt + (Math.random() * 2 - 1)).toFixed(2) + "deg) scale(0.97)";
    var settled = "translate(-50%, -50%) rotate(" + tilt + "deg) scale(1)";
    trail.appendChild(figure);
    trailAlive.push(figure);

    // Flush the start styles so the entry transition runs.
    void figure.offsetWidth;
    figure.classList.add("is-in");
    figure.style.transform = settled;

    window.setTimeout(function () {
      figure.classList.add("is-out");
      figure.style.transform =
        "translate(-50%, -50%) translate(0px, " +
        (Math.random() * 22 - 16).toFixed(1) +
        "px) rotate(" + tilt + "deg) scale(1.04)";
      window.setTimeout(function () {
        figure.remove();
        var position = trailAlive.indexOf(figure);
        if (position > -1) {
          trailAlive.splice(position, 1);
        }
      }, OUT_MS);
    }, HOLD_MS);

    while (trailAlive.length > MAX_ALIVE) {
      var oldest = trailAlive.shift();
      if (oldest && oldest.parentNode) {
        oldest.remove();
      }
    }
  }

  if (!heroSection || !trail || !hero.length || reduceMotion) {
    return;
  }

  function minDistance() {
    return Math.max(82, window.innerWidth * 0.065);
  }

  heroSection.addEventListener(
    "pointermove",
    function (event) {
      if (event.pointerType === "touch") {
        return;
      }
      var rect = heroSection.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;
      var dx = lastPoint ? x - lastPoint.x : 0;
      var dy = lastPoint ? y - lastPoint.y : 0;
      if (lastPoint && Math.hypot(dx, dy) < minDistance()) {
        return;
      }
      lastPoint = { x: x, y: y };
      spawnTrailImage(x, y, dx, dy);
    },
    { passive: true }
  );

  heroSection.addEventListener(
    "touchmove",
    function (event) {
      var touch = event.touches[0];
      if (!touch) {
        return;
      }
      var rect = heroSection.getBoundingClientRect();
      var x = touch.clientX - rect.left;
      var y = touch.clientY - rect.top;
      if (lastPoint && Math.hypot(x - lastPoint.x, y - lastPoint.y) < minDistance()) {
        return;
      }
      var dx = lastPoint ? x - lastPoint.x : 0;
      var dy = lastPoint ? y - lastPoint.y : 0;
      lastPoint = { x: x, y: y };
      spawnTrailImage(x, y, dx, dy);
    },
    { passive: true }
  );

  hero.forEach(function (item) {
    var preload = new Image();
    preload.src = item.src;
  });
})();

/* Adds the interactive red start control to the left side of the hero. */
(function () {
  "use strict";

  var action = document.getElementById("startExperience");
  var stage = action && action.querySelector(".hero__start-stage");
  var button = document.getElementById("startGameBtn");
  var canvas = document.getElementById("startParticles");
  var statusText = document.getElementById("startStatusText");
  var kicker = document.getElementById("startKicker");
  var label = document.getElementById("startLabel");

  if (!action || !stage || !button || !canvas) {
    return;
  }

  var context = canvas.getContext("2d");
  if (!context) {
    return;
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var particles = [];
  var width = 0;
  var height = 0;
  var pixelRatio = 1;
  var animationFrame = 0;
  var resetTimer = 0;

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function makeAmbientParticle() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: randomBetween(-0.12, 0.12),
      vy: randomBetween(-0.3, -0.1),
      size: randomBetween(0.65, 1.55),
      alpha: randomBetween(0.12, 0.44),
      burst: false,
      life: 1
    };
  }

  function seedParticles() {
    particles = [];
    var count = Math.max(18, Math.min(38, Math.round(width / 15)));

    for (var index = 0; index < count; index += 1) {
      particles.push(makeAmbientParticle());
    }
  }

  function resizeParticles() {
    var rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    seedParticles();
  }

  function drawParticles() {
    context.clearRect(0, 0, width, height);

    for (var index = 0; index < particles.length; index += 1) {
      var particle = particles[index];

      if (particle.burst) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vx *= 0.965;
        particle.vy = particle.vy * 0.965 + 0.018;
        particle.life -= particle.decay;
      } else {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.y < -18) {
          particle.y = height + 18;
          particle.x = Math.random() * width;
        }
        if (particle.x < -18) {
          particle.x = width + 18;
        } else if (particle.x > width + 18) {
          particle.x = -18;
        }
      }

      var opacity = particle.burst
        ? Math.max(0, particle.life) * 0.9
        : particle.alpha;

      context.beginPath();
      context.globalAlpha = opacity;
      context.fillStyle = particle.burst ? "#ff5967" : "#ff2638";
      context.shadowBlur = particle.burst ? 15 : 7;
      context.shadowColor = "#ff2638";
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    }

    context.globalAlpha = 1;
    context.shadowBlur = 0;

    particles = particles.filter(function (particle) {
      return !particle.burst || particle.life > 0;
    });

    animationFrame = window.requestAnimationFrame(drawParticles);
  }

  function burstParticles() {
    var centerX = width / 2;
    var centerY = height / 2;

    for (var index = 0; index < 46; index += 1) {
      var angle = Math.random() * Math.PI * 2;
      var speed = randomBetween(2.2, 7.5);
      particles.push({
        x: centerX + randomBetween(-26, 26),
        y: centerY + randomBetween(-18, 18),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: randomBetween(1.4, 3.4),
        life: 1,
        decay: randomBetween(0.018, 0.038),
        burst: true
      });
    }
  }

  function playStartSound() {
    var AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }

    if (!window.portfolioAudioContext) {
      window.portfolioAudioContext = new AudioContextClass();
    }

    var audio = window.portfolioAudioContext;
    if (audio.state === "suspended") {
      audio.resume();
    }

    var now = audio.currentTime;
    var sweep = audio.createOscillator();
    var sweepGain = audio.createGain();
    var bass = audio.createOscillator();
    var bassGain = audio.createGain();

    sweep.type = "sawtooth";
    sweep.frequency.setValueAtTime(150, now);
    sweep.frequency.exponentialRampToValueAtTime(980, now + 0.3);
    sweepGain.gain.setValueAtTime(0.055, now);
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    sweep.connect(sweepGain);
    sweepGain.connect(audio.destination);
    sweep.start(now);
    sweep.stop(now + 0.4);

    bass.type = "triangle";
    bass.frequency.setValueAtTime(105, now);
    bass.frequency.exponentialRampToValueAtTime(36, now + 0.42);
    bassGain.gain.setValueAtTime(0.075, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    bass.connect(bassGain);
    bassGain.connect(audio.destination);
    bass.start(now);
    bass.stop(now + 0.47);
  }

  button.addEventListener("click", function () {
    if (button.classList.contains("is-starting")) {
      return;
    }

    window.clearTimeout(resetTimer);
    button.classList.add("is-starting");
    stage.classList.add("is-starting");
    action.classList.add("is-active");
    triggerStartState();
    playStartSound();

    if (!reduceMotion) {
      burstParticles();
    }

    resetTimer = window.setTimeout(function () {
      button.classList.remove("is-starting");
      stage.classList.remove("is-starting");
      action.classList.remove("is-active");
      statusText.textContent = "SYSTEM READY · PRESS TO START";
      kicker.textContent = "LEVEL 01 · READY";
      label.textContent = "START GAME";
    }, 1250);
  });

  function triggerStartState() {
    statusText.textContent = "SYSTEM ONLINE · ACCESS GRANTED";
    kicker.textContent = "LEVEL 01 · LOADING";
    label.textContent = "STARTING...";
  }

  resizeParticles();

  if (window.ResizeObserver) {
    new ResizeObserver(resizeParticles).observe(canvas);
  } else {
    window.addEventListener("resize", resizeParticles, { passive: true });
  }

  if (!reduceMotion) {
    animationFrame = window.requestAnimationFrame(drawParticles);
  }

  window.addEventListener("pagehide", function () {
    window.cancelAnimationFrame(animationFrame);
  });
})();
