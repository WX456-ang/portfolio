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

/* Draws the atmospheric cyber-city backdrop for the landing page. */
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

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var width = 0;
  var height = 0;
  var frame = 0;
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

  function drawWindowRow(x, y, count, step, gap, color, alpha) {
    context.fillStyle = color;
    context.globalAlpha = alpha;
    for (var index = 0; index < count; index += 1) {
      if ((index * 7 + Math.round(y)) % 5 === 0) {
        continue;
      }
      context.fillRect(x + index * step, y, gap, 1.1);
    }
    context.globalAlpha = 1;
  }

  function drawBuilding(building, opacity) {
    var x = building.x;
    var y = building.y;
    var w = building.width;
    var h = building.height;
    var centerPull = building.side === "left" ? w * 0.06 : -w * 0.06;
    var topShift = centerPull * Math.min(1, h / Math.max(1, width * 0.35));

    context.save();
    context.globalAlpha = opacity;

    var facade = context.createLinearGradient(x, y, x + w, y + h);
    facade.addColorStop(0, "#07101d");
    facade.addColorStop(0.48, "#0a1728");
    facade.addColorStop(1, "#03070f");
    context.fillStyle = facade;
    context.beginPath();
    context.moveTo(x + topShift, y + h * 0.055);
    context.lineTo(x + w + topShift, y);
    context.lineTo(x + w, y + h);
    context.lineTo(x, y + h);
    context.closePath();
    context.fill();

    context.strokeStyle = building.side === "left"
      ? "rgba(79, 176, 239, 0.35)"
      : "rgba(255, 54, 78, 0.34)";
    context.lineWidth = 0.8;
    context.stroke();

    context.strokeStyle = building.accent === "red"
      ? "rgba(255, 39, 65, 0.86)"
      : "rgba(94, 191, 255, 0.72)";
    context.shadowBlur = 12;
    context.shadowColor = building.accent === "red"
      ? "rgba(255, 31, 59, 0.8)"
      : "rgba(70, 170, 255, 0.72)";
    context.beginPath();
    if (building.side === "left") {
      context.moveTo(x + w, y + h);
      context.lineTo(x + w + topShift, y);
    } else {
      context.moveTo(x, y + h);
      context.lineTo(x + topShift, y + h * 0.055);
    }
    context.stroke();
    context.shadowBlur = 0;

    var rows = Math.max(3, Math.floor(h / 13));
    var columns = Math.max(2, Math.floor(w / 9));
    var windowStep = Math.max(4, w / columns);
    for (var row = 0; row < rows; row += 1) {
      var rowY = y + 9 + row * (h - 12) / rows;
      var color = row % 6 === 0
        ? "rgba(255, 55, 78, 0.72)"
        : "rgba(109, 191, 255, 0.38)";
      drawWindowRow(
        x + 3,
        rowY,
        columns,
        windowStep,
        Math.max(1.2, windowStep * 0.28),
        color,
        opacity * (0.55 + ((row * 3) % 4) * 0.1)
      );
    }

    if (building.antenna) {
      context.strokeStyle = "rgba(110, 188, 255, 0.45)";
      context.beginPath();
      context.moveTo(x + w * 0.55, y + h * 0.05);
      context.lineTo(x + w * 0.55, y - Math.max(8, h * 0.12));
      context.stroke();
    }
    context.restore();
  }

  function drawCity() {
    var rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }

    width = Math.max(320, rect.width);
    height = Math.max(520, rect.height);
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    var random = seededRandom(2077);
    var horizon = height * 0.625;
    var center = width * 0.5;

    var sky = context.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, "#010209");
    sky.addColorStop(0.42, "#030a15");
    sky.addColorStop(0.78, "#071626");
    sky.addColorStop(1, "#102a42");
    context.fillStyle = sky;
    context.fillRect(0, 0, width, horizon);

    var floor = context.createLinearGradient(0, horizon, 0, height);
    floor.addColorStop(0, "#06131f");
    floor.addColorStop(0.38, "#020711");
    floor.addColorStop(1, "#010207");
    context.fillStyle = floor;
    context.fillRect(0, horizon, width, height - horizon);

    for (var star = 0; star < 95; star += 1) {
      var starX = random() * width;
      var starY = random() * horizon * 0.72;
      var starSize = random() > 0.9 ? 1.8 : 0.8;
      context.fillStyle = random() > 0.84
        ? "rgba(255, 67, 88, 0.7)"
        : "rgba(127, 199, 255, 0.46)";
      context.fillRect(starX, starY, starSize, starSize);
    }

    var horizonGlow = context.createLinearGradient(0, horizon - 30, 0, horizon + 34);
    horizonGlow.addColorStop(0, "rgba(48, 131, 200, 0)");
    horizonGlow.addColorStop(0.5, "rgba(92, 195, 255, 0.18)");
    horizonGlow.addColorStop(0.62, "rgba(255, 23, 57, 0.46)");
    horizonGlow.addColorStop(1, "rgba(255, 23, 57, 0)");
    context.fillStyle = horizonGlow;
    context.fillRect(0, horizon - 30, width, 68);

    context.save();
    context.strokeStyle = "rgba(65, 160, 225, 0.2)";
    context.lineWidth = 0.75;
    for (var line = -10; line <= 10; line += 1) {
      context.beginPath();
      context.moveTo(center, horizon);
      context.lineTo(center + line * width * 0.095, height);
      context.stroke();
    }
    for (var depth = 1; depth <= 14; depth += 1) {
      var t = depth / 14;
      var lineY = horizon + Math.pow(t, 1.72) * (height - horizon);
      context.strokeStyle = depth % 3 === 0
        ? "rgba(255, 39, 65, 0.18)"
        : "rgba(65, 160, 225, 0.16)";
      context.beginPath();
      context.moveTo(0, lineY);
      context.lineTo(width, lineY);
      context.stroke();
    }
    context.restore();

    var buildings = [];
    var layoutsLeft = [
      [0.00, 0.090, 0.42], [0.055, 0.060, 0.25],
      [0.105, 0.085, 0.34], [0.175, 0.055, 0.22],
      [0.218, 0.070, 0.31], [0.276, 0.040, 0.17],
      [0.306, 0.055, 0.24], [0.350, 0.035, 0.14]
    ];
    layoutsLeft.forEach(function (layout, index) {
      var side = "left";
      var buildingWidth = layout[1] * width;
      var buildingHeight = layout[2] * horizon * (0.82 + random() * 0.42);
      buildings.push({
        x: layout[0] * width,
        y: horizon - buildingHeight,
        width: buildingWidth,
        height: buildingHeight,
        side: side,
        accent: index % 3 === 0 ? "red" : "blue",
        antenna: index % 4 === 0
      });
    });
    var layoutsRight = [
      [0.91, 0.090, 0.40], [0.885, 0.060, 0.26],
      [0.81, 0.085, 0.36], [0.77, 0.055, 0.21],
      [0.712, 0.070, 0.30], [0.684, 0.040, 0.18],
      [0.638, 0.055, 0.25], [0.615, 0.035, 0.14]
    ];
    layoutsRight.forEach(function (layout, index) {
      var side = "right";
      var buildingWidth = layout[1] * width;
      var buildingHeight = layout[2] * horizon * (0.82 + random() * 0.42);
      buildings.push({
        x: layout[0] * width - buildingWidth,
        y: horizon - buildingHeight,
        width: buildingWidth,
        height: buildingHeight,
        side: side,
        accent: index % 4 === 0 ? "red" : "blue",
        antenna: index % 3 === 0
      });
    });

    buildings.sort(function (a, b) {
      return a.height - b.height;
    });

    context.save();
    context.translate(0, horizon * 2);
    context.scale(1, -1);
    buildings.forEach(function (building) {
      drawBuilding(building, 0.085);
    });
    context.restore();

    buildings.forEach(function (building) {
      drawBuilding(building, 1);
    });

    context.fillStyle = "rgba(255, 36, 61, 0.72)";
    context.shadowBlur = 16;
    context.shadowColor = "rgba(255, 27, 56, 0.8)";
    context.fillRect(width * 0.12, horizon - 2, width * 0.28, 1);
    context.fillRect(width * 0.66, horizon - 4, width * 0.23, 1);
    context.shadowBlur = 0;

    var rainRandom = seededRandom(7219);
    for (var drop = 0; drop < 75; drop += 1) {
      var dropX = rainRandom() * width;
      var dropY = rainRandom() * horizon;
      var dropLength = 5 + rainRandom() * 15;
      context.strokeStyle = rainRandom() > 0.83
        ? "rgba(255, 53, 78, 0.22)"
        : "rgba(103, 177, 234, 0.14)";
      context.lineWidth = 0.7;
      context.beginPath();
      context.moveTo(dropX, dropY);
      context.lineTo(dropX - dropLength * 0.16, dropY + dropLength);
      context.stroke();
    }

    if (!reduceMotion) {
      context.fillStyle = "rgba(103, 184, 255, 0.035)";
      context.fillRect(0, (frame * 0.32) % height, width, 2);
      frame += 0.18;
    }
  }

  function scheduleDraw() {
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(drawCity);
  }

  drawCity();
  if (window.ResizeObserver) {
    new ResizeObserver(scheduleDraw).observe(hero);
  } else {
    window.addEventListener("resize", scheduleDraw, { passive: true });
  }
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
    setText("aboutName", draft.name || "待填写");
    setText("aboutAge", draft.age || "待填写");
    setText("aboutContact", draft.contact || "待填写");
    setText("aboutEmail", draft.email || "待填写");
    setText("aboutAppearance", draft.appearance || "待填写");

    var title = document.getElementById("aboutTitle");
    if (title) {
      var greeting = document.createElement("span");
      greeting.textContent = draft.profileGreeting || "";
      title.replaceChildren(
        greeting,
        document.createTextNode(draft.profileName ? " " + draft.profileName : "")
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
