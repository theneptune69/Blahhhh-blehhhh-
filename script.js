(function () {
  "use strict";

  var screens = Array.prototype.slice.call(document.querySelectorAll(".screen"));

  function showScreen(id) {
    if (!id) return;
    var target = document.getElementById("screen-" + id);
    if (!target) return;

    for (var i = 0; i < screens.length; i++) {
      screens[i].classList.remove("is-active");
      screens[i].style.display = "none";
    }
    target.classList.add("is-active");
    target.style.display = "block";
    try {
      window.scrollTo(0, 0);
    } catch (e) {}
  }

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest) return;
    var nav = target.closest("[data-go]");
    if (nav) {
      event.preventDefault();
      showScreen(nav.getAttribute("data-go"));
    }
  });

  // Image fallback handling
  var imgs = document.querySelectorAll(".photo-img");
  for (var i = 0; i < imgs.length; i++) {
    (function (img) {
      function showFallback() {
        img.style.display = "none";
        var fb = img.parentElement ? img.parentElement.querySelector(".photo-fallback") : null;
        if (fb) fb.hidden = false;
      }
      img.addEventListener("error", showFallback);
      if (img.complete && img.naturalWidth === 0) {
        showFallback();
      }
    })(imgs[i]);
  }

  // Ambient tiny falling snow
  (function initSnow() {
    var snow = document.getElementById("snow-layer");
    if (!snow) return;
    for (var s = 0; s < 28; s++) {
      var flake = document.createElement("span");
      flake.className = "flake";
      var size = 2 + Math.random() * 3.5;
      flake.style.width = size + "px";
      flake.style.height = size + "px";
      flake.style.left = (Math.random() * 100) + "%";
      flake.style.opacity = (0.45 + Math.random() * 0.45).toFixed(2);
      flake.style.animationDuration = (9 + Math.random() * 11) + "s";
      flake.style.animationDelay = (-Math.random() * 12) + "s";
      snow.appendChild(flake);
    }
  })();

  // Audio Players (izabelle.mp3 & prince.mp3)
  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  var toggleBtns = document.querySelectorAll("[data-audio-toggle]");
  for (var t = 0; t < toggleBtns.length; t++) {
    (function (btn) {
      var id = btn.getAttribute("data-audio-toggle");
      var audio = document.getElementById(id);
      var seek = document.querySelector('[data-audio-seek="' + id + '"]');
      var timeEl = document.querySelector('[data-audio-time="' + id + '"]');
      var statusEl = document.querySelector('[data-audio-status="' + id + '"]');
      if (!audio) return;

      btn.addEventListener("click", function () {
        if (audio.paused) {
          var p = audio.play();
          if (p && typeof p.then === "function") {
            p.then(function () {
              btn.textContent = "Pause";
              if (statusEl) statusEl.textContent = "Playing";
            }).catch(function () {
              if (statusEl) statusEl.textContent = "Add " + id.replace("-audio", "") + " MP3 file";
            });
          } else {
            btn.textContent = "Pause";
          }
        } else {
          audio.pause();
          btn.textContent = "Play";
          if (statusEl) statusEl.textContent = "Paused";
        }
      });

      audio.addEventListener("timeupdate", function () {
        if (timeEl) timeEl.textContent = fmtTime(audio.currentTime) + " / " + fmtTime(audio.duration);
        if (seek && isFinite(audio.duration) && audio.duration > 0) {
          seek.value = String(Math.round((audio.currentTime / audio.duration) * 100));
        }
      });

      audio.addEventListener("ended", function () {
        btn.textContent = "Play";
        if (statusEl) statusEl.textContent = "Finished";
      });

      audio.addEventListener("error", function () {
        if (statusEl) statusEl.textContent = "File not added yet";
      });

      if (seek) {
        seek.addEventListener("input", function () {
          if (isFinite(audio.duration) && audio.duration > 0) {
            audio.currentTime = (Number(seek.value) / 100) * audio.duration;
          }
        });
      }
    })(toggleBtns[t]);
  }

  // Gift Box 2 — Soft Aesthetic Mini-Game (No roundRect, No photos)
  var board = document.getElementById("game-board");
  var gctx = board && board.getContext ? board.getContext("2d") : null;
  var trayX = 260;
  var score = 0;
  var timeLeft = 30;
  var flakes = [];
  var gTimer = null;
  var gLoop = null;

  function moveTray(clientX) {
    if (!board) return;
    var rect = board.getBoundingClientRect();
    var w = rect.width || board.width;
    var x = ((clientX - rect.left) / w) * board.width;
    trayX = Math.max(0, Math.min(board.width - 120, x - 60));
  }

  if (board) {
    board.addEventListener("pointermove", function (e) { moveTray(e.clientX); });
    board.addEventListener("pointerdown", function (e) { moveTray(e.clientX); });
  }

  function finishGame() {
    window.clearInterval(gTimer);
    window.clearInterval(gLoop);
    var msg = document.getElementById("game-message");
    if (msg) {
      msg.hidden = false;
      msg.innerHTML =
        score >= 15
          ? "<strong>You caught all " + score + " snowflakes!</strong> You're so cute when you play, my Izaa."
          : "<strong>You caught " + score + " snowflakes!</strong> Pretty close, baby — want to play again?";
    }
  }

  var startBtn = document.getElementById("start-game-btn");
  if (startBtn) {
    startBtn.addEventListener("click", function () {
      if (!gctx || !board) return;
      window.clearInterval(gTimer);
      window.clearInterval(gLoop);
      score = 0;
      timeLeft = 30;
      flakes = [];

      var sEl = document.getElementById("game-score");
      var tEl = document.getElementById("game-timer");
      var msg = document.getElementById("game-message");
      if (sEl) sEl.textContent = "0";
      if (tEl) tEl.textContent = "30";
      if (msg) msg.hidden = true;

      gTimer = window.setInterval(function () {
        timeLeft -= 1;
        if (tEl) tEl.textContent = String(timeLeft);
        if (timeLeft <= 0) finishGame();
      }, 1000);

      gLoop = window.setInterval(function () {
        if (Math.random() < 0.42) {
          flakes.push({
            x: 24 + Math.random() * (board.width - 48),
            y: -12,
            r: 8 + Math.random() * 5,
            v: 2.4 + Math.random() * 1.9
          });
        }
        gctx.clearRect(0, 0, board.width, board.height);

        // Simple rect tray (no roundRect)
        gctx.fillStyle = "#386150";
        gctx.fillRect(trayX, board.height - 24, 120, 12);
        gctx.fillStyle = "#d9a6b0";
        gctx.fillRect(trayX, board.height - 28, 120, 4);

        for (var j = flakes.length - 1; j >= 0; j--) {
          var f = flakes[j];
          f.y += f.v;
          gctx.fillStyle = "#ffffff";
          gctx.strokeStyle = "rgba(184, 92, 108, 0.35)";
          gctx.lineWidth = 1.5;
          gctx.beginPath();
          gctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          gctx.fill();
          gctx.stroke();

          if (f.y + f.r >= board.height - 28 && f.x >= trayX && f.x <= trayX + 120) {
            score += 1;
            if (sEl) sEl.textContent = String(score);
            flakes.splice(j, 1);
            if (score >= 15) finishGame();
          } else if (f.y > board.height + 16) {
            flakes.splice(j, 1);
          }
        }
      }, 30);
    });
  }

  // Miss me section
  var missSlider = document.getElementById("miss-slider");
  var missPercent = document.getElementById("miss-percent");
  var missReply = document.getElementById("miss-reply");
  var selectedChip = "";

  if (missSlider && missPercent) {
    missSlider.addEventListener("input", function () {
      missPercent.textContent = missSlider.value + "%";
    });
  }

  var chips = document.querySelectorAll(".chip");
  for (var c = 0; c < chips.length; c++) {
    chips[c].addEventListener("click", function () {
      for (var k = 0; k < chips.length; k++) chips[k].classList.remove("is-selected");
      this.classList.add("is-selected");
      selectedChip = this.getAttribute("data-miss") || "";
      if (missReply) {
        missReply.hidden = false;
        missReply.innerHTML =
          "You said: <strong>" + selectedChip + "</strong><br />Woww baby, I'm missing you even more.";
      }
    });
  }

  var missSubmit = document.getElementById("miss-submit-btn");
  if (missSubmit && missSlider) {
    missSubmit.addEventListener("click", function () {
      if (missReply) {
        missReply.hidden = false;
        missReply.innerHTML =
          "You picked: <strong>" + (selectedChip ? selectedChip + " &middot; " : "") + missSlider.value + "%</strong><br />Woww baby, I'm missing you even more.";
      }
    });
  }

  // Final Gift — Soft Kiss Sound (Web Audio fallback) + Continuous Floating Kisses
  function playSoftKissSound() {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    } catch (e) {}
  }

  function spawnKiss() {
    var layer = document.getElementById("kiss-layer");
    if (!layer) return;
    var el = document.createElement("span");
    el.className = "floating-kiss";
    el.textContent = "💋";
    el.style.left = (15 + Math.random() * 70) + "%";
    layer.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2900);
  }

  var kissTimer = null;
  var kissBtn = document.getElementById("kiss-btn");
  if (kissBtn) {
    kissBtn.addEventListener("click", function () {
      playSoftKissSound();
      spawnKiss();
      window.setTimeout(spawnKiss, 280);
      window.setTimeout(spawnKiss, 560);
    });
  }

  var snapBtn = document.getElementById("snap-btn");
  var snapNote = document.getElementById("snap-note");
  if (snapBtn) {
    snapBtn.addEventListener("click", function () {
      playSoftKissSound();
      if (!kissTimer) {
        kissTimer = window.setInterval(spawnKiss, 650);
      }
      spawnKiss();
      if (snapNote) {
        snapNote.hidden = false;
        snapNote.textContent = "Opening Snapchat for you, baby…";
      }
    });
  }
})();
