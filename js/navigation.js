
/* ---------------------------------
   1. Get navigation elements
--------------------------------- */

const menuCards = document.querySelectorAll(".menu-card");
const homeButtons = document.querySelectorAll(".home-button");
const mainMenuElement = document.getElementById("main-menu");

// ---------------------------------
// 2. Hide all content sections
// ---------------------------------

function hideAllSections() {
  const sections = document.querySelectorAll(
    ".content-section, .music-section"
  );

  sections.forEach((section) => {
    section.hidden = true;
  });
}

// ---------------------------------
// 3. Open a selected section
// ---------------------------------

function openSection(sectionName) {
  // Hide the main menu
  mainMenuElement.hidden = true;

  // Hide all content sections
  hideAllSections();

  // Find and display the selected section
  const selectedSection = document.getElementById(
    `${sectionName}-section`
  );

  if (selectedSection) {
    selectedSection.hidden = false;
    window.scrollTo(0, 0);
    // Move keyboard and screen reader focus to the new title
    const title = selectedSection.querySelector("h2");
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
}

// ---------------------------------
// 4. Return to the main menu
// ---------------------------------

function returnToMenu() {
  // Hide all content sections
  hideAllSections();

  pauseMusic();

  // Display the main menu
  mainMenuElement.hidden = false;
  window.scrollTo(0, 0);
}

// ---------------------------------
// 5. Register menu card events
// ---------------------------------

menuCards.forEach((card) => {
  card.addEventListener("click", () => {
    const sectionName = card.dataset.section;

    openSection(sectionName);
  });
});

// ---------------------------------
// 6. Register Home button 
// ---------------------------------

homeButtons.forEach((button) => {
  button.addEventListener("click", returnToMenu);
});

// ---------------------------------
// 7. Birthday letter
// ---------------------------------

const envelopeButton = document.getElementById("envelope-button");
const birthdayLetter = document.getElementById("birthday-letter");
const letterInstruction = document.getElementById("letter-instruction");

if (envelopeButton && birthdayLetter && letterInstruction) {
  envelopeButton.addEventListener("click", () => {

    // Prevent the envelope from being opened repeatedly
    envelopeButton.disabled = true;

    // Start the envelope opening animation
    envelopeButton.classList.add("opened");

    // Update the instruction
    letterInstruction.textContent =
      "A little message, just for you...";

    // Confetti
    createConfetti();

    // Reveal the letter after the animation
    setTimeout(() => {
      envelopeButton.hidden = true;
      birthdayLetter.hidden = false;

      letterInstruction.textContent =
        "With love, just for you.";

    }, 900);
  });
}
