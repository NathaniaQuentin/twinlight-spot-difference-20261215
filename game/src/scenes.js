// Twinlight scenes: every picture is drawn procedurally on canvas.
// Each scene paints one base picture, then a list of differences. A difference
// knows how to paint itself on the left picture (a) and on the right picture
// (b); the game hit-tests clicks against the difference centres.
// Panel-local coordinates: 560 x 340.

function sky(g, top, bottom) {
  const grad = g.createLinearGradient(0, 0, 0, 340);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  g.fillStyle = grad;
  g.fillRect(0, 0, 560, 340);
}

function circle(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function ellipse(g, x, y, rx, ry, color) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
}

function rect(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

function tri(g, x1, y1, x2, y2, x3, y3, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.lineTo(x3, y3);
  g.closePath();
  g.fill();
}

function cloud(g, x, y, s, color) {
  ellipse(g, x, y, 34 * s, 13 * s, color);
  ellipse(g, x - 22 * s, y + 4 * s, 22 * s, 10 * s, color);
  ellipse(g, x + 24 * s, y + 4 * s, 24 * s, 11 * s, color);
}

function bird(g, x, y, s, color) {
  g.strokeStyle = color;
  g.lineWidth = 2.4 * s;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 10 * s, y);
  g.quadraticCurveTo(x - 4 * s, y - 6 * s, x, y);
  g.quadraticCurveTo(x + 4 * s, y - 6 * s, x + 10 * s, y);
  g.stroke();
}

function star(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath();
  g.fill();
}

function flower(g, x, y, petal, centre) {
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    circle(g, x + Math.cos(ang) * 6, y + Math.sin(ang) * 6, 5, petal);
  }
  circle(g, x, y, 4, centre);
}

