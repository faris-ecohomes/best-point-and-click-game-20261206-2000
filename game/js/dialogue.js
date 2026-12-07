// dialogue.js — the dialogue panel: shows one line at a time with its speaker,
// advances on click, and hides when the queue is empty.

var Dialogue = (function () {
  var queue = [];
  var onDone = null;

  function panel() { return document.getElementById('dialog'); }
  function speakerEl() { return document.getElementById('speaker'); }
  function lineEl() { return document.getElementById('line'); }

  function showNext() {
    if (queue.length === 0) {
      panel().classList.add('hidden');
      const cb = onDone; onDone = null;
      if (cb) cb();
      return;
    }
    const line = queue[0];
    panel().classList.remove('hidden');
    speakerEl().textContent = line.who;
    lineEl().textContent = line.text;
  }

  function advance() {
    if (panel().classList.contains('hidden')) return;
    queue.shift();
    showNext();
  }

  function say(lines, done) {
    queue = lines.slice();
    onDone = done || null;
    showNext();
  }

  function sayOne(who, text, done) { say([{ who: who, text: text }], done); }

  function isOpen() { return !panel().classList.contains('hidden'); }

  function close() {
    queue = [];
    panel().classList.add('hidden');
    onDone = null;
  }

  return { say: say, sayOne: sayOne, advance: advance, isOpen: isOpen, close: close };
})();
