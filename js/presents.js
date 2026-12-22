
/* ---------------------------------
   1. Surprise collection
--------------------------------- */

const surprises = [
  {
    id: "flowers",
    title: "A Beautiful Bouquet",
    description:
      "Just like flowers, may your life always be filled with beautiful moments, happiness, and reasons to smile.",
  },
  {
    id: "teddy",
    title: "A Little Teddy Bear",
    description:
      "Here's a little friend to keep you company and remind you that you deserve all the happiness in the world. ☆Couldn't do a Pollo :(",
  },
  {
    id: "fireworks",
    title: "A Celebration Just for You",
    description:
      "May your year ahead be as bright, colorful, and wonderful as these fireworks. Keep shining!",
  },
  {
    id: "gift",
    title: "A Special Gift",
    description:
      "Sometimes the best gifts are the beautiful moments and memories we create.",

    /*  ---------------------------------
        NOTE: add a cinamon rol and a kirby later
        ---------------------------------*/
  }
];

/* ---------------------------------
   2. Get HTML elements
--------------------------------- */

const surpriseTitle = document.getElementById("surprise-title");
const surpriseDescription = document.getElementById(
  "surprise-description"
);
const surpriseButton = document.getElementById("surprise-button");

const presentsMenuCard = document.querySelector(
  '.menu-card[data-section="presents"]'
);

/* ---------------------------------
   3. Track the previous surprise
--------------------------------- */

let previousSurpriseIndex = -1;

/* ---------------------------------
   4. Select a random surprise
--------------------------------- */

function getRandomSurprise() {
  let randomIndex;

  do {
    randomIndex = Math.floor(Math.random() * surprises.length);
  } while (randomIndex === previousSurpriseIndex);

  previousSurpriseIndex = randomIndex;

  return surprises[randomIndex];
}

/* ---------------------------------
   5. Display the selected surprise
--------------------------------- */

function displaySurprise() {
  const surprise = getRandomSurprise();

  surpriseTitle.textContent = surprise.title;
  surpriseDescription.textContent = surprise.description;

  // Update the button
  surpriseButton.textContent = "Show Another Surprise";

  playAnimation(surprise.id);
}

/* ---------------------------------
   6. Open the Presents section
--------------------------------- */

function initializePresents() {
  displaySurprise();
}

/* ---------------------------------
   7. Register navigation event
--------------------------------- */

if (presentsMenuCard) {
  presentsMenuCard.addEventListener("click", initializePresents);
}

/* ---------------------------------
   8. Register surprise button
--------------------------------- */

surpriseButton.addEventListener("click", displaySurprise);

/* ---------------------------------
   Canvas animations (t = seconds)
--------------------------------- */
const canvas = document.getElementById("surprise-canvas");
const ctx = canvas.getContext("2d");
let frameId;

const clamp = (v) => Math.max(0, Math.min(1, v));

function circle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
  ctx.fill();
}

function oval(x, y, rx, ry, angle, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fill();
}

