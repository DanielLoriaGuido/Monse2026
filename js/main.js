
// ---------------------------------
// 1. Get the HTML 
// ---------------------------------

const cakeButton = document.getElementById("cake-button");
const surpriseMessage = document.getElementById("surprise-message");
const welcomeContent = document.querySelector(".welcome-content");
const mainMenu = document.getElementById("main-menu");

// ---------------------------------
// 2. Create the confetti 
// ---------------------------------

function createConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const confettiColors = [
    "#D8AEB9",
    "#D4C9E2",
    "#E9D6D8",
    "#B6C6B2",
    "#94717D"
  ];

  const numberOfPieces = 80;

  for (let i = 0; i < numberOfPieces; i++) {
    const confetti = document.createElement("div");

    confetti.classList.add("confetti-piece");

    confetti.style.left = `${Math.random() * 100}vw`;

    confetti.style.backgroundColor =
      confettiColors[
        Math.floor(Math.random() * confettiColors.length)
      ];

    confetti.style.width = `${5 + Math.random() * 7}px`;
    confetti.style.height = `${8 + Math.random() * 10}px`;
    confetti.style.animationDelay = `${Math.random() * 0.8}s`;

    document.body.appendChild(confetti);

    confetti.addEventListener("animationend", () => {
      confetti.remove();
    });
  }
}

// ---------------------------------
// 3. Handle the cake click
// ---------------------------------

function revealSurprise() {
  cakeButton.disabled = true;

  cakeButton.classList.add("celebrating");

  createConfetti();

  surpriseMessage.hidden = false;

  requestAnimationFrame(() => {
    surpriseMessage.classList.add("visible");
  });

  document.querySelector(".instruction").textContent =
    "Your birthday surprise has begun!";

  welcomeContent.classList.add("leaving");

  // Show the main menu after the birthday message
  setTimeout(() => {
    welcomeContent.hidden = true;
    mainMenu.hidden = false;
  }, 5000);
}

// ---------------------------------
// 4. Cake click event
// ---------------------------------

cakeButton.addEventListener("click", revealSurprise);

// Opening animation
const heading = document.querySelector("h1");
heading.setAttribute("aria-label", heading.textContent);
let letterIndex = 0;
heading.innerHTML = heading.textContent.trim().split(" ").map((word) =>
  `<span class="word" aria-hidden="true">${[...word].map((l) =>
    `<span class="drop" style="animation-delay:${letterIndex++ * 0.08}s">${l}</span>`
  ).join("")}</span>`
).join(" ");

const sky = document.createElement("div");
sky.className = "balloons";
sky.setAttribute("aria-hidden", "true");
for (let i = 0; i < 12; i++) {
  const balloon = document.createElement("i");
  balloon.style.cssText = `left:${i * 8.3 + Math.random() * 4}%;--h:${[345, 265, 105, 30][i % 4]};animation-duration:${9 + Math.random() * 7}s;animation-delay:${-Math.random() * 12}s`;
  sky.appendChild(balloon);
}
document.body.prepend(sky);
cakeButton.addEventListener("click", () => setTimeout(() => sky.remove(), 3000));
