(function () {
  const state = globalThis.StorybookState.createStorybookState();
  const messages = {
    flower: "第一颗星星：奖励宝宝今天可以吃一颗糖。",
    house: "第二颗星星：奖励宝宝随时获得一个抱抱。",
    moon: "第三颗星星：奖励宝宝永远保留做小朋友的权利。",
  };

  const startButton = document.querySelector("#startButton");
  const giftButton = document.querySelector("#giftButton");
  const giftLabel = document.querySelector("#giftLabel");
  const mapFootnote = document.querySelector("#mapFootnote");
  const musicToggle = document.querySelector("#musicToggle");
  const musicLabel = document.querySelector("#musicLabel");
  const progressText = document.querySelector("#progressText");
  const replayButton = document.querySelector("#replayButton");
  const starDialog = document.querySelector("#starDialog");
  const starMessage = document.querySelector("#starMessage");
  const starButtons = [...document.querySelectorAll("[data-star]")];
  const scenes = [...document.querySelectorAll("[data-scene]")];
  const music = createMusicPlayer();

  function showScene(sceneName) {
    scenes.forEach((scene) => {
      const isActive = scene.dataset.scene === sceneName;
      scene.classList.toggle("is-active", isActive);
      scene.setAttribute("aria-hidden", String(!isActive));
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateMusicButton() {
    const isPlaying = music.isPlaying();
    musicToggle.classList.toggle("is-muted", !isPlaying);
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.setAttribute(
      "aria-label",
      isPlaying ? "暂停童话音乐" : "播放童话音乐",
    );
    musicLabel.textContent = isPlaying ? "音乐开着" : "音乐暂停";
  }

  function updateMap(snapshot) {
    progressText.textContent = `已找到 ${snapshot.count}/${snapshot.total} 颗星星`;

    if (snapshot.giftUnlocked) {
      giftButton.disabled = false;
      giftButton.classList.add("is-unlocked");
      giftButton.setAttribute("aria-label", "打开已经解锁的礼物盒");
      giftLabel.textContent = "礼物盒已经准备好啦";
      mapFootnote.textContent = "三颗星星都找到啦。宝宝，现在可以打开礼物盒了。";
    }
  }

  function showStarMessage(message) {
    starMessage.textContent = message;

    if (typeof starDialog.showModal === "function") {
      starDialog.showModal();
      return;
    }

    starDialog.setAttribute("open", "");
  }

  startButton.addEventListener("click", async () => {
    musicToggle.hidden = false;
    await music.play();
    updateMusicButton();
    showScene("map");
  });

  starButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const starId = button.dataset.star;
      const alreadyCollected = button.classList.contains("is-collected");
      const snapshot = state.collect(starId);

      button.classList.add("is-collected");
      button.setAttribute("aria-pressed", "true");
      updateMap(snapshot);

      if (!alreadyCollected) {
        showStarMessage(messages[starId]);
      }
    });
  });

  giftButton.addEventListener("click", () => {
    if (!state.snapshot().giftUnlocked) {
      return;
    }

    showScene("reveal");
  });

  musicToggle.addEventListener("click", async () => {
    await music.toggle();
    updateMusicButton();
  });

  replayButton.addEventListener("click", () => {
    window.location.reload();
  });

  function createMusicPlayer() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 783.99, 698.46];
    const noteLength = 0.36;
    let context;
    let intervalId;
    let nextBarAt = 0;
    let playing = false;

    function ensureContext() {
      if (!AudioContextClass) {
        return null;
      }

      context ||= new AudioContextClass();
      return context;
    }

    function playNote(frequency, startAt) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.045, startAt + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + noteLength * 0.86);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + noteLength);
    }

    function scheduleBar() {
      if (!context || context.state !== "running") {
        return;
      }

      const startAt = Math.max(context.currentTime + 0.08, nextBarAt);
      notes.forEach((frequency, index) => {
        playNote(frequency, startAt + index * noteLength);
      });
      nextBarAt = startAt + notes.length * noteLength;
    }

    async function play() {
      const activeContext = ensureContext();
      if (!activeContext) {
        return false;
      }

      await activeContext.resume();
      if (playing) {
        return true;
      }

      playing = true;
      nextBarAt = 0;
      scheduleBar();
      intervalId = window.setInterval(scheduleBar, 2400);
      return true;
    }

    async function pause() {
      if (!context || !playing) {
        return;
      }

      window.clearInterval(intervalId);
      playing = false;
      await context.suspend();
    }

    return {
      async play() {
        return play();
      },
      async toggle() {
        if (playing) {
          await pause();
          return;
        }

        await play();
      },
      isPlaying() {
        return playing;
      },
    };
  }
})();
