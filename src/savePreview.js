let renderer;
const overlays = [
  '.modal-backdrop', '.debug-grant-backdrop', '.npc-help-backdrop', '.victory-backdrop', '.pack-backdrop',
  '.ren-dialogue-backdrop', '.guide-dialogue', '.opening-scene', '.area-transition',
  '.save-loading', '.new-game-fade', '.progress-notice', '.area-warning',
  '.autosave-indicator', '.fight-now-playing', '.encounter-transition', '.audio-start-prompt',
].join(',');

async function renderGameplay(frame) {
  renderer ??= import('html2canvas').then(module => module.default);
  const render = await renderer;
  if (!frame?.isConnected) return null;
  const options = {
    scale: .4,
    logging: false,
    backgroundColor: null,
    imageTimeout: 2000,
    width: frame.offsetWidth,
    height: frame.offsetHeight,
    ignoreElements: element => element.matches(overlays),
    onclone(document, stage) {
      // Keep the game's own coordinate system, independent of the browser zoom.
      Object.assign(stage.style, { top: '0', left: '0', transform: 'none', contain: 'paint' });

      // Use an equivalent gradient for fog so both renderers keep the player visible.
      const fog = stage.querySelector('.world-fog');
      if (fog) {
        const computed = document.defaultView.getComputedStyle(fog);
        const tint = computed.backgroundColor;
        const focus = computed.getPropertyValue('--fog-x').trim() || '50%';
        fog.style.background = `radial-gradient(ellipse at ${focus} 76%, transparent 14%, ${tint} 76%)`;
        fog.style.maskImage = 'none';
        fog.style.webkitMaskImage = 'none';
      }

      // html2canvas expects RGB or HSL. Browsers may serialize color-mix() as color(srgb).
      const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      if (!context) return;
      const ink = ['backgroundColor', 'color', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor'];
      const modernColor = /(?:color|oklch|oklab|lab|lch)\([^()]*\)/g;
      const rgb = color => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
        return `rgba(${r}, ${g}, ${b}, ${a / 255})`;
      };
      for (const element of [stage, ...stage.querySelectorAll('*')]) {
        const computed = document.defaultView.getComputedStyle(element);
        for (const property of [...ink, 'backgroundImage', 'boxShadow', 'textShadow']) {
          const value = computed[property];
          const normalized = value?.replace(modernColor, rgb);
          if (normalized !== value) element.style[property] = normalized;
        }
      }
    },
  };

  try {
    // The browser can paint transforms, masks, and pixel art directly.
    const canvas = await render(frame, { ...options, foreignObjectRendering: true });
    const context = canvas.getContext('2d');
    if (context.getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data[3] > 0) {
      return canvas.toDataURL('image/webp', .68);
    }
  } catch {
    // Some browsers restrict canvas reads after painting a foreignObject.
  }
  const canvas = await render(frame, options);
  return canvas.toDataURL('image/webp', .68);
}

export function writeGameSave(key, snapshot, frame, onPreview) {
  const save = { ...snapshot, savedAt: Date.now() };
  const serialized = JSON.stringify(save);
  localStorage.setItem(key, serialized);

  if (frame) renderGameplay(frame).then(preview => {
    // A slow capture must never overwrite a newer save or recreate a deleted slot.
    if (preview && localStorage.getItem(key) === serialized) {
      localStorage.setItem(key, JSON.stringify({ ...save, preview }));
      onPreview();
    }
  }).catch(() => {
    // The playable save is already stored if capture or thumbnail storage fails.
  });
}
