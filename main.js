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

/* Plays the obsidian reference loop unless reduced motion is requested. */
(function () {
  "use strict";

  var video = document.querySelector(".hero__video");
  if (!video) {
    return;
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    video.pause();
    return;
  }

  video.playbackRate = 0.82;
  var playVideo = function () {
    var playback = video.play();
    if (playback && typeof playback.catch === "function") {
      playback.catch(function () {
        // Muted autoplay is normally allowed; retain the first frame if blocked.
      });
    }
  };

  if (video.readyState >= 2) {
    playVideo();
  } else {
    video.addEventListener("loadeddata", playVideo, { once: true });
  }
})();

/* Draws the minimalist obsidian terminal backdrop for the landing page. */
(function () {
  "use strict";

  var hero = document.getElementById("top");
  var canvas = document.getElementById("cityCanvas");
  if (!hero || !canvas) {
    return;
  }

  var context = canvas.getContext("2d");
  if (!context) {
    return;
  }

  var backdrop = document.createElement("canvas");
  var backdropContext = backdrop.getContext("2d");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var width = 0;
  var height = 0;
  var pixelRatio = 1;
  var particles = [];
  var wireCards = [
    { x: 0.055, y: 0.20, width: 0.062, rotation: -0.16, phase: 0.2, driftX: 8, driftY: 17 },
    { x: 0.18, y: 0.62, width: 0.048, rotation: 0.09, phase: 1.6, driftX: 6, driftY: 14 },
    { x: 0.32, y: 0.31, width: 0.052, rotation: -0.08, phase: 3.1, driftX: 9, driftY: 19 },
    { x: 0.44, y: 0.57, width: 0.045, rotation: 0.12, phase: 4.4, driftX: 7, driftY: 16 },
    { x: 0.61, y: 0.25, width: 0.058, rotation: -0.12, phase: 2.4, driftX: 8, driftY: 15 },
    { x: 0.77, y: 0.13, width: 0.070, rotation: 0.11, phase: 5.2, driftX: 10, driftY: 20 },
    { x: 0.87, y: 0.57, width: 0.052, rotation: -0.07, phase: 0.8, driftX: 6, driftY: 13 },
    { x: 0.68, y: 0.69, width: 0.040, rotation: 0.06, phase: 3.8, driftX: 5, driftY: 12 }
  ];
  var animationFrame = 0;
  var resizeFrame = 0;

  function seededRandom(seed) {
    var value = seed >>> 0;
    return function () {
      value += 0x6d2b79f5;
      var result = value;
      result = Math.imul(result ^ (result >>> 15), result | 1);
      result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
      return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
    };
  }

  function drawWireCard(target, config) {
    var cardWidth = config.width;
    var cardHeight = cardWidth * 1.56;
    target.save();
    target.translate(config.x, config.y);
    target.rotate(config.rotation);

    var fill = target.createLinearGradient(0, 0, cardWidth, cardHeight);
    fill.addColorStop(0, "rgba(255, 38, 56, 0.028)");
    fill.addColorStop(0.55, "rgba(120, 130, 145, 0.018)");
    fill.addColorStop(1, "rgba(255, 38, 56, 0.012)");
    target.fillStyle = fill;
    target.fillRect(0, 0, cardWidth, cardHeight);

    target.strokeStyle = "rgba(255, 42, 65, 0.24)";
    target.lineWidth = 1;
    target.shadowColor = "rgba(255, 38, 56, 0.32)";
    target.shadowBlur = 9;
    target.strokeRect(0, 0, cardWidth, cardHeight);
    target.shadowBlur = 0;

    target.strokeStyle = "rgba(190, 202, 218, 0.09)";
    target.strokeRect(6, 6, cardWidth - 12, cardHeight - 12);
    target.beginPath();
    target.moveTo(cardWidth * 0.16, cardHeight * 0.12);
    target.lineTo(cardWidth * 0.84, cardHeight * 0.12);
    target.moveTo(cardWidth * 0.16, cardHeight * 0.76);
    target.lineTo(cardWidth * 0.72, cardHeight * 0.76);
    target.stroke();

    target.fillStyle = "rgba(255, 54, 75, 0.22)";
    target.fillRect(9, 9, 12, 1);
    target.fillRect(cardWidth - 21, cardHeight - 10, 12, 1);
    target.restore();
  }

  function drawStaticBackdrop() {
    var rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }

    width = Math.max(320, rect.width);
    height = Math.max(520, rect.height);
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    backdrop.width = canvas.width;
    backdrop.height = canvas.height;
    backdropContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    var random = seededRandom(2077);
    var base = backdropContext.createLinearGradient(0, 0, width, height);
    base.addColorStop(0, "#020202");
    base.addColorStop(0.46, "#070708");
    base.addColorStop(1, "#010102");
    backdropContext.fillStyle = base;
    backdropContext.fillRect(0, 0, width, height);

    var sheen = backdropContext.createRadialGradient(
      width * 0.52,
      height * 0.42,
      20,
      width * 0.52,
      height * 0.42,
      width * 0.62
    );
    sheen.addColorStop(0, "rgba(144, 152, 165, 0.035)");
    sheen.addColorStop(0.48, "rgba(80, 84, 94, 0.012)");
    sheen.addColorStop(1, "rgba(0, 0, 0, 0)");
    backdropContext.fillStyle = sheen;
    backdropContext.fillRect(0, 0, width, height);

    backdropContext.strokeStyle = "rgba(255, 38, 56, 0.042)";
    backdropContext.lineWidth = 0.7;
    for (var x = 0; x <= width; x += 64) {
      backdropContext.globalAlpha = x % 320 === 0 ? 0.72 : 0.4;
      backdropContext.beginPath();
      backdropContext.moveTo(x, 0);
      backdropContext.lineTo(x, height);
      backdropContext.stroke();
    }
    for (var y = 0; y <= height; y += 64) {
      backdropContext.globalAlpha = y % 320 === 0 ? 0.72 : 0.4;
      backdropContext.beginPath();
      backdropContext.moveTo(0, y);
      backdropContext.lineTo(width, y);
      backdropContext.stroke();
    }
    backdropContext.globalAlpha = 1;

    for (var fleck = 0; fleck < 760; fleck += 1) {
      var fleckX = random() * width;
      var fleckY = random() * height;
      var fleckSize = random() > 0.88 ? 1.25 : 0.55;
      backdropContext.fillStyle = random() > 0.82
        ? "rgba(220, 226, 234, 0.18)"
        : "rgba(190, 197, 206, 0.09)";
      backdropContext.fillRect(fleckX, fleckY, fleckSize, fleckSize);
    }

    for (var sliver = 0; sliver < 42; sliver += 1) {
      var sliverX = random() * width;
      var sliverY = random() * height;
      backdropContext.strokeStyle = "rgba(220, 226, 234, 0.08)";
      backdropContext.beginPath();
      backdropContext.moveTo(sliverX, sliverY);
      backdropContext.lineTo(sliverX + 2 + random() * 6, sliverY - 0.8);
      backdropContext.stroke();
    }

    backdropContext.save();
    backdropContext.font = "7px Bahnschrift, sans-serif";
    backdropContext.fillStyle = "rgba(255, 48, 69, 0.11)";
    for (var stream = 0; stream < 16; stream += 1) {
      var streamX = 42 + stream * (width - 84) / 15;
      for (var marker = 0; marker < 7; marker += 1) {
        backdropContext.fillText(
          random() > 0.5 ? "0" : "1",
          streamX,
          52 + marker * (height - 90) / 7
        );
      }
    }
    backdropContext.restore();

    particles = [];
    for (var particle = 0; particle < 34; particle += 1) {
      particles.push({
        x: random() * width,
        y: random() * height,
        length: 5 + random() * 22,
        speed: 0.08 + random() * 0.24,
        alpha: 0.025 + random() * 0.065
      });
    }
  }

  function drawParticles(time) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(backdrop, 0, 0);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    wireCards.forEach(function (card) {
      var floatX = reduceMotion ? 0 : Math.sin(time * 0.00042 + card.phase) * card.driftX;
      var floatY = reduceMotion ? 0 : Math.cos(time * 0.00031 + card.phase) * card.driftY;
      drawWireCard(context, {
        x: width * card.x + floatX,
        y: height * card.y + floatY,
        width: Math.max(42, width * card.width),
        rotation: card.rotation + (reduceMotion ? 0 : Math.sin(time * 0.00026 + card.phase) * 0.025)
      });
    });

    var scanY = (time * 0.035) % Math.max(1, height);
    var scan = context.createLinearGradient(0, scanY - 22, 0, scanY + 22);
    scan.addColorStop(0, "rgba(255, 38, 56, 0)");
    scan.addColorStop(0.5, "rgba(255, 38, 56, 0.035)");
    scan.addColorStop(1, "rgba(255, 38, 56, 0)");
    context.fillStyle = scan;
    context.fillRect(0, scanY - 22, width, 44);

    particles.forEach(function (particle) {
      if (!reduceMotion) {
        particle.y += particle.speed;
        if (particle.y > height + 30) {
          particle.y = -30;
        }
      }
      context.globalAlpha = particle.alpha;
      context.strokeStyle = "rgba(255, 78, 96, 0.8)";
      context.lineWidth = 0.7;
      context.beginPath();
      context.moveTo(particle.x, particle.y);
      context.lineTo(particle.x - particle.length * 0.12, particle.y + particle.length);
      context.stroke();
    });
    context.globalAlpha = 1;

    if (!reduceMotion) {
      animationFrame = window.requestAnimationFrame(drawParticles);
    }
  }

  function rebuild() {
    window.cancelAnimationFrame(animationFrame);
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(function () {
      drawStaticBackdrop();
      drawParticles(0);
    });
  }

  rebuild();
  if (window.ResizeObserver) {
    new ResizeObserver(rebuild).observe(hero);
  } else {
    window.addEventListener("resize", rebuild, { passive: true });
  }
  window.addEventListener("pagehide", function () {
    window.cancelAnimationFrame(animationFrame);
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

  button.addEventListener("click", function () {
    if (button.classList.contains("is-starting")) {
      return;
    }

    window.clearTimeout(resetTimer);
    button.classList.add("is-starting");
    stage.classList.add("is-starting");
    action.classList.add("is-active");
    triggerStartState();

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

/* Opens the personal profile panel from the hero. */
(function () {
  "use strict";

  var button = document.getElementById("aboutButton");
  var dialog = document.getElementById("aboutDialog");
  var closeButton = document.getElementById("aboutClose");
  if (!button || !dialog || !closeButton) {
    return;
  }

  function openDialog() {
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    closeButton.focus();
  }

  function closeDialog() {
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
      button.focus();
    }
  }

  button.addEventListener("click", openDialog);
  closeButton.addEventListener("click", closeDialog);
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) {
      closeDialog();
    }
  });
  dialog.addEventListener("close", function () {
    button.focus();
  });
})();

