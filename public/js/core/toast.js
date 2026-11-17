(() => {
  const active = new WeakMap();
  const duration = 3000;
  const exitDuration = 180;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const shifted = { translate: '0 calc(-1 * var(--vds-spacing-sm))', opacity: 0 };
  const resting = { translate: '0 0', opacity: 1 };

  function close(toast, immediate = false) {
    const entry = active.get(toast);
    if (!entry || (toast.inert && !immediate)) return;
    clearTimeout(entry.timer);
    toast.removeEventListener('vds:dismiss', entry.dismiss);
    entry.animation?.cancel();
    if (!toast.inert) {
      toast.inert = true;
      entry.onClose?.();
    }
    const finish = () => {
      toast.hidden = true;
      toast.inert = false;
      active.delete(toast);
    };
    if (immediate || reducedMotion.matches) {
      finish();
      return;
    }
    entry.animation = toast.animate([resting, shifted], { duration: exitDuration, easing: 'ease-in', fill: 'forwards' });
    entry.animation.onfinish = () => {
      finish();
      entry.animation.cancel();
    };
  }

  function show(toast, onClose) {
    close(toast, true);
    toast.hidden = false;
    const dismiss = event => {
      event.preventDefault();
      close(toast);
    };
    const entry = { dismiss, onClose };
    if (!reducedMotion.matches) {
      entry.animation = toast.animate([shifted, resting], { duration: 220, easing: 'ease-out' });
    }
    entry.timer = setTimeout(() => close(toast), duration - (reducedMotion.matches ? 0 : exitDuration));
    active.set(toast, entry);
    toast.addEventListener('vds:dismiss', dismiss);
  }

  window.vneToast = { show, close };
})();