function lantern(g, x, y, color, glow) {
  if (glow) {
    const grad = g.createRadialGradient(x, y, 2, x, y, 34);
    grad.addColorStop(0, 'rgba(255,214,120,0.55)');
    grad.addColorStop(1, 'rgba(255,214,120,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, 34, 0, Math.PI * 2);
    g.fill();
  }
  ellipse(g, x, y, 13, 16, color);
  rect(g, x - 6, y - 19, 12, 4, '#5b3a29');
  rect(g, x - 6, y + 15, 12, 4, '#5b3a29');
  g.strokeStyle = 'rgba(90,40,20,0.5)';
  g.lineWidth = 1.4;
  for (const dx of [-7, 0, 7]) {
    g.beginPath();
    g.moveTo(x + dx, y - 14);
    g.quadraticCurveTo(x + dx * 1.5, y, x + dx, y + 14);
    g.stroke();
  }
}

// ---------------------------------------------------------------- harbor ---
function harborBase(g) {
  sky(g, '#ffd9a0', '#ff9e7d');
  circle(g, 452, 74, 34, '#fff3c4');
  circle(g, 452, 74, 46, 'rgba(255,240,190,0.35)');
  cloud(g, 110, 52, 1, 'rgba(255,246,230,0.9)');
  cloud(g, 300, 36, 0.7, 'rgba(255,240,220,0.8)');
  bird(g, 180, 84, 1, '#7a4a3a');
  bird(g, 226, 66, 0.8, '#7a4a3a');
  // sea
  const sea = g.createLinearGradient(0, 208, 0, 340);
  sea.addColorStop(0, '#3d8fa8');
  sea.addColorStop(1, '#1f5f7a');
  g.fillStyle = sea;
  g.fillRect(0, 208, 560, 132);
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 224 + i * 13;
    g.beginPath();
    for (let x = 0; x <= 560; x += 28) {
      const yy = y + Math.sin((x + i * 40) / 26) * 2.4;
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
  }
  // sun path on water
  g.fillStyle = 'rgba(255,220,150,0.35)';
  g.beginPath();
  g.moveTo(428, 208); g.lineTo(478, 208); g.lineTo(500, 340); g.lineTo(406, 340);
  g.closePath(); g.fill();
  // lighthouse rock
  ellipse(g, 84, 236, 78, 26, '#6b5a6e');
  ellipse(g, 84, 226, 62, 20, '#7d6a80');
  // lighthouse
  tri(g, 62, 224, 106, 224, 98, 96, '#f4ede1');
  g.save();
  g.beginPath();
  g.moveTo(62, 224); g.lineTo(106, 224); g.lineTo(98, 96); g.lineTo(70, 96);
  g.closePath(); g.clip();
  rect(g, 58, 196, 52, 18, '#d94f4f');
  rect(g, 58, 158, 52, 18, '#d94f4f');
  rect(g, 58, 120, 52, 18, '#d94f4f');
  g.restore();
  rect(g, 68, 78, 32, 20, '#3a3350');
  rect(g, 74, 82, 20, 12, '#ffe9a3');
  tri(g, 62, 78, 106, 78, 84, 58, '#d94f4f');
  // dock
  rect(g, 330, 292, 230, 10, '#8a5a3b');
  for (const x of [346, 410, 474, 536]) rect(g, x, 292, 10, 34, '#6e452b');
  // crates and barrels on dock
  rect(g, 478, 262, 30, 30, '#b07a45');
  rect(g, 478, 262, 30, 6, '#8a5a3b');
  rect(g, 512, 270, 24, 22, '#c08a52');
  ellipse(g, 452, 278, 12, 15, '#7a4a8c');
  // boat hull (sail is a difference)
  g.fillStyle = '#a8433c';
  g.beginPath();
  g.moveTo(196, 268); g.lineTo(316, 268); g.lineTo(292, 296); g.lineTo(220, 296);
  g.closePath(); g.fill();
  rect(g, 196, 262, 120, 8, '#7c2f2a');
  rect(g, 252, 176, 5, 88, '#5b3a29');
  // houses on the hill
  ellipse(g, 470, 214, 130, 34, '#8c6a7d');
  const house = (x, y, wall, roof) => {
    rect(g, x, y, 44, 34, wall);
    tri(g, x - 5, y, x + 49, y, x + 22, y - 20, roof);
    rect(g, x + 16, y + 14, 12, 20, '#5b3a29');
    rect(g, x + 5, y + 8, 9, 9, '#ffe9a3');
    rect(g, x + 30, y + 8, 9, 9, '#ffe9a3');
  };
  house(372, 168, '#f2d5b8', '#b0524a');
  house(430, 156, '#d9e4ec', '#4a6a8c');
  house(492, 172, '#f6e3c8', '#7a8c4a');
}

const harborDiffs = [
  { x: 452, y: 74, r: 40, label: 'sun size',
    a: () => {},
    b: (g) => { const grad = g.createLinearGradient(0, 0, 0, 340);
      grad.addColorStop(0, '#ffd9a0'); grad.addColorStop(1, '#ff9e7d');
      g.fillStyle = grad; g.beginPath(); g.arc(452, 74, 48, 0, Math.PI * 2); g.fill();
      circle(g, 452, 74, 32, 'rgba(255,240,190,0.35)');
      circle(g, 452, 74, 23, '#fff3c4'); } },
  { x: 228, y: 214, r: 34, label: 'sail colour',
    a: (g) => { tri(g, 258, 180, 258, 260, 306, 260, '#fdf6e3'); tri(g, 250, 188, 250, 260, 214, 260, '#f3d9a4'); },
    b: (g) => { tri(g, 258, 180, 258, 260, 306, 260, '#7fc4c9'); tri(g, 250, 188, 250, 260, 214, 260, '#4a90a4'); } },
  { x: 84, y: 88, r: 26, label: 'lighthouse lamp',
    a: () => {},
    b: (g) => { rect(g, 74, 82, 20, 12, '#3a3350'); } },
  { x: 180, y: 84, r: 24, label: 'extra bird',
    a: () => {},
    b: (g) => { bird(g, 140, 108, 0.9, '#7a4a3a'); } },
  { x: 452, y: 278, r: 24, label: 'barrel colour',
    a: () => {},
    b: (g) => { ellipse(g, 452, 278, 12, 15, '#3f8c5a'); } },
  { x: 452, y: 136, r: 26, label: 'chimney smoke',
    a: (g) => { rect(g, 462, 128, 9, 16, '#8a7a72'); cloud(g, 478, 118, 0.45, 'rgba(255,255,255,0.85)'); },
    b: (g) => { rect(g, 462, 128, 9, 16, '#8a7a72'); } },
  { x: 256, y: 282, r: 26, label: 'boat name stripe',
    a: (g) => { rect(g, 232, 276, 48, 7, '#ffe9a3'); },
    b: () => {} },
];

// ---------------------------------------------------------------- garden ---
function gardenBase(g) {
  sky(g, '#bfe8ff', '#e8f9e0');
  circle(g, 70, 56, 28, '#fff2a8');
  cloud(g, 220, 44, 0.9, 'rgba(255,255,255,0.95)');
  cloud(g, 440, 60, 1.1, 'rgba(255,255,255,0.9)');
  // rolling hills
  ellipse(g, 110, 356, 260, 120, '#7ec96a');
  ellipse(g, 470, 366, 280, 130, '#63b657');
  ellipse(g, 280, 392, 340, 110, '#8fd47c');
  // path
  g.fillStyle = '#ecd9ae';
  g.beginPath();
  g.moveTo(258, 340); g.lineTo(316, 340); g.lineTo(296, 238); g.lineTo(278, 238);
  g.closePath(); g.fill();
  // cottage
  rect(g, 356, 150, 150, 104, '#fdf3e0');
  tri(g, 342, 152, 520, 152, 431, 92, '#c95d4a');
  rect(g, 416, 196, 34, 58, '#7a4a2e');
  circle(g, 442, 226, 3.4, '#ffd76a');
  rect(g, 372, 176, 30, 30, '#a8d8ea');
  rect(g, 372, 176, 30, 4, '#7a4a2e'); rect(g, 385, 176, 4, 30, '#7a4a2e');
  rect(g, 462, 176, 30, 30, '#a8d8ea');
  rect(g, 462, 176, 30, 4, '#7a4a2e'); rect(g, 475, 176, 4, 30, '#7a4a2e');
  // big tree
  rect(g, 118, 190, 16, 84, '#7a4a2e');
  circle(g, 126, 150, 56, '#4a9c4f');
  circle(g, 84, 178, 38, '#57ad5c');
  circle(g, 170, 178, 40, '#57ad5c');
  circle(g, 126, 116, 38, '#63bd68');
  for (const [x, y] of [[100, 140], [150, 128], [126, 168], [88, 186], [168, 186], [140, 196]])
    circle(g, x, y, 6, '#e05252');
  // fence
  g.fillStyle = '#f4ede1';
  for (let x = 8; x < 250; x += 26) {
    rect(g, x, 262, 9, 34, '#f4ede1');
    tri(g, x, 262, x + 9, 262, x + 4.5, 254, '#f4ede1');
  }
  rect(g, 4, 272, 252, 6, '#e6dcc8');
  // flower beds
  for (let i = 0; i < 26; i++) {
    const x = 24 + ((i * 67) % 500);
    const y = 300 + ((i * 29) % 34);
    if (x > 250 && x < 330) continue;
    flower(g, x, y, ['#ff8fab', '#ffd166', '#c39bd3', '#ff9770'][i % 4], '#fff3c4');
  }
  // tea table
  ellipse(g, 206, 292, 52, 12, '#ffffff');
  rect(g, 200, 292, 12, 30, '#cbb9a0');
  ellipse(g, 206, 324, 30, 6, '#b7a58c');
}

const gardenDiffs = [
  { x: 431, y: 118, r: 30, label: 'roof window',
    a: (g) => { circle(g, 431, 122, 13, '#a8d8ea'); g.strokeStyle = '#7a4a2e'; g.lineWidth = 3;
      g.beginPath(); g.arc(431, 122, 13, 0, Math.PI * 2); g.stroke();
      rect(g, 429.5, 109, 3, 26, '#7a4a2e'); },
    b: () => {} },
  { x: 126, y: 150, r: 40, label: 'tree apples',
    a: () => {},
    b: (g) => { for (const [x, y] of [[100, 140], [150, 128], [126, 168], [88, 186], [168, 186], [140, 196]])
      circle(g, x, y, 7, '#57ad5c'); } },
  { x: 206, y: 278, r: 30, label: 'teapot',
    a: (g) => { ellipse(g, 206, 278, 17, 12, '#e05252'); circle(g, 206, 265, 5, '#b03a3a');
      tri(g, 220, 272, 234, 264, 222, 282, '#e05252');
      g.strokeStyle = '#b03a3a'; g.lineWidth = 4;
      g.beginPath(); g.arc(188, 278, 8, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); },
    b: (g) => { ellipse(g, 206, 278, 17, 12, '#4a90c9'); circle(g, 206, 265, 5, '#2f6390');
      tri(g, 220, 272, 234, 264, 222, 282, '#4a90c9');
      g.strokeStyle = '#2f6390'; g.lineWidth = 4;
      g.beginPath(); g.arc(188, 278, 8, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); } },
  { x: 70, y: 56, r: 34, label: 'sun rays',
    a: (g) => { g.strokeStyle = '#ffd76a'; g.lineWidth = 4; g.lineCap = 'round';
      for (let i = 0; i < 8; i++) { const ang = (i / 8) * Math.PI * 2;
        g.beginPath();
        g.moveTo(70 + Math.cos(ang) * 36, 56 + Math.sin(ang) * 36);
        g.lineTo(70 + Math.cos(ang) * 48, 56 + Math.sin(ang) * 48);
        g.stroke(); } },
    b: () => {} },
  { x: 477, y: 191, r: 24, label: 'window curtains',
    a: () => {},
    b: (g) => { rect(g, 462, 176, 12, 30, '#ff8fab'); rect(g, 480, 176, 12, 30, '#ff8fab'); } },
  { x: 320, y: 110, r: 26, label: 'butterfly',
    a: (g) => { ellipse(g, 310, 104, 11, 7, '#c39bd3'); ellipse(g, 330, 104, 11, 7, '#c39bd3');
      ellipse(g, 312, 116, 8, 6, '#a87fc0'); ellipse(g, 328, 116, 8, 6, '#a87fc0');
      ellipse(g, 320, 110, 3.4, 10, '#4a3358'); },
    b: () => {} },
  { x: 120, y: 279, r: 26, label: 'fence cat',
    a: () => {},
    b: (g) => { ellipse(g, 120, 252, 16, 10, '#3a3350'); circle(g, 136, 244, 9, '#3a3350');
      tri(g, 130, 238, 134, 228, 138, 238, '#3a3350');
      tri(g, 138, 238, 143, 229, 146, 239, '#3a3350');
      g.strokeStyle = '#3a3350'; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(105, 250); g.quadraticCurveTo(92, 238, 96, 226); g.stroke();
      circle(g, 139, 243, 1.8, '#ffd76a'); } },
];

// ---------------------------------------------------------------- market ---
function marketBase(g) {
  sky(g, '#1d2340', '#3a2c58');
  circle(g, 496, 52, 24, '#f6ecd2');
  circle(g, 486, 46, 20, '#232a4a');
  for (let i = 0; i < 40; i++) {
    const x = (i * 137) % 560;
    const y = (i * 53) % 120;
    circle(g, x, y, i % 5 === 0 ? 2 : 1.2, 'rgba(255,246,220,0.8)');
  }
  // rooftops silhouette
  g.fillStyle = '#171c33';
  g.beginPath();
  g.moveTo(0, 170);
  for (const [x, y] of [[60, 128], [120, 160], [190, 118], [260, 152], [340, 122], [420, 156], [490, 126], [560, 158]])
    g.lineTo(x, y);
  g.lineTo(560, 340); g.lineTo(0, 340);
  g.closePath(); g.fill();
  for (let i = 0; i < 14; i++) {
    const x = 18 + ((i * 83) % 520);
    const y = 150 + ((i * 37) % 40);
    rect(g, x, y, 10, 13, i % 3 === 0 ? '#8c7a5a' : '#ffd98c');
  }
  // ground
  rect(g, 0, 296, 560, 44, '#241b38');
  ellipse(g, 280, 342, 320, 30, '#2e2247');
  // stalls
  const stall = (x, awning, trim) => {
    rect(g, x, 216, 8, 84, '#5b3a29');
    rect(g, x + 128, 216, 8, 84, '#5b3a29');
    rect(g, x - 8, 262, 152, 12, '#7a4a2e');
    rect(g, x - 8, 274, 152, 26, '#63401f');
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 === 0 ? awning : trim;
      g.beginPath();
      g.moveTo(x - 14 + i * 27, 216);
      g.lineTo(x + 13 + i * 27, 216);
      g.lineTo(x + 68, 176);
      g.closePath(); g.fill();
    }
    rect(g, x - 14, 212, 164, 8, awning);
  };
  stall(36, '#c94f6d', '#f6e3c8');
  stall(300, '#3f8c8c', '#f6e3c8');
  // goods: jars and fruit piles
  const jar = (x, y, color) => { rect(g, x, y, 16, 22, color); rect(g, x + 2, y - 5, 12, 5, '#8a6a45'); };
  jar(52, 238, '#e8a13c'); jar(76, 238, '#c94f6d'); jar(100, 238, '#7ec96a');
  for (const [x, y, c] of [[140, 252, '#e05252'], [156, 252, '#f29c38'], [148, 240, '#e05252'], [164, 240, '#ffd166']])
    circle(g, x, y, 9, c);
  jar(318, 238, '#7a6ac9'); jar(342, 238, '#e8a13c');
  for (const [x, y, c] of [[392, 252, '#a8d86a'], [408, 252, '#7ec96a'], [400, 240, '#cde86a']])
    circle(g, x, y, 9, c);
  // string lights
  g.strokeStyle = 'rgba(20,16,36,0.9)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, 96);
  g.quadraticCurveTo(280, 150, 560, 92);
  g.stroke();
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const x = 560 * t;
    const y = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 150 + t * t * 92;
    circle(g, x, y + 7, 4.4, ['#ffd76a', '#ff8fab', '#8ce8d8'][i % 3]);
  }
  // lanterns on poles
  rect(g, 262, 196, 6, 104, '#3a2c1e');
  rect(g, 508, 206, 6, 94, '#3a2c1e');
}

