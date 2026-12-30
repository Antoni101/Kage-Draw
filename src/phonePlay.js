export function isPhoneBrowser() {
  const { userAgent, userAgentData, maxTouchPoints } = navigator;
  if (/iPad|Tablet/i.test(userAgent)) return false;
  return /iPhone|iPod|Windows Phone/i.test(userAgent)
    || /Android.*Mobile/i.test(userAgent)
    || (userAgentData?.mobile === true && maxTouchPoints > 0);
}

export function createPlayTimers(host = globalThis) {
  const timers = new Set();
  let paused = false;
  const now = () => host.performance.now();

  function arm(timer) {
    timer.scheduled = now();
    timer.handle = host.setTimeout(() => {
      if (timer.repeat) {
        timer.remaining = timer.delay;
        arm(timer);
      } else {
        timers.delete(timer);
      }
      timer.callback();
    }, timer.remaining);
  }
  function schedule(callback, delay, repeat) {
    const timer = { callback, delay, repeat, remaining: delay };
    timers.add(timer);
    if (!paused) arm(timer);
    return timer;
  }
  function cancel(timer) {
    if (!timers.delete(timer)) return;
    host.clearTimeout(timer.handle);
  }
  return {
    setTimeout: (callback, delay = 0) => schedule(callback, delay, false),
    setInterval: (callback, delay) => schedule(callback, delay, true),
    clearTimeout: cancel,
    clearInterval: cancel,
    setPaused(value) {
      if (value === paused) return;
      paused = value;
      for (const timer of timers) {
        if (paused) {
          host.clearTimeout(timer.handle);
          timer.remaining = Math.max(0, timer.remaining - (now() - timer.scheduled));
        } else arm(timer);
      }
    },
    clear() {
      for (const timer of timers) cancel(timer);
    },
  };
}