/* Applies live preview edits from editor.html and restores local drafts. */
(function () {
  "use strict";

  var STORAGE_KEY = "wangxPortfolioEditorDraft";
  var dialog = document.getElementById("aboutDialog");

  function setText(id, value) {
    var element = document.getElementById(id);
    if (element && typeof value === "string") {
      element.textContent = value;
    }
  }

  function applyDraft(draft) {
    if (!draft || typeof draft !== "object") {
      return;
    }

    setText("brandMark", draft.brand);
    setText("heroName", draft.heroName);
    setText("heroRole", draft.heroRole);
    setText("heroIntro", draft.heroIntro);
    setText("aboutLead", draft.profileLead);
    setText("aboutName", draft.name || "汪馨");
    setText("aboutAge", draft.age || "22");
    setText("aboutContact", draft.contact || "13550673556");
    setText("aboutEmail", draft.email || "3247906061@qq.com");
    setText("aboutAppearance", draft.appearance || "共青团员");

    var title = document.getElementById("aboutTitle");
    if (title) {
      var profileName = draft.profileName === "Soy W.ang.X-" ? "汪馨" : draft.profileName;
      var greeting = document.createElement("span");
      greeting.textContent = draft.profileGreeting || "";
      title.replaceChildren(
        greeting,
        document.createTextNode(profileName ? " " + profileName : "")
      );
    }

    var tags = document.getElementById("heroTags");
    if (tags && Array.isArray(draft.tags)) {
      var tagFragment = document.createDocumentFragment();
      draft.tags.forEach(function (tag) {
        if (!String(tag).trim()) {
          return;
        }
        var item = document.createElement("li");
        item.textContent = String(tag).trim();
        tagFragment.appendChild(item);
      });
      tags.replaceChildren(tagFragment);
    }

    var images = draft.images || {};
    [
      ["profileMainImage", images.main],
      ["profileThumb1", images.thumb1],
      ["profileThumb2", images.thumb2],
      ["profileThumb3", images.thumb3]
    ].forEach(function (entry) {
      var image = document.getElementById(entry[0]);
      if (image && entry[1]) {
        image.src = entry[1];
      }
    });
  }

  window.addEventListener("message", function (event) {
    if (event.source !== window.parent) {
      return;
    }
    if (event.data && event.data.type === "portfolio-editor:preview") {
      applyDraft(event.data.draft);
    }
    if (event.data && event.data.type === "portfolio-editor:open-profile" && dialog) {
      if (dialog.open) {
        return;
      }
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    }
    if (event.data && event.data.type === "portfolio-editor:close-profile" && dialog) {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
    }
  });

  try {
    var savedDraft = window.localStorage.getItem(STORAGE_KEY);
    if (savedDraft) {
      applyDraft(JSON.parse(savedDraft));
    }
  } catch (error) {
    // A blocked storage API should not affect the portfolio page.
  }
})();
