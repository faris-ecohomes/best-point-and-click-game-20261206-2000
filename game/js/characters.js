// characters.js — draws Mira (the player) and Bram (the NPC) on canvas.
// Both read by silhouette: Mira's red scarf and dark braid, Bram's hunched
// shoulders, white beard and the small lantern at his side.

function drawMira(ctx, x, y, facing, walkPhase, moving) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.14, 1.14);
  if (facing < 0) ctx.scale(-1, 1);
  const bob = moving ? Math.sin(walkPhase) * 2 : 0;
  const swing = moving ? Math.sin(walkPhase) * 5 : 0;
  // soft ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
  // legs
  ctx.strokeStyle = '#2c2418'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-4 + swing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -34); ctx.lineTo(4 - swing, -2); ctx.stroke();
  // coat (deep teal, flared)
  ctx.fillStyle = '#1e5a58';
  ctx.beginPath();
  ctx.moveTo(-12, -72 + bob); ctx.quadraticCurveTo(-16, -40, -13, -32);
  ctx.lineTo(13, -32); ctx.quadraticCurveTo(16, -40, 12, -72 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#174642';
  ctx.fillRect(-12, -40, 24, 4);
  // arm reaching / swinging
  ctx.strokeStyle = '#1e5a58'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(10, -66 + bob); ctx.lineTo(16 - swing * 0.5, -44); ctx.stroke();
  // head
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(2, -82 + bob, 11, 0, Math.PI * 2); ctx.fill();
  // hair + braid (dark, down the back)
  ctx.fillStyle = '#2a1a10';
  ctx.beginPath(); ctx.arc(0, -84 + bob, 11.5, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(-11, -84 + bob, 5, 22);
  ctx.beginPath(); ctx.ellipse(-8, -58 + bob, 3.5, 8, 0.2, 0, Math.PI * 2); ctx.fill();
  // red scarf — the silhouette marker
  ctx.fillStyle = '#b03a2a';
  ctx.fillRect(-12, -74 + bob, 26, 6);
  ctx.beginPath(); ctx.moveTo(10, -70 + bob); ctx.lineTo(20, -56 + bob); ctx.lineTo(14, -54 + bob); ctx.lineTo(8, -68 + bob); ctx.closePath(); ctx.fill();
  // face hint
  ctx.fillStyle = '#1c1208';
  ctx.beginPath(); ctx.arc(8, -83 + bob, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBram(ctx, x, y, helped) {
  ctx.save();
  ctx.translate(x, y);
  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  // hunched old keeper, seated on a stool
  // stool
  ctx.fillStyle = '#4a2c16'; ctx.fillRect(-16, -26, 32, 8); ctx.fillRect(-12, -18, 6, 20); ctx.fillRect(6, -18, 6, 20);
  // legs, tucked
  ctx.strokeStyle = '#3a3226'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -26); ctx.lineTo(-12, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -26); ctx.lineTo(14, -4); ctx.stroke();
  // big hunched coat (grey-brown)
  ctx.fillStyle = '#5a4a38';
  ctx.beginPath();
  ctx.moveTo(-20, -78); ctx.quadraticCurveTo(-26, -46, -22, -26);
  ctx.lineTo(22, -26); ctx.quadraticCurveTo(26, -46, 18, -74);
  ctx.quadraticCurveTo(8, -84, 0, -84); ctx.quadraticCurveTo(-12, -84, -20, -78);
  ctx.closePath(); ctx.fill();
  // head, balding with white fringe
  ctx.fillStyle = '#d8a878';
  ctx.beginPath(); ctx.arc(0, -92, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath(); ctx.arc(-2, -96, 11, Math.PI * 0.7, Math.PI * 1.35); ctx.fill();
  // long white beard — the second silhouette marker
  ctx.fillStyle = '#f0ece2';
  ctx.beginPath(); ctx.moveTo(-10, -86); ctx.quadraticCurveTo(-12, -66, -4, -58);
  ctx.quadraticCurveTo(4, -66, 10, -86); ctx.quadraticCurveTo(0, -80, -10, -86); ctx.closePath(); ctx.fill();
  // eyes
  ctx.fillStyle = '#1c1208';
  ctx.beginPath(); ctx.arc(-4, -93, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -93, 1.5, 0, Math.PI * 2); ctx.fill();
  // walking stick
  ctx.strokeStyle = '#6e4526'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(26, -70); ctx.lineTo(30, 0); ctx.stroke();
  // small lantern at his side, warm if he has been helped
  glow(ctx, -34, -12, 26, 'rgba(255,190,90,A)', helped ? 0.7 : 0.3);
  ctx.fillStyle = '#2c1a0c'; ctx.fillRect(-40, -22, 12, 20);
  ctx.fillStyle = helped ? '#ffe9a8' : '#8a7a5a'; ctx.fillRect(-38, -19, 8, 14);
  ctx.restore();
}