const scenes = {
  flowers(t) {
    const blooms = [[170, 230, 340], [320, 150, 270], [470, 235, 25], [250, 300, 45], [395, 310, 320]];
    blooms.forEach(([x, y, hue], i) => {
      const grow = clamp((t - i * 0.25) / 1.4);
      const bloom = clamp((t - i * 0.25 - 1.2) / 1.2);
      const sway = Math.sin(t * 1.5 + i) * 6 * grow;
      const tx = 320 + (x - 320) * grow + sway;
      const ty = 590 + (y - 590) * grow;
      ctx.strokeStyle = "#6f8f68";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(320, 590);
      ctx.quadraticCurveTo(320, 430, tx, ty);
      ctx.stroke();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        oval(tx + Math.cos(a) * 36 * bloom, ty + Math.sin(a) * 36 * bloom,
          38 * bloom, 20 * bloom, a, `hsl(${hue} 65% ${k % 2 ? 72 : 79}%)`);
      }
      circle(tx, ty, 18 * bloom, "#e8b86d");
    });
    // Ribbon
    oval(285, 500, 38, 18, 0.4, "#94717d");
    oval(355, 500, 38, 18, -0.4, "#94717d");
    circle(320, 500, 16, "#80606b");
  },

  fireworks(t) {
    ctx.fillStyle = "#1d1830";
    ctx.fillRect(0, 0, 640, 640);
    [[200, 220, 340], [450, 180, 45], [340, 330, 195], [160, 400, 275]].forEach(([x, y, hue], i) => {
      const local = (t + i * 0.65) % 2.6;
      if (local < 0.7) {
        circle(x, 640 - (640 - y) * Math.sin((local / 0.7) * Math.PI / 2), 5, "#fff3d0");
        return;
      }
      const age = (local - 0.7) / 1.9;
      const spread = 1 - Math.pow(1 - age, 3);
      for (let k = 0; k < 60; k++) {
        const a = k * 2.4;
        const d = spread * (80 + (k % 3) * 45);
        circle(x + Math.cos(a) * d, y + Math.sin(a) * d + age * age * 90,
          5 * (1 - age), `hsl(${hue} 90% 70% / ${1 - age})`);
      }
    });
  },

  teddy(t) {
    const brown = "#b98a64", light = "#ead2b4", dark = "#3d2b25";
    const y = Math.sin(t * 2.5) * 8;
    oval(320, 560, 170, 22, 0, "#0001");
    oval(320, 435 + y, 125, 130, 0, brown);
    oval(320, 455 + y, 72, 82, 0, light);
    oval(225, 530 + y, 65, 48, -0.3, brown);
    oval(415, 530 + y, 65, 48, 0.3, brown);
    oval(205, 415 + y, 38, 85, 0.6, brown);
    const wave = Math.sin(t * 6) * 0.25;
    oval(455 + wave * 60, 340 + y, 36, 82, 0.8 + wave, brown);
    [220, 420].forEach((x) => { circle(x, 130 + y, 52, brown); circle(x, 130 + y, 28, light); });
    circle(320, 225 + y, 130, brown);
    oval(320, 270 + y, 65, 50, 0, light);
    const blink = t % 3 < 0.15 ? 2 : 13;
    oval(272, 210 + y, 11, blink, 0, dark);
    oval(368, 210 + y, 11, blink, 0, dark);
    oval(320, 250 + y, 22, 15, 0, dark);
    oval(290, 345 + y, 42, 22, 0.35, "#c9667d");
    oval(350, 345 + y, 42, 22, -0.35, "#c9667d");
    circle(320, 345 + y, 18, "#a94f66");
  },

  gift(t) {
    const open = clamp((t - 0.8) / 0.7);
    if (open > 0) {
      for (let k = 0; k < 40; k++) {
        const life = (t * 0.45 + k / 40) % 1;
        circle(320 + Math.sin(k * 7) * 260 * life, 330 - life * 300 + life * life * 120,
          9 * (1 - life) * open, `hsl(${k * 47} 70% 68%)`);
      }
    }
    const shake = t < 0.8 ? Math.sin(t * 40) * 6 : 0;
    ctx.fillStyle = "#d8869b";
    ctx.fillRect(180 + shake, 340, 280, 220);
    ctx.fillStyle = "#f6e3b4";
    ctx.fillRect(297 + shake, 340, 46, 220);
    ctx.save();
    ctx.translate(320 + shake, 315 - open * 170);
    ctx.rotate(-open * 0.25);
    ctx.fillStyle = "#c9708a";
    ctx.fillRect(-160, -30, 320, 60);
    ctx.fillStyle = "#f6e3b4";
    ctx.fillRect(-23, -30, 46, 60);
    oval(-42, -52, 46, 22, 0.45, "#f6e3b4");
    oval(42, -52, 46, 22, -0.45, "#f6e3b4");
    ctx.restore();
  }
};

function playAnimation(id) {
  cancelAnimationFrame(frameId);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = performance.now();

  function frame(now) {
    ctx.clearRect(0, 0, 640, 640);
    scenes[id](still ? 4 : Math.max(0, (now - start) / 1000));
    // Stop drawing when the section is hidden
    if (!still && canvas.offsetParent !== null) frameId = requestAnimationFrame(frame);
  }
  frameId = requestAnimationFrame(frame);
}
