// paint.js — paints every scene background on canvas with gradients, texture
// and soft light, so the art is painterly rather than flat vector shapes.
// Each scene is painted once into an offscreen canvas and reused per frame.

var SCENE_W = 1280, SCENE_H = 494;

function makeSceneCanvas() {
  const c = document.createElement('canvas');
  c.width = SCENE_W; c.height = SCENE_H;
  return c;
}

// ---- shared paint helpers -------------------------------------------------

function paintWoodWall(ctx, rng, x, y, w, h, base, dark) {
  vgrad(ctx, x, y, w, h, [[0, base], [1, dark]]);
  for (let i = 0; i < 9; i++) {
    const px = x + (w / 9) * i;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(px, y, 2, h);
    ctx.fillStyle = 'rgba(255,220,150,0.05)';
    ctx.fillRect(px + 3, y, 5, h);
  }
  speckle(ctx, rng, x, y, w, h, 260, ['#2a1c10', '#5a3d22', '#7a5a34'], 0.04, 0.12, 1, 4);
}

function paintRainWindow(ctx, rng, x, y, w, h, lit) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  vgrad(ctx, x, y, w, h, [[0, '#0d1626'], [0.6, '#1c2f4a'], [1, '#0a1220']]);
  // moon glow through cloud
  glow(ctx, x + w * 0.7, y + h * 0.3, 60, 'rgba(220,230,255,A)', 0.5);
  ctx.fillStyle = '#dfe8ff';
  ctx.beginPath(); ctx.arc(x + w * 0.7, y + h * 0.3, 16, 0, Math.PI * 2); ctx.fill();
  // rain streaks
  ctx.strokeStyle = 'rgba(180,200,230,0.35)'; ctx.lineWidth = 1;
  for (let i = 0; i < 46; i++) {
    const rx = x + rng() * w, ry = y + rng() * h, len = 8 + rng() * 14;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + len); ctx.stroke();
  }
  // sea line at the bottom of the glass
  ctx.fillStyle = 'rgba(40,70,110,0.8)';
  ctx.fillRect(x, y + h - 26, w, 26);
  ctx.fillStyle = 'rgba(200,220,255,0.5)';
  for (let i = 0; i < 5; i++) ctx.fillRect(x + rng() * w, y + h - 24 + rng() * 18, 18 + rng() * 26, 2);
  ctx.restore();
  // frame + crossbars
  ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 7;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  if (lit) glow(ctx, x + w / 2, y + h / 2, 90, 'rgba(255,190,90,A)', 0.12);
}

