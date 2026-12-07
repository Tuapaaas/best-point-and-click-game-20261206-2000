// The Last Light of Gull Rock — canvas art: three painted scenes, Mara, Captain Beak.
// One clear job: draw everything the player sees, in a warm lamp-amber / storm-teal palette.

import { SCENES, allHotspots } from './state.js';

const AMBER = '#f59e0b';
const AMBER_BRIGHT = '#fbbf24';
const TEAL = '#155e75';
const TEAL_DARK = '#0e3a4a';
const SLATE = '#1e293b';
const CREAM = '#fef3c7';
const BROWN = '#451a03';
const LIME = '#a3e635';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function rain(ctx, t, w, h) {
  ctx.strokeStyle = 'rgba(168, 200, 216, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = ((i * 173 + t * 0.35) % (w + 40)) - 20;
    const y = ((i * 97 + t * 0.9) % h);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 8, y + 22);
  }
  ctx.stroke();
}

function seaAndSky(ctx, t, lit) {
  // storm sky with a ragged moon gap
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#0b1c2c');
  sky.addColorStop(0.6, '#123043');
  sky.addColorStop(1, '#1a4258');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 420);
  ctx.fillStyle = 'rgba(254, 243, 199, 0.85)';
  ctx.beginPath();
  ctx.arc(1080, 90, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(11, 28, 44, 0.85)';
  ctx.beginPath();
  ctx.ellipse(1000, 80, 90, 26, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1140, 110, 80, 22, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // sea
  const sea = ctx.createLinearGradient(0, 420, 0, 720);
  sea.addColorStop(0, lit ? '#155e75' : TEAL_DARK);
  sea.addColorStop(1, '#082a3a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 420, 1280, 300);
  ctx.strokeStyle = 'rgba(168, 200, 216, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 460 + i * 34;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 40) {
      const yy = y + Math.sin(x * 0.02 + t * 0.002 + i * 2) * 6;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  rain(ctx, t, 1280, 720);
}

function drawShip(ctx, t, x, scale = 1) {
  // the Meridian, small on the horizon, lanterns lit
  ctx.save();
  ctx.translate(x, 430);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.lineTo(48, 26); ctx.lineTo(-48, 26); ctx.closePath();
  ctx.fill();
  ctx.fillRect(-6, -64, 8, 64);
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(2, -60); ctx.lineTo(52, -8); ctx.lineTo(2, -8); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = AMBER_BRIGHT;
  ctx.beginPath(); ctx.arc(-52, -8, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(52, -8, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawMara(ctx, mara, t) {
  // Mara: keeper in a yellow oilskin coat, red scarf, lantern in hand. Reads by silhouette.
  const x = mara.x, y = mara.y;
  const bob = mara.walking ? Math.sin(t * 0.02) * 3 : Math.sin(t * 0.004) * 1.5;
  const dir = mara.facing;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(dir, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2 - bob, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  // coat
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.moveTo(-22, 0); ctx.lineTo(-16, -58); ctx.lineTo(16, -58); ctx.lineTo(22, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = BROWN; ctx.lineWidth = 3; ctx.stroke();
  // scarf
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-14, -62, 28, 10);
  ctx.beginPath(); ctx.moveTo(10, -54); ctx.lineTo(26, -30); ctx.lineTo(18, -28); ctx.lineTo(8, -50); ctx.closePath(); ctx.fill();
  // head + hair
  ctx.fillStyle = '#f3c99e';
  ctx.beginPath(); ctx.arc(0, -72, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#78350f';
  ctx.beginPath(); ctx.arc(0, -76, 14, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-14, -78, 6, 26);
  // eye
  ctx.fillStyle = '#1c1917';
  ctx.beginPath(); ctx.arc(6, -72, 2, 0, Math.PI * 2); ctx.fill();
  // arm + lantern
  ctx.strokeStyle = '#eab308'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12, -48); ctx.lineTo(30, -30); ctx.stroke();
  ctx.fillStyle = '#78350f';
  ctx.fillRect(24, -30, 14, 18);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.9)';
  ctx.fillRect(27, -27, 8, 12);
  const glow = ctx.createRadialGradient(31, -21, 2, 31, -21, 60);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.5)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(31, -21, 60, 0, Math.PI * 2); ctx.fill();
  // legs
  ctx.strokeStyle = '#292524'; ctx.lineWidth = 8;
  const step = mara.walking ? Math.sin(t * 0.03) * 8 : 0;
  ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-8 + step, 22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(8 - step, 22); ctx.stroke();
  ctx.restore();
}

function drawGull(ctx, x, y, t) {
  const bob = Math.sin(t * 0.006) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(26, -18, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath(); ctx.moveTo(38, -20); ctx.lineTo(52, -15); ctx.lineTo(38, -11); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath(); ctx.arc(30, -20, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, -16); ctx.quadraticCurveTo(-26, -30, -8, -34); ctx.stroke();
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-6, 20); ctx.lineTo(-6, 32); ctx.moveTo(6, 20); ctx.lineTo(6, 32); ctx.stroke();
  ctx.restore();
}

function drawHotspotGlow(ctx, spot, t, hovered) {
  const pulse = 0.55 + Math.sin(t * 0.005 + spot.x) * 0.2;
  ctx.save();
  ctx.globalAlpha = hovered ? 0.95 : pulse;
  ctx.strokeStyle = hovered ? LIME : AMBER_BRIGHT;
  ctx.lineWidth = hovered ? 4 : 3;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, spot.r * 0.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = hovered ? LIME : AMBER_BRIGHT;
  ctx.beginPath();
  ctx.arc(spot.x, spot.y - spot.r * 0.8 - 12, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (hovered) {
    ctx.save();
    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.textAlign = 'center';
    const label = spot.label + '  ·  ' + spot.verb;
    const w = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(20,16,10,0.95)';
    roundRect(ctx, spot.x - w / 2, spot.y - spot.r - 52, w, 26, 6);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.fillText(label, spot.x, spot.y - spot.r - 34);
    ctx.restore();
  }
}

function paintCottage(ctx, state, t) {
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(0, 0, 1280, 720);
  // wall planks
  ctx.fillStyle = '#3a2a1a';
  for (let y = 0; y < 720; y += 64) ctx.fillRect(0, y, 1280, 3);
  // window with storm + ship
  ctx.fillStyle = BROWN;
  roundRect(ctx, 560, 140, 170, 220, 10); ctx.fill();
  ctx.save();
  ctx.beginPath(); roundRect(ctx, 572, 152, 146, 196, 8); ctx.clip();
  seaAndSky(ctx, t, false);
  // the Meridian, seen small through the glass
  ctx.save();
  ctx.translate(645, 300);
  ctx.scale(0.55, 0.55);
  ctx.translate(-645, -430);
  drawShip(ctx, t, 645);
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = BROWN; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(645, 152); ctx.lineTo(645, 348); ctx.moveTo(572, 250); ctx.lineTo(718, 250); ctx.stroke();
  // stove
  ctx.fillStyle = '#334155';
  roundRect(ctx, 90, 420, 130, 180, 12); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(120, 470, 70, 60);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(140, 380, 30, 44);
  // table with oil can
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(250, 500, 200, 18);
  ctx.fillRect(270, 518, 14, 90);
  ctx.fillRect(416, 518, 14, 90);
  if (!state.flags.oilTaken) {
    ctx.fillStyle = '#b45309';
    ctx.beginPath(); ctx.ellipse(330, 478, 34, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(356, 452, 22, 10);
    ctx.fillStyle = AMBER_BRIGHT;
    ctx.fillRect(330, 448, 10, 16);
  }
  // dresser + drawer
  ctx.fillStyle = '#6b4423';
  roundRect(ctx, 760, 400, 160, 200, 8); ctx.fill();
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(776, 420, 128, 60);
  ctx.fillRect(776, 496, 128, 60);
  ctx.fillStyle = AMBER_BRIGHT;
  ctx.beginPath(); ctx.arc(840, 450, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(840, 526, 7, 0, Math.PI * 2); ctx.fill();
  if (state.flags.drawerOpen && !state.flags.flintTaken) {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.moveTo(820, 420); ctx.lineTo(860, 420); ctx.lineTo(850, 446); ctx.lineTo(830, 446); ctx.closePath(); ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 13px Arial';
    ctx.fillText('FLINT', 822, 416);
  }
  // door to cliff
  ctx.fillStyle = BROWN;
  roundRect(ctx, 1120, 300, 120, 300, 10); ctx.fill();
  ctx.fillStyle = '#7c4a21';
  roundRect(ctx, 1132, 312, 96, 276, 8); ctx.fill();
  ctx.fillStyle = AMBER_BRIGHT;
  ctx.beginPath(); ctx.arc(1206, 450, 7, 0, Math.PI * 2); ctx.fill();
  // rug + floor
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath(); ctx.ellipse(640, 640, 260, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = AMBER_BRIGHT; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(640, 640, 230, 26, 0, 0, Math.PI * 2); ctx.stroke();
  // hanging lamp glow
  const glow = ctx.createRadialGradient(640, 90, 10, 640, 90, 320);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, 720);
  rain(ctx, t, 1280, 720);
}

function paintCliff(ctx, state, t) {
  seaAndSky(ctx, t, state.flags.lampLit);
  const shipX = 640 - (1 - state.timeLeft / 300) * 260;
  drawShip(ctx, t, shipX);
  // cliffs
  ctx.fillStyle = '#1c2b33';
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.lineTo(0, 470); ctx.lineTo(180, 440); ctx.lineTo(340, 480);
  ctx.lineTo(520, 450); ctx.lineTo(700, 490); ctx.lineTo(900, 450); ctx.lineTo(1080, 480);
  ctx.lineTo(1280, 450); ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c4250';
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.lineTo(0, 540); ctx.lineTo(240, 520); ctx.lineTo(480, 550);
  ctx.lineTo(760, 520); ctx.lineTo(1020, 550); ctx.lineTo(1280, 520); ctx.lineTo(1280, 720);
  ctx.closePath(); ctx.fill();
  // lighthouse tower rising behind
  ctx.fillStyle = '#e7e5e4';
  ctx.beginPath();
  ctx.moveTo(1150, 470); ctx.lineTo(1170, 180); ctx.lineTo(1230, 180); ctx.lineTo(1250, 470);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(1162, 300, 76, 42);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(1164, 150, 72, 34);
  if (state.flags.lampLit) {
    ctx.fillStyle = AMBER_BRIGHT;
    ctx.fillRect(1172, 156, 56, 22);
    const beam = ctx.createLinearGradient(1164, 167, 300, 167);
    beam.addColorStop(0, 'rgba(251, 191, 36, 0.5)');
    beam.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(1164, 156); ctx.lineTo(300, 120); ctx.lineTo(300, 210); ctx.lineTo(1164, 178); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(1172, 156, 56, 22);
  }
  // gull on a post
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(548, 330, 24, 190);
  drawGull(ctx, 560, 316, t);
  // key hook on a signpost
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(872, 300, 16, 220);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(820, 290, 120, 34);
  ctx.fillStyle = CREAM; ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center';
  ctx.fillText('LAMP ROOM', 880, 312);
  if (!state.flags.keyTaken) {
    ctx.strokeStyle = AMBER_BRIGHT; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(880, 352, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(880, 364); ctx.lineTo(880, 384); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(872, 378); ctx.lineTo(888, 378); ctx.stroke();
  }
  // path stones
  ctx.fillStyle = '#475569';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.ellipse(140 + i * 130, 620 + (i % 2) * 18, 46, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function paintLampRoom(ctx, state, t) {
  const lit = state.flags.lampLit;
  ctx.fillStyle = lit ? '#3d2c12' : '#141c26';
  ctx.fillRect(0, 0, 1280, 720);
  // round windows with storm
  for (const wx of [180, 1100]) {
    ctx.fillStyle = BROWN;
    ctx.beginPath(); ctx.arc(wx, 180, 84, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(wx, 180, 70, 0, Math.PI * 2); ctx.clip();
    seaAndSky(ctx, t, lit);
    ctx.restore();
    ctx.strokeStyle = BROWN; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(wx, 180, 70, 0, Math.PI * 2); ctx.stroke();
  }
  // the great lamp: brass pedestal + glass
  ctx.fillStyle = '#78350f';
  ctx.fillRect(600, 470, 80, 140);
  ctx.fillStyle = '#b45309';
  ctx.beginPath(); ctx.ellipse(640, 610, 90, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(203, 213, 225, 0.25)';
  ctx.beginPath(); ctx.arc(640, 330, 92, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(640, 330, 92, 0, Math.PI * 2); ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(640, 330, 10, 640, 330, 420);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.75)');
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = AMBER_BRIGHT;
    ctx.beginPath(); ctx.arc(640, 330, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7cc';
    ctx.beginPath(); ctx.arc(640, 330, 34, 0, Math.PI * 2); ctx.fill();
    // beam sweeping out the windows
    ctx.save();
    ctx.globalAlpha = 0.5;
    const ang = Math.sin(t * 0.0006) * 0.5;
    ctx.translate(640, 330);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 700, 0);
    beam.addColorStop(0, 'rgba(251, 191, 36, 0.6)');
    beam.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(700, -90); ctx.lineTo(700, 90); ctx.lineTo(0, 26); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(640, 330, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center';
    ctx.fillText('DARK', 640, 334);
  }
  // reservoir tank
  ctx.fillStyle = '#475569';
  roundRect(ctx, 360, 470, 140, 110, 10); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(392, 440, 76, 34);
  if (state.flags.reservoirFilled) {
    ctx.fillStyle = AMBER;
    ctx.fillRect(372, 500, 116, 66);
    ctx.fillStyle = CREAM; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center';
    ctx.fillText('FULL', 430, 536);
  } else {
    ctx.fillStyle = CREAM; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center';
    ctx.fillText('EMPTY', 430, 536);
  }
  // iron hatch
  ctx.fillStyle = '#334155';
  roundRect(ctx, 800, 460, 140, 120, 8); ctx.fill();
  ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4;
  ctx.strokeRect(812, 472, 116, 96);
  if (state.flags.hatchOpen) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(812, 472, 116, 96);
    ctx.fillStyle = AMBER_BRIGHT;
    ctx.beginPath(); ctx.moveTo(870, 480); ctx.lineTo(886, 520); ctx.lineTo(854, 520); ctx.closePath(); ctx.fill();
    ctx.fillStyle = CREAM; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center';
    ctx.fillText('WICK READY', 870, 560);
  } else {
    ctx.fillStyle = AMBER_BRIGHT;
    ctx.beginPath(); ctx.arc(870, 520, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(870, 520, 4, 0, Math.PI * 2); ctx.fill();
  }
  // logbook on a lectern
  ctx.fillStyle = '#5b3a1e';
  ctx.beginPath(); ctx.moveTo(1020, 560); ctx.lineTo(1100, 560); ctx.lineTo(1090, 640); ctx.lineTo(1030, 640); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.save();
  ctx.translate(1060, 545); ctx.rotate(-0.12);
  ctx.fillRect(-34, -22, 68, 44);
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2;
  for (let i = -12; i <= 12; i += 8) { ctx.beginPath(); ctx.moveTo(-26, i); ctx.lineTo(26, i); ctx.stroke(); }
  ctx.restore();
  // stairs down
  ctx.fillStyle = '#2c4250';
  for (let i = 0; i < 5; i++) ctx.fillRect(60 + i * 26, 560 - i * 16, 26, 16);
  // floor
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, 640, 1280, 80);
}

export function drawScene(ctx, state, t, hoveredSpot) {
  ctx.clearRect(0, 0, 1280, 720);
  if (state.scene === 'cottage') paintCottage(ctx, state, t);
  else if (state.scene === 'cliff') paintCliff(ctx, state, t);
  else paintLampRoom(ctx, state, t);
  // hotspots glow above the paint
  for (const spot of allHotspots(state)) {
    drawHotspotGlow(ctx, spot, t, hoveredSpot === spot);
  }
  drawMara(ctx, state.mara, t);
  // scene caption
  ctx.save();
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(20,16,10,0.7)';
  const label = SCENES[state.scene].name.toUpperCase();
  const w = ctx.measureText(label).width + 20;
  roundRect(ctx, 16, 668, w, 26, 6);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.fillText(label, 26, 686);
  ctx.restore();
}