const marketDiffs = [
  { x: 496, y: 52, r: 32, label: 'moon phase',
    a: () => {},
    b: (g) => { circle(g, 496, 52, 24, '#f6ecd2'); } },
  { x: 265, y: 182, r: 30, label: 'pole lantern',
    a: (g) => lantern(g, 265, 182, '#ff9e57', true),
    b: (g) => lantern(g, 265, 182, '#57c9c0', true) },
  { x: 511, y: 192, r: 30, label: 'second lantern',
    a: (g) => lantern(g, 511, 192, '#ff8fab', true),
    b: () => {} },
  { x: 88, y: 249, r: 26, label: 'jar colour',
    a: () => {},
    b: (g) => { rect(g, 76, 238, 16, 22, '#3f8c8c'); } },
  { x: 280, y: 130, r: 30, label: 'string light bulb',
    a: () => {},
    b: (g) => { circle(g, 280, 130, 9, '#3a2c58'); } },
  { x: 104, y: 196, r: 30, label: 'stall sign',
    a: (g) => { rect(g, 78, 186, 52, 20, '#f6e3c8'); star(g, 104, 196, 8, '#c94f6d'); },
    b: (g) => { rect(g, 78, 186, 52, 20, '#f6e3c8'); circle(g, 104, 196, 7, '#3f8c8c'); } },
  { x: 400, y: 246, r: 26, label: 'fruit pile',
    a: () => {},
    b: (g) => { circle(g, 424, 252, 9, '#e05252'); circle(g, 416, 240, 9, '#f29c38'); } },
];

