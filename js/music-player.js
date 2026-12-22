
/* ---------------------------------
   1. Music collection + lyrics
--------------------------------- */

const tracks = [
  {
    title: "Stone Over Water",
    artist: "Death Cab for Cutie",
    videoId: "qdG-kUW5ZjM",
    artwork: "",
    lyricsFile: "assets/lyrics/stone-over-water.txt"
  },
  {
    title: "Ojos Verdes",
    artist: "Alejandro Filio",
    videoId: "MurFviBW_98",
    artwork: "",
    lyricsFile: "assets/lyrics/ojos-verdes.txt"
  },
  {
    title: "I Built You A Tower (a)",
    artist: "Death Cab for Cutie",
    videoId: "VtzZkBiB0RQ",
    artwork: "",
    lyricsFile: "assets/lyrics/i-built-you-a-tower.txt"
  },
  {
    title: "El arroyito",
    artist: "Fonseca",
    videoId: "ltMHkY4-3eM",
    artwork: "",
    lyricsFile: "assets/lyrics/el-arroyito.txt"
  },
  {
    title: "Heavenly",
    artist: "CAS",
    videoId: "s1QCL9AGbO0",
    artwork: "",
    lyricsFile: "assets/lyrics/heavenly.txt"
  }
];


/* ---------------------------------
   2. Get HTML
--------------------------------- */

// Track information
const trackTitle = document.getElementById("track-title");
const trackArtist = document.getElementById("track-artist");

// Playback controls
const playButton = document.getElementById("play-button");

const previousButton = document.getElementById("previous-button");
const nextButton = document.getElementById("next-button");

// Progress
const progressBar = document.getElementById("progress-bar");

const currentTimeElement = document.getElementById("current-time");
const durationElement = document.getElementById("duration");

// Playlist
const playlistElement = document.getElementById("playlist");

const playerStatus = document.getElementById("player-status");


// Lyrics
const lyricsToggleButton = document.getElementById(
  "lyrics-toggle-button"
);

const lyricsPanel = document.getElementById("lyrics-panel");

const lyricsContent = document.getElementById("lyrics-content");

/* ---------------------------------
   3. Player state
--------------------------------- */

let youtubePlayer = null;

let currentTrackIndex = 0;

let playerReady = false;

let progressInterval = null;

let shuffleOn = false;
let repeatOn = true;
const likedTracks = new Set();
const likeButton = document.getElementById("like-button");


/* ---------------------------------
   4. Time
--------------------------------- */

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const minutes = Math.floor(seconds / 60);

  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}


/* ---------------------------------
   6. Update track info
--------------------------------- */

function updateTrackInformation() {
  const track = tracks[currentTrackIndex];

  // Update title and artist
  trackTitle.textContent = track.title;

  trackArtist.textContent = track.artist;

  updateLyrics();


  // Update active playlist item
  updatePlaylist();

  // Reset playback progress
  progressBar.value = 0;
  progressBar.style.setProperty("--p", "0%");
  showLike();

  currentTimeElement.textContent = "0:00";

  durationElement.textContent = "0:00";

  // Reset playback controls
  playButton.classList.remove("playing");

  playButton.setAttribute("aria-label", "Play music");


}

/* ---------------------------------
   Lyrics functions
--------------------------------- */

let lyricsRequestId = 0;

async function updateLyrics() {
  const track = tracks[currentTrackIndex];
  const requestId = ++lyricsRequestId;
  lyricsContent.textContent = "Loading lyrics...";
  lyricsContent.scrollTop = 0;

  try {
    const response = await fetch(track.lyricsFile);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    // Ignore the answer if another song was selected meanwhile
    if (requestId !== lyricsRequestId) return;
    lyricsContent.textContent = text.trim() || "No lyrics added yet.";
  } catch (error) {
    if (requestId !== lyricsRequestId) return;
    lyricsContent.textContent = "Lyrics aren't available for this song.";
    console.error("Lyrics loading error:", error);
  }
}

function toggleLyrics() {
  const isHidden = lyricsPanel.hidden;

  lyricsPanel.hidden = !isHidden;

  lyricsToggleButton.classList.toggle("on", isHidden);
  lyricsToggleButton.setAttribute("aria-label", isHidden ? "Hide lyrics" : "Show lyrics");

  lyricsToggleButton.setAttribute(
    "aria-expanded",
    String(isHidden)
  );
}


