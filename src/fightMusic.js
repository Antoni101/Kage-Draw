// Two audio elements let the next local track start before the current one ends.
const crossfadeMs = 2800;

export function createFightMusic(elements, tracks, shuffle, announce) {
  let queue = [];
  let selected = null;
  let loading = null;
  let volume = 0;
  let paused = false;
  let lastTrack;
  const fades = new Map();
  const failed = new Set();

  function fade(audio, target, duration, pause = false) {
    cancelAnimationFrame(fades.get(audio));
    const initial = audio.volume;
    const start = performance.now();
    function step(now) {
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      const blend = progress * progress * (3 - 2 * progress);
      audio.volume = initial + (target - initial) * blend;
      if (progress < 1) fades.set(audio, requestAnimationFrame(step));
      else {
        fades.delete(audio);
        if (pause) audio.pause();
      }
    }
    fades.set(audio, requestAnimationFrame(step));
  }

  function play(audio) {
    if (!paused && audio?.paused) audio.play().catch(() => {});
  }

  function next() {
    if (loading) return;
    if (!queue.length) {
      queue = shuffle(tracks.filter(track => !failed.has(track)));
      if (queue.length > 1 && queue.at(-1) === lastTrack) queue.unshift(queue.pop());
    }
    const src = queue.pop();
    if (!src) return;
    const audio = elements.find(element => element !== selected);
    cancelAnimationFrame(fades.get(audio));
    fades.delete(audio);
    audio.pause();
    audio.volume = 0;
    loading = { audio, src };
    audio.src = src;
    if (volume) play(audio);
  }

  const listeners = elements.flatMap(audio => {
    const handlers = {
      playing() {
        if (!volume || paused) { audio.pause(); return; }
        if (audio === loading?.audio) {
          const outgoing = selected;
          const remaining = outgoing ? (outgoing.duration - outgoing.currentTime) * 1000 : Infinity;
          const duration = Math.min(crossfadeMs, Math.max(100, remaining || crossfadeMs));
          if (outgoing) fade(outgoing, 0, duration, true);
          selected = audio;
          lastTrack = loading.src;
          loading = null;
          announce(lastTrack);
          fade(audio, volume, duration);
        } else if (audio === selected && !fades.has(audio)) {
          fade(audio, volume, crossfadeMs);
        }
      },
      timeupdate() {
        if (audio === selected && volume && audio.duration - audio.currentTime <= 3) next();
      },
      ended() {
        if (audio === selected && volume) next();
      },
      error() {
        if (audio !== loading?.audio) return;
        failed.add(loading.src);
        loading = null;
        if (volume) next();
      },
    };
    return Object.entries(handlers).map(([event, handler]) => {
      audio.addEventListener(event, handler);
      return () => audio.removeEventListener(event, handler);
    });
  });

  return {
    begin(target) {
      failed.clear();
      for (const audio of elements) {
        cancelAnimationFrame(fades.get(audio));
        audio.pause();
        audio.volume = 0;
      }
      fades.clear();
      selected = null;
      loading = null;
      volume = target;
      next();
    },
    next,
    resume() {
      if (!loading) play(selected);
      else play(loading.audio);
    },
    setPaused(value) {
      if (value === paused) return;
      paused = value;
      if (paused) {
        fades.forEach(cancelAnimationFrame);
        fades.clear();
        elements.forEach(audio => audio.pause());
      } else if (volume) {
        if (selected) selected.volume = volume;
        play(loading?.audio ?? selected);
      }
    },
    setVolume(target) {
      if (target === volume) return;
      volume = target;
      if (!target) {
        elements.forEach(audio => fade(audio, 0, 400, true));
      } else {
        if (selected) {
          if (!loading) play(selected);
          fade(selected, target, crossfadeMs);
        }
        if (loading) {
          cancelAnimationFrame(fades.get(loading.audio));
          fades.delete(loading.audio);
          play(loading.audio);
        }
      }
    },
    destroy() {
      listeners.forEach(remove => remove());
      fades.forEach(cancelAnimationFrame);
      elements.forEach(audio => audio.pause());
    },
  };
}
