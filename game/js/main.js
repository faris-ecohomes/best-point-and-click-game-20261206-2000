// main.js — the game itself: state, the render loop, walking, scene changes,
// hotspot activation, the HUD, the ending, and screenshot mode (?shot=...).
// It wires together world, paint, characters, dialogue, inventory, audio, input.

var Game = (function () {
  var canvas, ctx;
  var state, player, pendingAction;
  var revealLabels = false;
  var clockTimer = 0;

  function freshState() {
    return {
      scene: 'cottage',
      bramHelped: false,
      doorUnlocked: false,
      lampOiled: false,
      lensClean: false,
      lampLit: false,
      teapotTaken: false,
      ragTaken: false,
      keyTaken: false,
      shedSearched: false,
      clockMinutes: 23 * 60 + 40,
      endingShown: false
    };
  }

  function freshPlayer(x, y) {
    return { x: x, y: y, targetX: null, facing: 1, walkPhase: 0, moving: false };
  }

  // ---- scene / hotspot plumbing -------------------------------------------

  function sceneDef() { return SCENES[state.scene]; }

  function isHotspotActive(hs) {
    if (hs.id === 'teapot' && state.teapotTaken) return false;
    if (hs.id === 'rag' && state.ragTaken) return false;
    if (hs.id === 'drawer' && state.keyTaken) return false;
    if (hs.id === 'bram' && state.scene !== 'cottage') return false;
    return true;
  }

  function hotspotAt(x, y) {
    const list = sceneDef().hotspots;
    for (let i = list.length - 1; i >= 0; i--) {
      const hs = list[i];
      if (!isHotspotActive(hs)) continue;
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
    }
    return null;
  }

  function hotspotLabel(hs) {
    if (hs.id === 'lens') return state.lensClean ? 'Clean lens glass' : 'Sooty lens glass';
    if (hs.id === 'lamp') return state.lampLit ? 'The great lamp (lit)' : 'The great lamp';
    if (hs.id === 'shed') return state.shedSearched ? 'Tool shed (searched)' : 'Tool shed';
    return hs.label;
  }

  function hotspotCenter(hs) { return { x: hs.x + hs.w / 2, y: hs.y + 14 }; }

  // ---- walking --------------------------------------------------------------

  function walkTo(x, y, then) {
    const floorY = sceneDef().floorY;
    player.targetX = clamp(x, 40, SCENE_W - 40);
    player.y = floorY;
    pendingAction = then || null;
  }

  function updatePlayer(dt) {
    if (player.targetX === null) { player.moving = false; return; }
    const dx = player.targetX - player.x;
    const speed = 260;
    if (Math.abs(dx) < 4) {
      player.x = player.targetX;
      player.targetX = null;
      player.moving = false;
      const act = pendingAction; pendingAction = null;
      if (act) act();
      return;
    }
    player.facing = dx > 0 ? 1 : -1;
    player.moving = true;
    player.walkPhase += dt * 11;
    player.x += Math.sign(dx) * speed * dt;
    if (Math.random() < dt * 2.2) AudioFX.step();
  }

  // ---- hotspot activation ---------------------------------------------------

  function activateHotspot(hs) {
    if (Dialogue.isOpen()) { Dialogue.advance(); return; }
    const sel = Inventory.getSelected();
    walkTo(hs.stand.x, hs.stand.y, function () {
      if (sel) {
        Inventory.clearSelection();
        Puzzles.useItemOn(sel, hs.id, state, function () {
          updateHUD();
          // Unlocking the lighthouse door with the key opens the way in:
          // once the player has read the line, walk straight through.
          if (hs.id === 'lighthouse' && state.doorUnlocked) changeScene('lantern');
          if (state.lampLit) maybeShowEnding();
        });
        return;
      }
      doHotspot(hs);
    });
  }

  function doHotspot(hs) {
    switch (hs.id) {
      case 'bram':
        Dialogue.say(state.bramHelped ? DIALOG.bramAfter : DIALOG.bramCold, updateHUD);
        break;
      case 'teapot':
        state.teapotTaken = true;
        Inventory.add('teapot');
        Dialogue.say(DIALOG.teapotTaken, updateHUD);
        break;
      case 'rag':
        state.ragTaken = true;
        Inventory.add('rag');
        Dialogue.say(DIALOG.ragTaken, updateHUD);
        break;
      case 'drawer':
        state.keyTaken = true;
        Inventory.add('brassKey');
        Dialogue.say(DIALOG.drawerLocked, updateHUD);
        break;
      case 'shed':
        if (!state.shedSearched) {
          state.shedSearched = true;
          Inventory.add('oilCan');
          Dialogue.say(DIALOG.shedNote, updateHUD);
        } else {
          Dialogue.say(DIALOG.shedEmpty, updateHUD);
        }
        break;
      case 'lighthouse':
        if (!state.doorUnlocked) { Dialogue.say(DIALOG.doorLocked, updateHUD); break; }
        changeScene('lantern');
        break;
      case 'lamp':
        if (state.lampLit) { Dialogue.sayOne('Narrator', 'The great lamp burns bright, its beam sweeping the storm.', updateHUD); break; }
        Dialogue.say(DIALOG.lampDark, updateHUD);
        break;
      case 'lens':
        if (state.lensClean) { Dialogue.sayOne('Mira', 'The lens is clean now \u2014 the light will shine straight through.', updateHUD); break; }
        Dialogue.sayOne('Mira', 'The lens glass is black with soot. A rag would wipe it clean.', updateHUD);
        break;
      case 'logbook': Dialogue.say(DIALOG.logbook, updateHUD); break;
      case 'well': Dialogue.say(DIALOG.wellLook, updateHUD); break;
      case 'lampPost': Dialogue.say(DIALOG.lampPostLook, updateHUD); break;
      case 'fireplace': Dialogue.say(DIALOG.fireplaceLook, updateHUD); break;
      case 'window':
        Dialogue.say(state.scene === 'lantern' ? DIALOG.windowLantern : DIALOG.windowCottage, updateHUD);
        break;
      case 'doorGarden': changeScene('garden'); break;
      case 'gateBack': changeScene('cottage'); break;
      case 'stairs': changeScene('garden'); break;
      default: break;
    }
  }

  function changeScene(id) {
    state.scene = id;
    const def = SCENES[id];
    player = freshPlayer(def.spawn.x, def.spawn.y);
    pendingAction = null;
    Dialogue.close();
    document.getElementById('sceneLabel').textContent = def.name;
    AudioFX.blip();
    updateHUD();
  }

  // ---- HUD ------------------------------------------------------------------

  function updateHUD() {
    document.getElementById('clock').innerHTML =
      formatClock(state.clockMinutes) + ' &middot; Storm Night';
    const n = Puzzles.solvedCount(state);
    document.getElementById('progress').textContent = 'Puzzles ' + n + ' / 3';
  }

  function maybeShowEnding() {
    if (state.endingShown || !state.lampLit) return;
    // Wait until the lamp-lit dialogue has been read through.
    const check = setInterval(function () {
      if (!Dialogue.isOpen()) {
        clearInterval(check);
        state.endingShown = true;
        document.getElementById('ending').classList.remove('hidden');
        updateHUD();
      }
    }, 300);
  }

  // ---- rendering --------------------------------------------------------------

  // Hotspot labels are placed one by one; each new label tries several
  // vertical offsets and takes the first that does not overlap a label
  // already placed, so neighbours (Bram, the fireplace, the door) never
  // stack on top of each other.
  function drawSparkles(t) {
    const placed = [];
    sceneDef().hotspots.forEach(function (hs) {
      if (!isHotspotActive(hs)) return;
      const c = hotspotCenter(hs);
      const pulse = 0.55 + 0.35 * Math.sin(t * 2.4 + hs.x);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(c.x, c.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f4d98a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(c.x, c.y, 8 + 2 * Math.sin(t * 2.4 + hs.x), 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (!revealLabels) return;
      ctx.save();
      ctx.font = '13px Georgia, serif';
      const label = hs.verb + ' ' + hotspotLabel(hs);
      const w = ctx.measureText(label).width + 14;
      const bx = clamp(c.x - w / 2, 4, SCENE_W - w - 4);
      let by = c.y + 12;
      for (const dy of [12, -34, 36, -58, 60]) {
        const cand = c.y + dy;
        const clash = placed.some(function (r) {
          return bx < r.x + r.w && bx + w > r.x && cand < r.y + 22 && cand + 20 > r.y;
        });
        if (!clash) { by = cand; break; }
        by = cand;
      }
      placed.push({ x: bx, y: by, w: w });
      ctx.fillStyle = 'rgba(12,14,24,0.92)';
      ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(bx, by, w, 20, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(label, bx + 7, by + 14);
      ctx.restore();
    });
  }

  function frame(t, dt) {
    updatePlayer(dt);
    ctx.drawImage(paintScene(state.scene, state), 0, 0);
    if (state.scene === 'cottage') drawBram(ctx, 1000, 428, state.bramHelped);
    drawMira(ctx, player.x, player.y, player.facing, player.walkPhase, player.moving);
    drawSparkles(t);
    // in-game clock: one minute every 12 seconds of play
    clockTimer += dt;
    if (clockTimer > 12) {
      clockTimer = 0;
      state.clockMinutes += 1;
      updateHUD();
    }
  }

  // ---- screenshot mode ----------------------------------------------------------

  // ?shot=late  — dense near-end state for the cover: lantern room, lamp oiled,
  // lens clean, satchel full, a dialogue line open, every hotspot visible.
  // ?shot=cottage / ?shot=garden — those scenes with items and a line open.
  // ?shot=end — the lamp lit, beam across the storm, ending card up.
  function applyShotMode() {
    const q = new URLSearchParams(window.location.search);
    const shot = q.get('shot');
    if (!shot) return;
    revealLabels = true;
    if (shot === 'late') {
      state.scene = 'lantern';
      state.bramHelped = true; state.doorUnlocked = true;
      state.lampOiled = true; state.lensClean = true;
      state.teapotTaken = true; state.ragTaken = true; state.keyTaken = true; state.shedSearched = true;
      state.clockMinutes = 2 * 60 + 15;
      Inventory.setList(['oilCan', 'matches', 'brassKey']);
      player = freshPlayer(820, 430);
      player.facing = -1;
      document.getElementById('sceneLabel').textContent = SCENES.lantern.name;
      Dialogue.say(DIALOG.shotLate);
    } else if (shot === 'cottage') {
      state.scene = 'cottage';
      state.teapotTaken = true; state.keyTaken = true;
      state.clockMinutes = 23 * 60 + 52;
      Inventory.setList(['teapot', 'brassKey']);
      player = freshPlayer(830, 428);
      player.facing = -1;
      document.getElementById('sceneLabel').textContent = SCENES.cottage.name;
      Dialogue.say(DIALOG.bramCold);
    } else if (shot === 'garden') {
      state.scene = 'garden';
      state.bramHelped = true;
      state.clockMinutes = 0 * 60 + 20;
      Inventory.setList(['oilCan', 'brassKey', 'rag']);
      player = freshPlayer(430, 436);
      player.facing = 1;
      document.getElementById('sceneLabel').textContent = SCENES.garden.name;
      Dialogue.say(DIALOG.shedNote);
    } else if (shot === 'end') {
      // Final-progress view: the lamp lit, its beam across the storm, 3/3 puzzles,
      // a dialogue line open. The ending card stays for real play, not this shot,
      // so the beam itself is visible.
      state.scene = 'lantern';
      state.bramHelped = true; state.doorUnlocked = true;
      state.lampOiled = true; state.lensClean = true; state.lampLit = true;
      state.teapotTaken = true; state.ragTaken = true; state.keyTaken = true; state.shedSearched = true;
      state.clockMinutes = 3 * 60 + 5;
      Inventory.setList(['matches', 'oilCan']);
      player = freshPlayer(820, 430);
      player.facing = -1;
      document.getElementById('sceneLabel').textContent = SCENES.lantern.name;
      Dialogue.say(DIALOG.lampLit);
    }
    updateHUD();
  }

  // ---- boot ---------------------------------------------------------------------

  function restart() {
    state = freshState();
    player = freshPlayer(SCENES.cottage.spawn.x, SCENES.cottage.spawn.y);
    pendingAction = null;
    revealLabels = false;
    clearSceneCache();
    Inventory.setList([]);
    Dialogue.close();
    document.getElementById('ending').classList.add('hidden');
    document.getElementById('sceneLabel').textContent = SCENES.cottage.name;
    updateHUD();
    Dialogue.say(DIALOG.intro);
  }

  function boot() {
    canvas = document.getElementById('scene');
    ctx = canvas.getContext('2d');
    state = freshState();
    player = freshPlayer(SCENES.cottage.spawn.x, SCENES.cottage.spawn.y);
    document.getElementById('sceneLabel').textContent = SCENES.cottage.name;
    Inventory.render();
    updateHUD();

    Input.bind({
      hotspotAt: hotspotAt,
      hotspotLabel: hotspotLabel,
      selectedItem: function () { return Inventory.getSelected(); },
      onHotspot: activateHotspot,
      onWalkTo: function (x, y) {
        if (Dialogue.isOpen()) { Dialogue.advance(); return; }
        Inventory.clearSelection();
        walkTo(x, y, null);
      },
      onEscape: function () {
        if (Dialogue.isOpen()) { Dialogue.advance(); return; }
        Inventory.clearSelection();
      },
      onReveal: function (on) { revealLabels = on; },
      onSelectSlot: function (i) {
        const list = Inventory.list();
        if (list[i]) Inventory.select(list[i]);
      },
      onNudge: function (dx) {
        if (Dialogue.isOpen()) return;
        walkTo(player.x + dx, player.y, null);
      },
      onRestart: restart
    });

    applyShotMode();
    if (!new URLSearchParams(window.location.search).get('shot')) {
      Dialogue.say(DIALOG.intro);
    }

    let last = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      frame(now / 1000, dt);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  document.addEventListener('DOMContentLoaded', boot);
  return { boot: boot };
})();
