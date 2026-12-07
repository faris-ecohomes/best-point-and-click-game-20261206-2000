// input.js — mouse and keyboard input for the game.
// One clear job: turn pointer and key events into game calls. It knows nothing
// about puzzles or scenes; main.js hands it its callbacks through Input.bind().

var Input = (function () {
  var handlers = null;
  var canvas = null;
  var tooltip = null;
  var hovered = null;

  function canvasPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  }

  function onMove(e) {
    if (!handlers) return;
    const p = canvasPos(e);
    const hs = handlers.hotspotAt(p.x, p.y);
    hovered = hs;
    if (hs) {
      const sel = handlers.selectedItem();
      const label = handlers.hotspotLabel ? handlers.hotspotLabel(hs) : hs.label;
      const verb = sel ? 'Use ' + (ITEMS[sel] ? ITEMS[sel].name : sel) + ' on' : hs.verb;
      tooltip.textContent = verb + ' ' + label;
      tooltip.style.left = p.x + 'px';
      tooltip.style.top = p.y + 'px';
      tooltip.classList.remove('hidden');
      canvas.style.cursor = 'pointer';
    } else {
      tooltip.classList.add('hidden');
      canvas.style.cursor = 'default';
    }
  }

  function onClick(e) {
    if (!handlers) return;
    AudioFX.ensure();
    AudioFX.startWind();
    const p = canvasPos(e);
    const hs = handlers.hotspotAt(p.x, p.y);
    if (hs) handlers.onHotspot(hs);
    else handlers.onWalkTo(p.x, p.y);
  }

  function onKey(e) {
    if (!handlers) return;
    if (e.key === 'Escape') { handlers.onEscape(); return; }
    if (e.key === ' ') { handlers.onReveal(true); e.preventDefault(); return; }
    if (e.key >= '1' && e.key <= '5') { handlers.onSelectSlot(Number(e.key) - 1); return; }
    const step = 26;
    if (e.key === 'ArrowLeft' || e.key === 'a') handlers.onNudge(-step);
    if (e.key === 'ArrowRight' || e.key === 'd') handlers.onNudge(step);
  }

  function onKeyUp(e) {
    if (!handlers) return;
    if (e.key === ' ') handlers.onReveal(false);
  }

  function bind(h) {
    handlers = h;
    canvas = document.getElementById('scene');
    tooltip = document.getElementById('tooltip');
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    document.addEventListener('keyup', onKeyUp);
    document.getElementById('dialog').addEventListener('click', function () { Dialogue.advance(); });
    document.getElementById('againBtn').addEventListener('click', function () { handlers.onRestart(); });
  }

  return { bind: bind };
})();
