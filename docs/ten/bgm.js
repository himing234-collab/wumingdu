/* 回雁渡 — a small, optional music layer shared by the story and arena.
   Audio starts after a user gesture, respecting browser autoplay rules. */
(() => {
  function mount() {
  const KEY = 'wmd.ten.bgm.enabled';
  const SETTINGS = 'wmd.ten.recall93.v3.settings';
  let enabled = true, started = false, audio;
  try { enabled = localStorage.getItem(KEY) !== '0'; } catch {}

  const button = document.createElement('button');
  button.id = 'bgmToggle';
  button.type = 'button';
  button.setAttribute('aria-label', '切换背景音乐');
  button.style.cssText = 'position:fixed;top:max(5px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:1001;padding:4px 10px;background:#14282bd9;color:#f0d7a5;border:1px solid #bd9966a0;border-radius:3px;font:12px/1.4 sans-serif;letter-spacing:.08em;cursor:pointer;touch-action:manipulation';
  document.body.append(button);
  // The arena rebuilds its body after the compressed game bundle arrives.
  const keepButton = () => { if (!button.isConnected) document.body.append(button); };
  new MutationObserver(keepButton).observe(document.documentElement, {childList:true});

  function settings() {
    try {
      const s = JSON.parse(localStorage.getItem(SETTINGS) || '{}');
      return {mute: !!s.mute, volume: Math.max(0, Math.min(1, (s.volume ?? 65) / 100))};
    } catch { return {mute:false, volume:.65}; }
  }
  function paint(s) {
    button.textContent = enabled && !s.mute ? '♫ 配乐开' : '♫ 配乐关';
    button.setAttribute('aria-pressed', String(enabled && !s.mute));
    button.title = s.mute ? '游戏设置已静音；请在设置中开启声音' : '开启或关闭背景音乐';
  }
  function sync() {
    keepButton();
    const s = settings();
    paint(s);
    if (!audio) return;
    audio.volume = enabled && !s.mute ? .22 * s.volume : 0;
    if (!enabled || s.mute || document.hidden) audio.pause();
    else if (started && audio.paused) audio.play().catch(() => {});
  }
  function start() {
    if (started || !enabled || settings().mute) return;
    started = true;
    audio = new Audio('huiyandu.mp3');
    audio.preload = 'none';
    audio.loop = true;
    sync();
    audio.play().catch(() => { started = false; });
  }
  button.addEventListener('click', e => {
    e.stopPropagation();
    enabled = !enabled;
    try { localStorage.setItem(KEY, enabled ? '1' : '0'); } catch {}
    if (enabled) start();
    sync();
  });
  document.addEventListener('pointerdown', e => { if (e.target !== button) start(); }, {capture:true,passive:true});
  document.addEventListener('keydown', start, {capture:true});
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('storage', sync);
  setInterval(sync, 800);
  sync();
  }
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount, {once:true});
})();
