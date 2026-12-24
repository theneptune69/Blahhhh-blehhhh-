(function () {
  "use strict";

  var screens = Array.prototype.slice.call(document.querySelectorAll(".screen"));
  var box4Unlocked = false;
  var kissTimer = null;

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
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var gateBtn = target.closest("[data-open-gate]");
    if (gateBtn) {
      event.preventDefault();
      var gateId = gateBtn.getAttribute("data-open-gate");
      if (gateId === "gate1") {
        var fb1 = document.getElementById("gate1-feedback");
        if (fb1) fb1.hidden = true;
      }
      if (gateId === "gate2") {
        var fb2 = document.getElementById("gate2-feedback");
        if (fb2) fb2.hidden = true;
      }
      showScreen(gateId);
      return;
    }

    var nav = target.closest("[data-go]");
    if (nav) {
      event.preventDefault();
      showScreen(nav.getAttribute("data-go"));
    }
  });

  // Colour Swatch & Text Gates for Box 1 & Box 2
  var swatchRows = document.querySelectorAll("[data-swatch-target]");
  for (var sr = 0; sr < swatchRows.length; sr++) {
    (function (row) {
      var inputId = row.getAttribute("data-swatch-target");
      var inputEl = document.getElementById(inputId);
      var btns = row.querySelectorAll("[data-swatch]");
      for (var sb = 0; sb < btns.length; sb++) {
        btns[sb].addEventListener("click", function () {
          for (var k = 0; k < btns.length; k++) btns[k].classList.remove("is-picked");
          this.classList.add("is-picked");
          if (inputEl) inputEl.value = this.getAttribute("data-swatch") || "";
        });
      }
    })(swatchRows[sr]);
  }

  var gateSubmits = document.querySelectorAll("[data-gate-submit]");
  for (var g = 0; g < gateSubmits.length; g++) {
    gateSubmits[g].addEventListener("click", function () {
      var gate = this.getAttribute("data-gate-submit");
      var inputEl = document.getElementById(gate + "-input");
      var fb = document.getElementById(gate + "-feedback");
      var val = inputEl ? inputEl.value.trim() : "";

      if (!val) {
        if (fb) {
          fb.hidden = false;
          fb.textContent = "Pick a shade or type your answer first, darling.";
        }
        return;
      }

      if (fb) {
        fb.hidden = false;
        fb.textContent =
          gate === "gate1"
            ? val + "... noted, darling. Opening Gift Box 1..."
            : val + "... good girl. Opening Gift Box 2...";
      }

      var nextScreen = gate === "gate1" ? "gift1" : "gift2";
      window.setTimeout(function () {
        showScreen(nextScreen);
      }, 420);
    });
  }

  // Image fallbacks for izaa-1.jpg .. izaa-6.jpg
  var imgs = document.querySelectorAll(".photo-img");
  for (var i = 0; i < imgs.length; i++) {
    (function (img) {
      function showFallback() {
        img.style.display = "none";
        var fb = img.parentElement ? img.parentElement.querySelector(".photo-fallback") : null;
        if (fb) fb.hidden = false;
      }
      img.addEventListener("error", showFallback);
      if (img.complete && img.naturalWidth === 0) showFallback();
    })(imgs[i]);
  }

  // Ambient tiny snow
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

  // Audio players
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
              if (statusEl) statusEl.textContent = "Add MP3 file";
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

  // Gift Box 3 — Winter Charm Flip Game (No snow canvas, no photos)
  var symbols = ["❄", "🕯", "🎀", "⭐", "🎄", "💌"];
  var flipped = [];
  var matchedPairs = 0;
  var moves = 0;
  var lockBoard = false;

  function buildMemoryGame() {
    var grid = document.getElementById("memory-grid");
    var winBox = document.getElementById("memory-win");
    var mEl = document.getElementById("match-count");
    var mvEl = document.getElementById("move-count");
    if (!grid) return;

    flipped = [];
    matchedPairs = 0;
    moves = 0;
    lockBoard = false;
    if (winBox) winBox.hidden = true;
    if (mEl) mEl.textContent = "0";
    if (mvEl) mvEl.textContent = "0";

    var deck = symbols.concat(symbols).sort(function () { return Math.random() - 0.5; });
    grid.innerHTML = "";

    for (var i = 0; i < deck.length; i++) {
      (function (sym) {
        var card = document.createElement("button");
        card.type = "button";
        card.className = "mem-card";
        card.setAttribute("data-sym", sym);
        card.textContent = "✦";

        card.addEventListener("click", function () {
          if (lockBoard || card.classList.contains("is-open") || card.classList.contains("is-matched")) return;
          card.classList.add("is-open");
          card.textContent = sym;
          flipped.push(card);

          if (flipped.length === 2) {
            moves += 1;
            if (mvEl) mvEl.textContent = String(moves);
            var a = flipped[0];
            var b = flipped[1];

            if (a.getAttribute("data-sym") === b.getAttribute("data-sym")) {
              a.classList.add("is-matched");
              b.classList.add("is-matched");
              matchedPairs += 1;
              if (mEl) mEl.textContent = String(matchedPairs);
              flipped = [];
              if (matchedPairs === symbols.length && winBox) {
                winBox.hidden = false;
                winBox.innerHTML = "<strong>All 6 pairs matched!</strong> You're adorable when you play, my Izaa.";
              }
            } else {
              lockBoard = true;
              window.setTimeout(function () {
                a.classList.remove("is-open");
                b.classList.remove("is-open");
                a.textContent = "✦";
                b.textContent = "✦";
                flipped = [];
                lockBoard = false;
              }, 650);
            }
          }
        });

        grid.appendChild(card);
      })(deck[i]);
    }
  }
  buildMemoryGame();

  var restartMatchBtn = document.getElementById("restart-match-btn");
  if (restartMatchBtn) restartMatchBtn.addEventListener("click", buildMemoryGame);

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
        missReply.innerHTML = "You said: <strong>" + selectedChip + "</strong><br />Woww baby, I'm missing you even more.";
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

  // Synthesized soft "mhww" kiss sound (Web Audio API)
  function playMhwwKiss() {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var now = ctx.currentTime;

      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.13);
      osc.frequency.exponentialRampToValueAtTime(590, now + 0.24);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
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

  var unlockBtn = document.getElementById("kiss-unlock-btn");
  var lockPanel = document.getElementById("kiss-lock-panel");
  var unlockedPanel = document.getElementById("gift4-unlocked");
  var kissStatus = document.getElementById("kiss-status");
  var hubLabel = document.getElementById("hub-box4-label");

  if (unlockBtn) {
    unlockBtn.addEventListener("click", function () {
      playMhwwKiss();
      spawnKiss();
      window.setTimeout(spawnKiss, 220);

      if (kissStatus) {
        kissStatus.hidden = false;
        kissStatus.textContent = "mhww… kiss received. Unlocking your box…";
      }

      box4Unlocked = true;
      if (hubLabel) hubLabel.textContent = "Gift Box 4 (Unlocked)";

      window.setTimeout(function () {
        if (lockPanel) lockPanel.hidden = true;
        if (unlockedPanel) unlockedPanel.hidden = false;
        if (!kissTimer) {
          kissTimer = window.setInterval(spawnKiss, 750);
        }
      }, 450);
    });
  }

  var moreKissesBtn = document.getElementById("more-kisses-btn");
  if (moreKissesBtn) {
    moreKissesBtn.addEventListener("click", function () {
      playMhwwKiss();
      spawnKiss();
      window.setTimeout(spawnKiss, 200);
    });
  }

  var snapBtn = document.getElementById("snap-btn");
  var snapNote = document.getElementById("snap-note");
  if (snapBtn) {
    snapBtn.addEventListener("click", function () {
      playMhwwKiss();
      spawnKiss();
      if (snapNote) {
        snapNote.hidden = false;
        snapNote.textContent = "Opening Snapchat for you, baby…";
      }
    });
  }
})();