function paintFloor(ctx, rng, y, h, c1, c2) {
  vgrad(ctx, 0, y, SCENE_W, h, [[0, c1], [1, c2]]);
  speckle(ctx, rng, 0, y, SCENE_W, h, 300, ['#000000', '#ffffff', '#8a6d3f'], 0.03, 0.1, 1, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(0, y, SCENE_W, 3);
}

// ---- cottage ---------------------------------------------------------------

function paintCottage(ctx, state) {
  const rng = mulberry32(101);
  vgrad(ctx, 0, 0, SCENE_W, SCENE_H, [[0, '#241a10'], [1, '#120d07']]);
  paintWoodWall(ctx, rng, 0, 0, SCENE_W, 400, '#4a3220', '#2c1e12');
  // rug
  ctx.fillStyle = '#5e2f28';
  ctx.beginPath(); ctx.ellipse(640, 452, 330, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 452, 300, 21, 0, 0, Math.PI * 2); ctx.stroke();
  speckle(ctx, rng, 320, 428, 640, 48, 120, ['#8a4a3a', '#3a1c16'], 0.1, 0.25, 1, 3);

  paintRainWindow(ctx, rng, 90, 120, 150, 180, false);

  // table with teapot + rag
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(440, 360, 220, 14);
  ctx.fillRect(460, 374, 14, 54); ctx.fillRect(626, 374, 14, 54);
  speckle(ctx, rng, 440, 360, 220, 68, 80, ['#5a3a1e', '#241408'], 0.08, 0.2, 1, 3);
  // teapot (copper, warm) — only while Mira has not taken it yet
  if (!state || !state.teapotTaken) {
    glow(ctx, 505, 340, 46, 'rgba(255,170,80,A)', 0.35);
    ctx.fillStyle = '#b06a2e';
    ctx.beginPath(); ctx.ellipse(505, 348, 30, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d98e3e';
    ctx.beginPath(); ctx.ellipse(505, 338, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a4a1e'; ctx.fillRect(500, 322, 10, 8);
    ctx.strokeStyle = '#8a4a1e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(540, 344, 12, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    // steam
    ctx.strokeStyle = 'rgba(230,230,230,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(505, 318); ctx.quadraticCurveTo(498, 300, 506, 286); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(515, 318); ctx.quadraticCurveTo(522, 302, 514, 288); ctx.stroke();
  }
  // rag — only while Mira has not taken it yet
  if (!state || !state.ragTaken) {
    ctx.fillStyle = '#cfc4a8';
    ctx.beginPath(); ctx.moveTo(566, 352); ctx.lineTo(606, 348); ctx.lineTo(614, 366); ctx.lineTo(572, 370); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 1;
    ctx.stroke();
  }

  // drawer cabinet
  ctx.fillStyle = '#4a2c16'; ctx.fillRect(700, 300, 100, 128);
  ctx.strokeStyle = '#2c1a0c'; ctx.lineWidth = 3; ctx.strokeRect(700, 300, 100, 128);
  ctx.fillStyle = '#5e3a1e'; ctx.fillRect(710, 312, 80, 44); ctx.fillRect(710, 368, 80, 44);
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath(); ctx.arc(750, 334, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(750, 390, 5, 0, Math.PI * 2); ctx.fill();

  // fireplace with living fire
  glow(ctx, 1115, 330, 130, 'rgba(255,140,40,A)', 0.55);
  ctx.fillStyle = '#5a3a28'; ctx.fillRect(1040, 220, 160, 208);
  ctx.fillStyle = '#2c1a10'; ctx.fillRect(1075, 300, 90, 128);
  ctx.fillStyle = '#ff9a2e';
  ctx.beginPath(); ctx.moveTo(1092, 420); ctx.quadraticCurveTo(1085, 380, 1105, 355);
  ctx.quadraticCurveTo(1115, 385, 1120, 355); ctx.quadraticCurveTo(1140, 385, 1148, 420); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.moveTo(1102, 420); ctx.quadraticCurveTo(1100, 395, 1112, 378);
  ctx.quadraticCurveTo(1122, 395, 1138, 420); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e4526'; ctx.fillRect(1060, 420, 120, 10);
  speckle(ctx, rng, 1040, 220, 160, 208, 90, ['#3a2412', '#7a4a2c'], 0.1, 0.25, 1, 4);

  // door to the garden
  ctx.fillStyle = '#3a2412'; ctx.fillRect(1186, 210, 86, 218);
  ctx.fillStyle = '#54371c'; ctx.fillRect(1194, 218, 70, 210);
  ctx.strokeStyle = '#241408'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) ctx.strokeRect(1200, 226 + i * 52, 58, 44);
  ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(1206, 330, 5, 0, Math.PI * 2); ctx.fill();

  // hanging lamp
  ctx.strokeStyle = '#1c1208'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 60); ctx.stroke();
  glow(ctx, 640, 92, 90, 'rgba(255,200,110,A)', 0.5);
  ctx.fillStyle = '#2c1a0c';
  ctx.beginPath(); ctx.moveTo(622, 66); ctx.lineTo(658, 66); ctx.lineTo(650, 96); ctx.lineTo(630, 96); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.ellipse(640, 100, 12, 16, 0, 0, Math.PI * 2); ctx.fill();

  paintFloor(ctx, rng, 400, 94, '#3a2817', '#1c130a');
  vignette(ctx, SCENE_W, SCENE_H, 0.42);
}

// ---- garden ----------------------------------------------------------------

function paintGarden(ctx, state) {
  const rng = mulberry32(202);
  vgrad(ctx, 0, 0, SCENE_W, 330, [[0, '#070d1c'], [0.55, '#14263e'], [1, '#1e3a52']]);
  // moon + clouds
  glow(ctx, 980, 70, 110, 'rgba(210,225,255,A)', 0.5);
  ctx.fillStyle = '#e6edff';
  ctx.beginPath(); ctx.arc(980, 70, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(20,35,60,0.75)';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.ellipse(150 + i * 170 + rng() * 60, 60 + rng() * 70, 90 + rng() * 60, 16 + rng() * 10, 0, 0, Math.PI * 2); ctx.fill();
  }
  // stars
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = 0.3 + rng() * 0.6;
    ctx.fillStyle = '#dfe8ff';
    ctx.fillRect(rng() * SCENE_W, rng() * 200, 2, 2);
  }
  ctx.globalAlpha = 1;
  // sea horizon
  vgrad(ctx, 0, 250, SCENE_W, 80, [[0, '#16324e'], [1, '#0a1a2c']]);
  ctx.fillStyle = 'rgba(190,215,245,0.35)';
  for (let i = 0; i < 14; i++) ctx.fillRect(rng() * SCENE_W, 262 + rng() * 56, 30 + rng() * 60, 2);
  // rain
  ctx.strokeStyle = 'rgba(170,195,230,0.28)'; ctx.lineWidth = 1;
  for (let i = 0; i < 130; i++) {
    const rx = rng() * SCENE_W, ry = rng() * 330;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 16); ctx.stroke();
  }
  // lighthouse tower (right)
  vgrad(ctx, 1080, 60, 150, 300, [[0, '#8a7a68'], [1, '#4a4038']]);
  ctx.fillStyle = '#6e5e4e'; ctx.fillRect(1080, 60, 150, 300);
  ctx.fillStyle = '#3a322a'; ctx.fillRect(1080, 120, 150, 22); ctx.fillRect(1080, 210, 150, 22);
  ctx.fillStyle = '#2c2620'; ctx.fillRect(1100, 30, 110, 34);
  glow(ctx, 1155, 46, 40, 'rgba(255,220,140,A)', 0.25);
  ctx.fillStyle = '#1c1610'; ctx.fillRect(1115, 300, 80, 60);
  speckle(ctx, rng, 1080, 60, 150, 300, 120, ['#2c241c', '#a89880'], 0.08, 0.2, 1, 4);
  // cliff ground
  vgrad(ctx, 0, 330, SCENE_W, 164, [[0, '#2c3a26'], [1, '#141c10']]);
  speckle(ctx, rng, 0, 330, SCENE_W, 164, 420, ['#1a2414', '#4a5a3a', '#6e7a52'], 0.08, 0.22, 1, 5);
  // path stones
  ctx.fillStyle = 'rgba(140,130,110,0.5)';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath(); ctx.ellipse(120 + i * 92 + rng() * 20, 400 + rng() * 60, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  // tool shed (left)
  ctx.fillStyle = '#4a2e1a'; ctx.fillRect(90, 230, 170, 130);
  ctx.fillStyle = '#5e3a20';
  ctx.beginPath(); ctx.moveTo(75, 232); ctx.lineTo(175, 180); ctx.lineTo(275, 232); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2c1a0c'; ctx.lineWidth = 3; ctx.strokeRect(90, 230, 170, 130);
  ctx.fillStyle = '#2c1a0c'; ctx.fillRect(150, 270, 50, 90);
  ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(192, 316, 4, 0, Math.PI * 2); ctx.fill();
  glow(ctx, 175, 250, 30, 'rgba(255,190,90,A)', 0.25);
  speckle(ctx, rng, 90, 180, 170, 180, 110, ['#2c1a0c', '#6e4526'], 0.1, 0.25, 1, 4);
  // old well
  ctx.fillStyle = '#5a5a52'; ctx.fillRect(520, 330, 120, 60);
  ctx.fillStyle = '#3a3a34'; ctx.fillRect(520, 330, 120, 12);
  ctx.fillStyle = '#6e4526'; ctx.fillRect(528, 280, 10, 60); ctx.fillRect(622, 280, 10, 60);
  ctx.fillStyle = '#4a2c16';
  ctx.beginPath(); ctx.moveTo(516, 286); ctx.lineTo(580, 252); ctx.lineTo(644, 286); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2c241c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(580, 282); ctx.lineTo(580, 332); ctx.stroke();
  // garden lamp post (dark)
  glow(ctx, 840, 240, 26, 'rgba(150,170,200,A)', 0.2);
  ctx.fillStyle = '#1c1c22'; ctx.fillRect(836, 240, 8, 120);
  ctx.fillStyle = '#2c2c34'; ctx.fillRect(824, 222, 32, 22);
  ctx.fillStyle = '#3a4452'; ctx.fillRect(828, 226, 24, 14);
  // cottage gate (far left)
  ctx.fillStyle = '#3a2412'; ctx.fillRect(14, 270, 56, 90);
  ctx.strokeStyle = '#241408'; ctx.lineWidth = 2; ctx.strokeRect(14, 270, 56, 90);
  vignette(ctx, SCENE_W, SCENE_H, 0.4);
}

// ---- lantern room ------------------------------------------------------------

function paintLantern(ctx, state) {
  const rng = mulberry32(303);
  vgrad(ctx, 0, 0, SCENE_W, SCENE_H, [[0, '#1c1a26'], [1, '#0c0a14']]);
  // curved wall panels
  for (let i = 0; i < 8; i++) {
    const x = i * 165;
    vgrad(ctx, x, 0, 160, 400, [[0, '#2e2a3e'], [1, '#1a1626']]);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 158, 0, 4, 400);
  }
  speckle(ctx, rng, 0, 0, SCENE_W, 400, 260, ['#3a3048', '#141020'], 0.06, 0.16, 1, 4);
  // big storm windows
  paintRainWindow(ctx, rng, 880, 80, 180, 200, state && state.lampLit);
  paintRainWindow(ctx, rng, 60, 90, 150, 180, state && state.lampLit);
  // logbook table (left)
  ctx.fillStyle = '#3a2412'; ctx.fillRect(210, 360, 120, 12);
  ctx.fillStyle = '#2c1a0c'; ctx.fillRect(224, 372, 12, 56); ctx.fillRect(304, 372, 12, 56);
  ctx.fillStyle = '#d8cba0';
  ctx.beginPath(); ctx.moveTo(232, 352); ctx.lineTo(300, 348); ctx.lineTo(306, 362); ctx.lineTo(238, 366); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(244, 353 + i * 3); ctx.lineTo(292, 351 + i * 3); ctx.stroke(); }
  glow(ctx, 270, 356, 26, 'rgba(255,220,140,A)', 0.2);
  // stairs door (right)
  ctx.fillStyle = '#2c1e12'; ctx.fillRect(1150, 220, 96, 208);
  ctx.fillStyle = '#4a3220'; ctx.fillRect(1158, 228, 80, 200);
  ctx.strokeStyle = '#1c1208'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) ctx.strokeRect(1164, 236 + i * 48, 68, 40);
  ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(1170, 330, 5, 0, Math.PI * 2); ctx.fill();

  // the great lamp — the focal point
  const cx = 640, baseY = 400;
  glow(ctx, cx, 250, 150, 'rgba(255,200,100,A)', state && state.lampLit ? 0.85 : 0.18);
  // pedestal
  ctx.fillStyle = '#3a3230'; ctx.fillRect(cx - 70, baseY - 30, 140, 30);
  ctx.fillStyle = '#241f1e'; ctx.fillRect(cx - 46, baseY - 110, 92, 80);
  ctx.fillStyle = '#4a4442'; ctx.fillRect(cx - 46, baseY - 110, 92, 8);
  // lamp glass housing
  ctx.fillStyle = '#1c1a20';
  ctx.beginPath(); ctx.moveTo(cx - 70, baseY - 110); ctx.lineTo(cx - 56, baseY - 260);
  ctx.lineTo(cx + 56, baseY - 260); ctx.lineTo(cx + 70, baseY - 110); ctx.closePath(); ctx.fill();
  // lens glass: sooty until cleaned, glowing once lit
  if (state && state.lampLit) {
    const g = ctx.createRadialGradient(cx, baseY - 190, 4, cx, baseY - 190, 70);
    g.addColorStop(0, '#fff6c8'); g.addColorStop(0.5, '#ffd76a'); g.addColorStop(1, 'rgba(255,170,40,0.15)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, baseY - 190, 52, 62, 0, 0, Math.PI * 2); ctx.fill();
    // beam across the storm
    ctx.save();
    ctx.globalAlpha = 0.35;
    const beam = ctx.createLinearGradient(cx, baseY - 190, 1280, baseY - 260);
    beam.addColorStop(0, 'rgba(255,230,150,0.9)'); beam.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(cx, baseY - 210); ctx.lineTo(1280, baseY - 330); ctx.lineTo(1280, baseY - 90); ctx.lineTo(cx, baseY - 170); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (state && state.lensClean) {
    ctx.fillStyle = 'rgba(200,220,240,0.5)';
    ctx.beginPath(); ctx.ellipse(cx, baseY - 190, 52, 62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.ellipse(cx - 18, baseY - 210, 12, 20, 0.4, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#17141a';
    ctx.beginPath(); ctx.ellipse(cx, baseY - 190, 52, 62, 0, 0, Math.PI * 2); ctx.fill();
    speckle(ctx, rng, cx - 50, baseY - 250, 100, 120, 90, ['#000000', '#2c2820'], 0.3, 0.6, 1, 4);
  }
  // brass frame ribs
  ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 70, baseY - 110); ctx.lineTo(cx - 56, baseY - 260); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 70, baseY - 110); ctx.lineTo(cx + 56, baseY - 260); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, baseY - 110); ctx.lineTo(cx, baseY - 260); ctx.stroke();
  // cap + finial
  ctx.fillStyle = '#6e5620';
  ctx.beginPath(); ctx.moveTo(cx - 62, baseY - 260); ctx.lineTo(cx + 62, baseY - 260); ctx.lineTo(cx + 40, baseY - 286); ctx.lineTo(cx - 40, baseY - 286); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(cx, baseY - 292, 7, 0, Math.PI * 2); ctx.fill();
  // oil sheen under the lamp when oiled
  if (state && state.lampOiled && !state.lampLit) {
    ctx.fillStyle = 'rgba(120,90,20,0.5)';
    ctx.beginPath(); ctx.ellipse(cx, baseY - 96, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  }

  paintFloor(ctx, rng, 400, 94, '#241f2e', '#100c18');
  vignette(ctx, SCENE_W, SCENE_H, 0.45);
}

// ---- entry point -------------------------------------------------------------

var sceneCache = {};

function paintScene(sceneId, state) {
  const key = sceneId + '|'
    + (state.teapotTaken ? 't' : '') + (state.ragTaken ? 'r' : '')
    + (state.lampLit ? 'lit' : state.lensClean ? 'clean' : 'dark');
  if (!sceneCache[key]) {
    const c = makeSceneCanvas();
    const ctx = c.getContext('2d');
    if (sceneId === 'cottage') paintCottage(ctx, state);
    else if (sceneId === 'garden') paintGarden(ctx, state);
    else paintLantern(ctx, state);
    sceneCache[key] = c;
  }
  return sceneCache[key];
}

function clearSceneCache() { sceneCache = {}; }