// ----------------------------------------------------------------- cabin ---
function cabinBase(g) {
  sky(g, '#2c3e63', '#7d94b8');
  for (let i = 0; i < 50; i++) {
    const x = (i * 113) % 560;
    const y = (i * 41) % 150;
    circle(g, x, y, i % 6 === 0 ? 2 : 1.2, 'rgba(255,255,255,0.85)');
  }
  circle(g, 84, 54, 22, '#f6ecd2');
  // mountains
  tri(g, -30, 230, 130, 84, 280, 230, '#4a5f85');
  tri(g, 92, 122, 130, 84, 170, 124,  '#eef4fb');
  tri(g, 300, 230, 452, 70, 590, 230, '#3d5175');
  tri(g, 414, 108, 452, 70, 492, 110, '#eef4fb');
  // snow field
  ellipse(g, 280, 372, 380, 90, '#eef4fb');
  ellipse(g, 90, 350, 220, 60, '#e2edf8');
  // pine trees
  const pine = (x, y, s) => {
    rect(g, x - 4 * s, y, 8 * s, 18 * s, '#5b3a29');
    tri(g, x - 30 * s, y + 4 * s, x + 30 * s, y + 4 * s, x, y - 44 * s, '#2f6b4f');
    tri(g, x - 24 * s, y - 26 * s, x + 24 * s, y - 26 * s, x, y - 66 * s, '#35805c');
    tri(g, x - 16 * s, y - 52 * s, x + 16 * s, y - 52 * s, x, y - 86 * s, '#3d9468');
    tri(g, x - 9 * s, y - 72 * s, x + 9 * s, y - 72 * s, x, y - 86 * s, '#eef4fb');
  };
  pine(52, 286, 1.05);
  pine(500, 292, 1.15);
  pine(452, 268, 0.8);
  pine(112, 262, 0.72);
  // cabin
  rect(g, 196, 208, 176, 92, '#8a5a3b');
  for (let y = 222; y < 300; y += 15) rect(g, 196, y, 176, 3, '#71482c');
  tri(g, 178, 210, 390, 210, 284, 140, '#6e452b');
  tri(g, 178, 210, 390, 210, 284, 140, 'rgba(238,244,251,0.0)');
  g.fillStyle = '#eef4fb';
  g.beginPath();
  g.moveTo(186, 204); g.lineTo(284, 142); g.lineTo(382, 204);
  g.lineTo(366, 204); g.lineTo(284, 154); g.lineTo(202, 204);
  g.closePath(); g.fill();
  rect(g, 262, 244, 44, 56, '#5b3a29');
  circle(g, 298, 272, 3.4, '#ffd76a');
  rect(g, 214, 228, 34, 34, '#ffd98c');
  rect(g, 214, 228, 34, 4, '#5b3a29'); rect(g, 229, 228, 4, 34, '#5b3a29');
  rect(g, 322, 228, 34, 34, '#ffd98c');
  rect(g, 322, 228, 34, 4, '#5b3a29'); rect(g, 337, 228, 4, 34, '#5b3a29');
  // chimney
  rect(g, 330, 128, 22, 44, '#7a6a72');
  rect(g, 326, 122, 30, 9, '#eef4fb');
  // wood pile
  for (let i = 0; i < 6; i++) {
    const x = 396 + (i % 3) * 22;
    const y = 288 - Math.floor(i / 3) * 18;
    circle(g, x, y, 10, '#b07a45');
    circle(g, x, y, 5.5, '#d9b078');
  }
  // path of footprints
  g.fillStyle = 'rgba(160,185,215,0.7)';
  for (let i = 0; i < 6; i++) {
    ellipse(g, 272 + (i % 2) * 18, 308 + i * 6, 6, 3.4, 'rgba(160,185,215,0.7)');
  }
}