/* ---------------------------------
   7. Load track
--------------------------------- */

function loadTrack(index, autoplay = true) {

  // Stop previous progress updates
  stopProgressUpdates();

  // Update selected track
  currentTrackIndex = index;

  updateTrackInformation();

  if (!playerReady) {
    playerStatus.textContent = "Connecting to YouTube...";

    return;
  }

  const track = tracks[currentTrackIndex];

  if (autoplay) {
    youtubePlayer.loadVideoById(track.videoId);
  } else {
    youtubePlayer.cueVideoById(track.videoId);

    playerStatus.textContent =
      "Track selected. Press play to listen.";
  }
}


/* ---------------------------------
   8. Play/pause
--------------------------------- */

function togglePlayback() {

  if (!playerReady) {
    playerStatus.textContent =
      "The YouTube player is still loading.";

    return;
  }

  const playerState = youtubePlayer.getPlayerState();

  if (
    playerState === YT.PlayerState.PLAYING ||
    playerState === YT.PlayerState.BUFFERING
  ) {
    youtubePlayer.pauseVideo();
  } else {
    youtubePlayer.playVideo();
  }
}


/* ---------------------------------
   9. Previous and next tracks
--------------------------------- */

function playNextTrack() {
  let nextIndex = (currentTrackIndex + 1) % tracks.length;
  if (shuffleOn) {
    const jump = 1 + Math.floor(Math.random() * (tracks.length - 1));
    nextIndex = (currentTrackIndex + jump) % tracks.length;
  }

  loadTrack(nextIndex);
}


function playPreviousTrack() {

  // If the current song has played for more than 3 seconds,
  // restart it instead of changing tracks.
  if (playerReady && youtubePlayer.getCurrentTime() > 3) {
    youtubePlayer.seekTo(0, true);

    return;
  }

  const previousIndex =
    (currentTrackIndex - 1 + tracks.length) % tracks.length;

  loadTrack(previousIndex);
}


/* ---------------------------------
   10. Playback progress interval
--------------------------------- */

function startProgressUpdates() {

  // Prevent multiple intervals from running simultaneously
  stopProgressUpdates();

  // Update immediately
  updatePlayback();

  // Update playback information every 500 milliseconds
  progressInterval = setInterval(updatePlayback, 500);
}


function stopProgressUpdates() {

  if (progressInterval !== null) {
    clearInterval(progressInterval);

    progressInterval = null;
  }
}


/* ---------------------------------
   11. Update playback progress
--------------------------------- */

function updatePlayback() {

  if (!playerReady) {
    return;
  }

  const duration = youtubePlayer.getDuration();

  const currentTime = youtubePlayer.getCurrentTime();

  if (!duration || !Number.isFinite(duration)) {
    return;
  }

  const progress = (currentTime / duration) * 100;

  progressBar.value = progress;
  progressBar.style.setProperty("--p", `${progress}%`);

  currentTimeElement.textContent = formatTime(currentTime);

  durationElement.textContent = formatTime(duration);
}


/* ---------------------------------
   12. Seek through a track
--------------------------------- */

function seekTrack() {

  if (!playerReady) {
    return;
  }

  const duration = youtubePlayer.getDuration();

  if (!duration) {
    return;
  }

  const newTime = (progressBar.value / 100) * duration;

  progressBar.style.setProperty("--p", `${progressBar.value}%`);
  youtubePlayer.seekTo(newTime, true);
}


/* ---------------------------------
   13. Generate playlist
--------------------------------- */

function createPlaylist() {

  playlistElement.innerHTML = "";

  tracks.forEach((track, index) => {

    const playlistItem = document.createElement("button");

    playlistItem.type = "button";

    playlistItem.classList.add("playlist-item");

    playlistItem.innerHTML = `
      <span class="playlist-track-info">
        <span class="playlist-track-title"></span>
        <span class="playlist-track-artist"></span>
      </span>

      <span class="playlist-track-number">
        ${String(index + 1).padStart(2, "0")}
      </span>
    `;

    // Insert track information safely
    playlistItem.querySelector(".playlist-track-title").textContent =
      track.title;

    playlistItem.querySelector(".playlist-track-artist").textContent =
      track.artist;

    // Select track when clicked
    playlistItem.addEventListener("click", () => {
      loadTrack(index);
    });

    playlistElement.appendChild(playlistItem);
  });

  updatePlaylist();
}


