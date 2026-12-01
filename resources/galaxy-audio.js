"use strict";

(() => {
  const player = document.querySelector("#galaxy-bgm");
  const videoTrack = new URL("solar/assets/user-galaxy-bgm.mp4", document.baseURI).href;
  const recommendedTrack = new URL("audio/author-recommended.mp3", document.baseURI).href;
  const settingsKey = "milky-way-audio";
  const settings = { musicEnabled: true, musicVolume: 35, soundEnabled: true, soundVolume: 25 };
  const views = new Map();

  let savedSource = "video";
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey)) || {};
    // Each launch starts with the built-in video track; retain volume and toggle preferences.
    for (const key of Object.keys(settings)) {
      if (typeof settings[key] === "boolean" && typeof saved[key] === "boolean") settings[key] = saved[key];
      if (Number.isFinite(saved[key]) && typeof settings[key] === "number") {
        settings[key] = Math.max(0, Math.min(100, saved[key]));
      }
    }
  } catch {}

  let source, localName, objectUrl, playbackRequest;
  let selection = 0;
  let status = "";
  let saveFailed = false;
  let library;
  let context, effectsBus, ambientBus, ambientDelay, ambientTimer;
  const chords = [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 59]];
  const melody = [0, 2, 1, 3, 2, 1, 3, 1, 0, 2, 3, 1, 2, 3, 1, 0];

  function saveSettings() {
    try {
      localStorage.setItem(settingsKey, JSON.stringify({ ...settings, source: savedSource }));
    } catch {}
  }

  async function accessTrack(mode, operation) {
    library ??= new Promise((resolve, reject) => {
      const request = indexedDB.open("milky-way-music-library", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("tracks");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("音乐库暂不可用。"));
    });
    const database = await library;
    return new Promise((resolve, reject) => {
      const transaction = database.transaction("tracks", mode);
      const request = operation(transaction.objectStore("tracks"));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  }

  function syncControls() {
    for (const view of views.values()) {
      view.musicEnabled.checked = settings.musicEnabled;
      view.musicVolume.value = settings.musicVolume;
      view.musicVolumeValue.textContent = settings.musicVolume + "%";
      view.soundEnabled.checked = settings.soundEnabled;
      view.soundVolume.value = settings.soundVolume;
      view.soundVolumeValue.textContent = settings.soundVolume + "%";
      view.musicPreset.setAttribute("aria-pressed", String(source === "video"));
      view.musicRecommended?.setAttribute("aria-pressed", String(source === "recommended"));
      view.musicReset.setAttribute("aria-pressed", String(source === "ambient"));
      view.musicSourceLabel.textContent = source === "local" ? localName
        : source === "recommended" ? "作者推荐 田中丽奈-令和时代的女王"
        : source === "ambient" ? "原创太空氛围音乐"
        : source === "video" ? "内置视频音轨" : "正在读取本地音乐…";
      const message = status + (saveFailed ? " 本地音乐未能保存，重启后需重新选择。" : "");
      if (view.audioStatus.textContent !== message) view.audioStatus.textContent = message;
    }
  }

  function setStatus(message) {
    if (message === status) return;
    status = message;
    syncControls();
  }

  function applyLevels() {
    player.volume = settings.musicVolume / 100;
    if (ambientBus) ambientBus.gain.setTargetAtTime(settings.musicVolume * .005, context.currentTime, .20);
    if (effectsBus) {
      const level = settings.soundEnabled ? settings.soundVolume * .0018 : 0;
      effectsBus.gain.setTargetAtTime(level, context.currentTime, .04);
    }
  }

  function audioContext() {
    if (!context) {
      context = new AudioContext();
      effectsBus = context.createGain();
      effectsBus.gain.value = settings.soundEnabled ? settings.soundVolume * .0018 : 0;
      effectsBus.connect(context.destination);
    }
    return context;
  }

  function oscillator(frequency, type = "sine") {
    const tone = context.createOscillator();
    tone.type = type;
    tone.frequency.value = frequency;
    return tone;
  }

  function playVoice(voice, output, time, { peak, attack, release, hold = attack }, filter) {
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(.0001, time);
    envelope.gain.exponentialRampToValueAtTime(peak, time + attack);
    envelope.gain.setValueAtTime(peak, time + hold);
    envelope.gain.exponentialRampToValueAtTime(.0001, time + release);
    voice.connect(envelope);
    envelope.connect(filter || output);
    if (filter) filter.connect(output);
    voice.onended = () => {
      voice.disconnect();
      envelope.disconnect();
      filter?.disconnect();
    };
    voice.start(time);
    voice.stop(time + release + .02);
    return envelope;
  }

  function startAmbient() {
    if (ambientTimer) return;
    ambientBus = context.createGain();
    ambientBus.gain.value = settings.musicVolume * .005;
    ambientBus.connect(context.destination);

    ambientDelay = context.createDelay(1.5);
    ambientDelay.delayTime.value = .48;
    const feedback = context.createGain();
    feedback.gain.value = .22;
    const wet = context.createGain();
    wet.gain.value = .22;
    ambientDelay.connect(feedback).connect(ambientDelay);
    ambientDelay.connect(wet).connect(ambientBus);

    const hz = note => 440 * 2 ** ((note - 69) / 12);
    let step = 0;
    let time = context.currentTime + .08;
    function schedule() {
      // Resume near the current audio clock after a background timer was throttled.
      time = Math.max(time, context.currentTime + .025);
      while (time < context.currentTime + 1.1) {
        const chord = chords[Math.floor(step / 8) % chords.length];
        const beat = step % 8;
        if (beat === 0) {
          const filter = context.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(850, time);
          filter.frequency.linearRampToValueAtTime(1450, time + 4);
          filter.Q.value = .3;
          filter.connect(ambientBus);
          chord.forEach((note, index) => {
            const tone = oscillator(hz(note), index === 0 ? "sine" : "triangle");
            tone.detune.value = (index - 1.5) * 3;
            playVoice(tone, filter, time, { peak: index === 0 ? .075 : .025, attack: 1.8, hold: 5.1, release: 8 });
            if (index === chord.length - 1) tone.addEventListener("ended", () => filter.disconnect(), { once: true });
          });
        }
        if (beat === 0 || beat === 4) {
          const pulse = oscillator(64);
          pulse.frequency.setValueAtTime(64, time);
          pulse.frequency.exponentialRampToValueAtTime(42, time + .4);
          playVoice(pulse, ambientBus, time, { peak: .045, attack: .06, release: .9 });
        }
        if (beat === 1 || beat === 3 || beat === 6) {
          const note = chord[melody[step % melody.length]] + 12;
          const envelope = playVoice(oscillator(hz(note)), ambientBus, time, { peak: .045, attack: .035, release: 2.5 });
          envelope.connect(ambientDelay);
        }
        step++;
        time += .8;
      }
    }
    schedule();
    ambientTimer = setInterval(schedule, 200);
  }

  function stopMusic() {
    playbackRequest = null;
    player.pause();
    if (!ambientTimer) return;
    clearInterval(ambientTimer);
    ambientTimer = null;
    ambientBus.disconnect();
    ambientDelay.disconnect();
    ambientBus = ambientDelay = null;
  }

  function startMusic() {
    if (!settings.musicEnabled || !source) return;
    if (source === "ambient") {
      try {
        const ctx = audioContext();
        startAmbient();
        if (ctx.state === "running") setStatus("原创音乐正在播放。");
        else ctx.resume().then(() => {
          if (source === "ambient" && settings.musicEnabled) setStatus("原创音乐正在播放。");
        }).catch(() => {
          if (source === "ambient" && settings.musicEnabled) setStatus("点击画面以开始播放背景音乐。");
        });
      } catch {
        setStatus("无法播放原创音乐。");
      }
      return;
    }
    if (!player.paused || player.error || playbackRequest) return;
    const request = player.play();
    playbackRequest = request;
    request.catch(error => {
      if (playbackRequest === request && error.name === "NotAllowedError") {
        setStatus("点击画面以开始播放背景音乐。");
      }
    }).finally(() => {
      if (playbackRequest === request) playbackRequest = null;
    });
  }

  function activateTrack(kind, file) {
    stopMusic();
    player.removeAttribute("src");
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = file ? URL.createObjectURL(file) : null;
    localName = file?.name;
    source = kind;
    if (kind !== "ambient") player.src = objectUrl || (kind === "recommended" ? recommendedTrack : videoTrack);
    player.load();
    status = settings.musicEnabled ? "正在准备背景音乐…" : "背景音乐已关闭。";
    applyLevels();
    syncControls();
    startMusic();
  }

  function selectTrack(kind, file) {
    const revision = ++selection;
    saveFailed = false;
    activateTrack(kind, file);
    savedSource = kind === "local" ? "video" : kind;
    saveSettings();
    if (!file) return;

    accessTrack("readwrite", store => store.put(file, "selected")).then(() => {
      if (selection !== revision) return;
      savedSource = "local";
      saveSettings();
    }).catch(() => {
      if (selection !== revision) return;
      saveFailed = true;
      syncControls();
    });
  }

  function playClick(target) {
    if (!settings.soundEnabled || settings.soundVolume === 0) return;
    try {
      const ctx = audioContext();
      if (ctx.state !== "running") ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const frequency = target.matches(".planet-item,.moon-submenu button,[data-target]") ? 570 : 740;
      const tone = oscillator(frequency);
      tone.frequency.setValueAtTime(frequency, now);
      tone.frequency.exponentialRampToValueAtTime(frequency * .72, now + .075);
      playVoice(tone, effectsBus, now, { peak: .13, attack: .008, release: .11 });
    } catch {}
  }

  function playTravelSound() {
    if (!settings.soundEnabled || settings.soundVolume === 0) return;
    try {
      const ctx = audioContext();
      if (ctx.state !== "running") ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const duration = .52;
      const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * .45;
      const voice = ctx.createBufferSource();
      voice.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = .75;
      filter.frequency.setValueAtTime(1800, now);
      filter.frequency.exponentialRampToValueAtTime(380, now + duration);
      playVoice(voice, effectsBus, now, { peak: .26, attack: .07, release: duration }, filter);
    } catch {}
  }

  function closePanel(doc, restoreFocus = false) {
    const view = views.get(doc);
    if (!view || view.audioPanel.hidden) return false;
    view.audioPanel.hidden = true;
    view.audioButton.setAttribute("aria-expanded", "false");
    if (restoreFocus) view.audioButton.focus({ preventScroll: true });
    return true;
  }

  function attachControls(doc) {
    if (views.has(doc)) return;
    const ids = [
      "audioPanel", "audioButton", "closeAudio", "musicEnabled", "musicVolume", "musicVolumeValue",
      "soundEnabled", "soundVolume", "soundVolumeValue", "musicSourceLabel", "audioStatus",
      "musicImport", "musicFile", "musicPreset", "musicReset", "musicRecommended",
    ];
    const view = Object.fromEntries(ids.map(id => [id, doc.getElementById(id)]));
    views.set(doc, view);
    view.audioButton.addEventListener("click", () => {
      if (closePanel(doc)) return;
      view.audioPanel.hidden = false;
      view.audioButton.setAttribute("aria-expanded", "true");
    });
    view.closeAudio.addEventListener("click", event => closePanel(doc, event.isTrusted));
    for (const key of Object.keys(settings)) {
      const control = view[key];
      const toggle = control.type === "checkbox";
      control.addEventListener(toggle ? "change" : "input", () => {
        settings[key] = toggle ? control.checked : Number(control.value);
        applyLevels();
        if (key === "musicEnabled") {
          if (settings.musicEnabled) {
            setStatus("正在准备背景音乐…");
            startMusic();
          } else {
            stopMusic();
            setStatus("背景音乐已关闭。");
          }
        }
        syncControls();
        saveSettings();
      });
    }
    view.musicImport?.addEventListener("click", () => view.musicFile.click());
    view.musicFile.addEventListener("change", () => {
      const file = view.musicFile.files[0];
      if (file) selectTrack("local", file);
      view.musicFile.value = "";
    });
    view.musicRecommended?.addEventListener("click", () => {
      settings.musicEnabled = true;
      selectTrack("recommended");
    });
    view.musicPreset.addEventListener("click", () => selectTrack("video"));
    view.musicReset.addEventListener("click", () => selectTrack("ambient"));
    doc.addEventListener("pointerdown", startMusic, { capture: true });
    doc.addEventListener("keydown", startMusic, { capture: true });
    doc.addEventListener("click", event => {
      const target = event.target.closest?.('button, input[type="checkbox"], .body-label');
      if (target && !target.disabled) playClick(target);
    }, { capture: true });
    doc.defaultView.addEventListener("pagehide", () => views.delete(doc), { once: true });
    syncControls();
  }

  player.addEventListener("playing", () => {
    if (!player.paused && settings.musicEnabled) {
      setStatus(source === "local" ? "本地音乐正在播放。" : source === "recommended" ? "作者推荐歌曲正在播放。" : "视频音乐正在播放。");
    }
  });
  player.addEventListener("error", () => {
    if (player.error && settings.musicEnabled) setStatus("音频加载失败，请选择其他音乐。");
  });
  window.galaxyAudio = { attachControls, closePanel, playTravelSound };
  attachControls(document);

  activateTrack("video");
})();