const cabinDiffs = [
  { x: 341, y: 104, r: 30, label: 'chimney smoke',
    a: (g) => { cloud(g, 352, 104, 0.55, 'rgba(255,255,255,0.9)');
      cloud(g, 372, 84, 0.42, 'rgba(255,255,255,0.75)'); },
    b: () => {} },
  { x: 231, y: 245, r: 26, label: 'window light',
    a: () => {},
    b: (g) => { rect(g, 214, 228, 34, 34, '#2c3e63');
      rect(g, 229, 228, 4, 34, '#5b3a29'); rect(g, 214, 243, 34, 4, '#5b3a29'); } },
  { x: 284, y: 200, r: 30, label: 'wreath on gable',
    a: (g) => { g.strokeStyle = '#2f6b4f'; g.lineWidth = 8;
      g.beginPath(); g.arc(284, 196, 14, 0, Math.PI * 2); g.stroke();
      circle(g, 284, 182, 4, '#e05252'); circle(g, 272, 204, 4, '#e05252');
      circle(g, 296, 204, 4, '#e05252'); },
    b: () => {} },
  { x: 84, y: 54, r: 30, label: 'moon',
    a: () => {},
    b: (g) => { circle(g, 96, 48, 18, '#2c3e63'); } },
  { x: 500, y: 220, r: 34, label: 'tree star',
    a: (g) => star(g, 500, 196, 11, '#ffd76a'),
    b: () => {} },
  { x: 418, y: 279, r: 30, label: 'wood pile size',
    a: () => {},
    b: (g) => { circle(g, 407, 252, 10, '#b07a45'); circle(g, 407, 252, 5.5, '#d9b078');
      circle(g, 429, 252, 10, '#b07a45'); circle(g, 429, 252, 5.5, '#d9b078'); } },
  { x: 150, y: 310, r: 30, label: 'snowman',
    a: () => {},
    b: (g) => { circle(g, 150, 316, 20, '#ffffff'); circle(g, 150, 288, 14, '#ffffff');
      circle(g, 145, 285, 2, '#2c3e63'); circle(g, 155, 285, 2, '#2c3e63');
      tri(g, 150, 288, 166, 291, 150, 294, '#f29c38');
      rect(g, 138, 272, 24, 6, '#c94f6d'); rect(g, 143, 258, 14, 15, '#c94f6d'); } },
];

export const SCENES = [
  { name: 'Harbor Dawn', tagline: 'Fishing boats and first light', base: harborBase, diffs: harborDiffs, accent: '#ffb26b' },
  { name: 'Garden Tea', tagline: 'A cottage, a cat, a teapot', base: gardenBase, diffs: gardenDiffs, accent: '#8fd47c' },
  { name: 'Night Market', tagline: 'Lanterns over the stalls', base: marketBase, diffs: marketDiffs, accent: '#ff8fab' },
  { name: 'Snow Cabin', tagline: 'Smoke, stars and footprints', base: cabinBase, diffs: cabinDiffs, accent: '#a8d8ea' },
];

export function paintScene(g, scene, side) {
  scene.base(g);
  for (const d of scene.diffs) {
    if (side === 'left') d.a(g); else d.b(g);
  }
}