/* ---------------------------------
   14. Highlight active track
--------------------------------- */

function updatePlaylist() {

  const playlistItems =
    playlistElement.querySelectorAll(".playlist-item");

  playlistItems.forEach((item, index) => {

    const isActive = index === currentTrackIndex;

    item.classList.toggle("active", isActive);

    item.setAttribute("aria-current", isActive ? "true" : "false");
  });
}


/* ---------------------------------
   15. YouTube player events
--------------------------------- */

function onPlayerReady() {

  playerReady = true;

  // Load the first track without autoplay
  loadTrack(currentTrackIndex, false);

  playerStatus.textContent =
    "YouTube player ready. Select a song to begin.";
}


function onPlayerStateChange(event) {

  const state = event.data;

  // Playing
  if (state === YT.PlayerState.PLAYING) {

    playButton.classList.add("playing");

    playButton.setAttribute("aria-label", "Pause music");


    playerStatus.textContent = "Now playing.";

    startProgressUpdates();
  }

  // Paused
  if (state === YT.PlayerState.PAUSED) {

    playButton.classList.remove("playing");

    playButton.setAttribute("aria-label", "Play music");


    playerStatus.textContent = "Playback paused.";

    stopProgressUpdates();
  }

  // Buffering
  if (state === YT.PlayerState.BUFFERING) {

    playerStatus.textContent = "Loading song...";

    stopProgressUpdates();
  }

  // Track ended
  if (state === YT.PlayerState.ENDED) {

    stopProgressUpdates();

    const isLast = currentTrackIndex === tracks.length - 1;
    if (repeatOn || shuffleOn || !isLast) {
      playNextTrack();
    } else {
      playButton.classList.remove("playing");
    }
  }
}


/* ---------------------------------
   16. YouTube player error handling
--------------------------------- */

function onPlayerError(event) {

  stopProgressUpdates();

  playButton.classList.remove("playing");

  playButton.setAttribute("aria-label", "Play music");


  playerStatus.textContent =
    "This video cannot be played here. Try another song.";

  console.error("YouTube player error:", event.data);
}


/* ---------------------------------
   17. Initialize YouTube API
--------------------------------- */

function onYouTubeIframeAPIReady() {

  youtubePlayer = new YT.Player("youtube-player", {

    width: "560",

    height: "315",

    playerVars: {
      playsinline: 1,
      controls: 1,
      rel: 0
    },

    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
      onError: onPlayerError
    }
  });
}


// Register the callback globally
window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;


/* ---------------------------------
   18. Load YouTube API script
--------------------------------- */

const youtubeScript = document.createElement("script");

youtubeScript.src = "https://www.youtube.com/iframe_api";

youtubeScript.async = true;

document.head.appendChild(youtubeScript);


/* ---------------------------------
   19. Register button events
--------------------------------- */

playButton.addEventListener("click", togglePlayback);

nextButton.addEventListener("click", playNextTrack);

previousButton.addEventListener("click", playPreviousTrack);

progressBar.addEventListener("input", seekTrack);

lyricsToggleButton.addEventListener("click", toggleLyrics);

/* ---------------------------------
   20. Initialize playlist
--------------------------------- */

createPlaylist();

updateTrackInformation();

playerStatus.textContent = "Connecting to YouTube...";

// Used by navigation.js when leaving the music section
function pauseMusic() {
  if (playerReady) youtubePlayer.pauseVideo();
}

function setToggle(button, on) {
  button.classList.toggle("on", on);
  button.setAttribute("aria-pressed", String(on));
}
function showLike() {
  setToggle(likeButton, likedTracks.has(currentTrackIndex));
}
likeButton.addEventListener("click", () => {
  if (!likedTracks.delete(currentTrackIndex)) likedTracks.add(currentTrackIndex);
  showLike();
});
document.getElementById("shuffle-button").addEventListener("click", (e) => {
  shuffleOn = !shuffleOn;
  setToggle(e.currentTarget, shuffleOn);
});
document.getElementById("repeat-button").addEventListener("click", (e) => {
  repeatOn = !repeatOn;
  setToggle(e.currentTarget, repeatOn);
});
document.getElementById("queue-button").addEventListener("click", (e) => {
  const box = document.querySelector(".playlist-container");
  box.hidden = !box.hidden;
  setToggle(e.currentTarget, !box.hidden);
});
