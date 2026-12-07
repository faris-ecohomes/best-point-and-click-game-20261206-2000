// inventory.js — the satchel and the puzzles.
// One clear job: what Mira carries, and what happens when an item meets a hotspot.
// Puzzles are solved from the story (tea for Bram, oil before flame, clean lens
// before the match), never by trying every item on every object.

var Inventory = (function () {
  var items = [];
  var selected = null;

  function render() {
    const slots = document.getElementById('invSlots');
    slots.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const slot = document.createElement('div');
      slot.className = 'inv-slot' + (items[i] ? '' : ' empty') + (selected === (items[i] || null) ? ' selected' : '');
      if (items[i]) {
        const it = ITEMS[items[i]];
        slot.innerHTML = '<span class="glyph">' + it.glyph + '</span><span>' + it.name + '</span>';
        slot.title = it.desc + ' (click to select, then click a hotspot to use it)';
        slot.addEventListener('click', function () {
          selected = (selected === items[i]) ? null : items[i];
          AudioFX.blip();
          render();
        });
      } else {
        slot.innerHTML = '<span class="glyph">\u00B7</span><span>empty</span>';
      }
      slots.appendChild(slot);
    }
  }

  function has(id) { return items.indexOf(id) !== -1; }
  function add(id) {
    if (has(id)) return;
    items.push(id);
    AudioFX.pickup();
    render();
  }
  function remove(id) {
    const i = items.indexOf(id);
    if (i !== -1) items.splice(i, 1);
    if (selected === id) selected = null;
    render();
  }
  function getSelected() { return selected; }
  function select(id) {
    if (!has(id)) return;
    selected = (selected === id) ? null : id;
    AudioFX.blip();
    render();
  }
  function clearSelection() { selected = null; render(); }
  function list() { return items.slice(); }
  function setList(ids) { items = ids.slice(); selected = null; render(); }

  return {
    has: has, add: add, remove: remove, getSelected: getSelected, select: select,
    clearSelection: clearSelection, list: list, setList: setList, render: render
  };
})();

// Puzzles: each solved flag feeds the progress counter (0/3) in the top bar.
var Puzzles = (function () {
  function solvedCount(state) {
    return (state.bramHelped ? 1 : 0) + (state.lampOiled ? 1 : 0) + (state.lampLit ? 1 : 0);
  }

  // Returns true when the item did something meaningful here.
  function useItemOn(itemId, hotspotId, state, after) {
    if (hotspotId === 'bram' && itemId === 'teapot' && !state.bramHelped) {
      state.bramHelped = true;
      Inventory.remove('teapot');
      Inventory.add('matches');
      AudioFX.success();
      Dialogue.say(DIALOG.bramTea, after);
      return true;
    }
    if (hotspotId === 'lighthouse' && itemId === 'brassKey' && !state.doorUnlocked) {
      state.doorUnlocked = true;
      AudioFX.success();
      Dialogue.say(DIALOG.doorUnlocked, after);
      return true;
    }
    if (hotspotId === 'lamp' && itemId === 'oilCan' && !state.lampOiled) {
      state.lampOiled = true;
      Inventory.remove('oilCan');
      AudioFX.success();
      Dialogue.say(DIALOG.lampOiled, after);
      return true;
    }
    if (hotspotId === 'lens' && itemId === 'rag' && !state.lensClean) {
      state.lensClean = true;
      Inventory.remove('rag');
      AudioFX.success();
      Dialogue.say(DIALOG.lensCleaned, after);
      return true;
    }
    if (hotspotId === 'lamp' && itemId === 'matches' && !state.lampLit) {
      if (!state.lampOiled) { Dialogue.say(DIALOG.needOil, after); return true; }
      if (!state.lensClean) { Dialogue.say(DIALOG.needClean, after); return true; }
      state.lampLit = true;
      Inventory.remove('matches');
      AudioFX.fanfare();
      clearSceneCache();
      Dialogue.say(DIALOG.lampLit, after);
      return true;
    }
    Dialogue.say(DIALOG.wrongItem, after);
    return false;
  }

  return { solvedCount: solvedCount, useItemOn: useItemOn };
})();
