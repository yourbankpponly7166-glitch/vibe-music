
/* ========================================
   VIBE MUSIC - MUSIC PLAYER
   Stable Shuffle + Next + Previous
======================================== */

const audio = document.getElementById("audioPlayer");

const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const progress = document.getElementById("progress");
const volume = document.getElementById("volume");

const currentTitle = document.getElementById("currentTitle");
const currentArtist = document.getElementById("currentArtist");
const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");
const miniCover = document.getElementById("miniCover");

const shuffleBtn = document.getElementById("shuffleBtn");
const shuffleControl = document.getElementById("shuffleControl");

// Player state
let currentSongIndex = -1;
let shuffleEnabled = false;

let shuffleQueue = [];
let shufflePosition = -1;

let playHistory = [];
let historyPosition = -1;


/* ========================================
   TIME FORMAT
======================================== */

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
}


/* ========================================
   RANDOM SHUFFLE
======================================== */

function shuffleArray(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}


// Create a queue excluding the current song
function createShuffleQueue(excludeIndex = -1) {
    const remaining = musicTracks
        .map((_, index) => index)
        .filter(index => index !== excludeIndex);

    shuffleQueue = shuffleArray(remaining);
    shufflePosition = -1;
}


/* ========================================
   SHUFFLE BUTTON APPEARANCE
======================================== */

function updateShuffleButtons() {
    if (shuffleBtn) {
        shuffleBtn.classList.toggle("active", shuffleEnabled);
        shuffleBtn.setAttribute("aria-pressed", String(shuffleEnabled));
    }

    if (shuffleControl) {
        shuffleControl.classList.toggle("active", shuffleEnabled);
        shuffleControl.setAttribute("aria-pressed", String(shuffleEnabled));
    }
}


/* ========================================
   SONG HIGHLIGHT
======================================== */

function updateSongHighlight() {
    document.querySelectorAll(".song-row").forEach(row => {
        const isCurrent =
            Number(row.dataset.songId) ===
            musicTracks[currentSongIndex]?.id;

        row.classList.toggle("playing", isCurrent);

        const button = row.querySelector(".row-play");

        if (button) {
            button.textContent =
                isCurrent && !audio.paused ? "Ⅱ" : "▶";
        }
    });
}


/* ========================================
   PLAYBACK HISTORY
======================================== */

function addToHistory(index) {
    playHistory = playHistory.slice(0, historyPosition + 1);

    playHistory.push(index);
    historyPosition = playHistory.length - 1;
}


/* ========================================
   PLAY SONG
======================================== */

function playSong(songId, options = {}) {
    const index = musicTracks.findIndex(song => song.id === songId);

    if (index === -1) return;

    const song = musicTracks[index];

    const addHistory = options.addHistory !== false;
    const manual = options.manual !== false;

    currentSongIndex = index;

    // Manual selection creates a fresh shuffle queue
    if (shuffleEnabled && manual) {
        createShuffleQueue(index);
    }

    if (addHistory) {
        addToHistory(index);
    }

    audio.src = song.file;
    audio.load();

    currentTitle.textContent = song.title;
    currentArtist.textContent = song.artist;

    miniCover.textContent = song.icon;
    miniCover.style.background = song.color;

    progress.value = 0;
    currentTime.textContent = "0:00";
    duration.textContent = "0:00";

    updateSongHighlight();

    audio.play().catch(error => {
        console.error("Playback error:", error);
        playBtn.textContent = "▶";
        updateSongHighlight();
    });
}


/* ========================================
   SHUFFLE PLAY
======================================== */

function startShufflePlayback() {
    if (musicTracks.length === 0) return;

    shuffleEnabled = true;

    // Start a fresh random round
    createShuffleQueue(currentSongIndex);

    // Reset old history for the new shuffle session
    playHistory = [];
    historyPosition = -1;

    updateShuffleButtons();

    if (shuffleQueue.length === 0) {
        // Only one song exists
        playSong(musicTracks[currentSongIndex].id);
        return;
    }

    shufflePosition = 0;

    const nextIndex = shuffleQueue[shufflePosition];

    playSong(musicTracks[nextIndex].id, {
        manual: false
    });
}


/* ========================================
   NEXT SONG
======================================== */

function nextSong() {
    if (musicTracks.length === 0) return;

    if (currentSongIndex === -1) {
        if (shuffleEnabled) {
            startShufflePlayback();
        } else {
            playSong(musicTracks[0].id);
        }
        return;
    }

    // If Previous was used, move forward in history
    if (historyPosition < playHistory.length - 1) {
        historyPosition++;

        const index = playHistory[historyPosition];

        if (shuffleEnabled) {
            const position = shuffleQueue.indexOf(index);
            if (position !== -1) shufflePosition = position;
        }

        playSong(musicTracks[index].id, {
            manual: false,
            addHistory: false
        });

        return;
    }

    let nextIndex;

    if (shuffleEnabled) {
        // Get the next song from the random queue
        if (shufflePosition + 1 < shuffleQueue.length) {
            shufflePosition++;
            nextIndex = shuffleQueue[shufflePosition];
        } else {
            // Start a new round, excluding current song
            createShuffleQueue(currentSongIndex);
            shufflePosition = 0;
            nextIndex = shuffleQueue[shufflePosition];
        }
    } else {
        // Normal sequential playback
        nextIndex = (currentSongIndex + 1) % musicTracks.length;
    }

    playSong(musicTracks[nextIndex].id, {
        manual: false
    });
}


/* ========================================
   PREVIOUS SONG
======================================== */

function previousSong() {
    if (currentSongIndex === -1) return;

    // Restart current song if it has played for 3+ seconds
    if (audio.currentTime > 3) {
        audio.currentTime = 0;
        return;
    }

    if (historyPosition > 0) {
        historyPosition--;

        const previousIndex = playHistory[historyPosition];

        if (shuffleEnabled) {
            const position = shuffleQueue.indexOf(previousIndex);
            if (position !== -1) shufflePosition = position;
        }

        playSong(musicTracks[previousIndex].id, {
            manual: false,
            addHistory: false
        });

    } else if (!shuffleEnabled) {
        const previousIndex =
            (currentSongIndex - 1 + musicTracks.length) %
            musicTracks.length;

        playSong(musicTracks[previousIndex].id);
    }
}


/* ========================================
   SHUFFLE TOGGLE
======================================== */

function toggleShuffle() {
    shuffleEnabled = !shuffleEnabled;

    if (shuffleEnabled) {
        createShuffleQueue(currentSongIndex);
    } else {
        shuffleQueue = [];
        shufflePosition = -1;
    }

    updateShuffleButtons();
}


/* ========================================
   PLAY / PAUSE
======================================== */

playBtn.addEventListener("click", () => {
    if (currentSongIndex === -1) {
        if (shuffleEnabled) {
            startShufflePlayback();
        } else {
            playSong(musicTracks[0].id);
        }
        return;
    }

    if (audio.paused) {
        audio.play().catch(error => console.error(error));
    } else {
        audio.pause();
    }
});


/* ========================================
   CONNECT PLAYER BUTTONS
======================================== */

nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", previousSong);

// Top button always starts a fresh shuffle
if (shuffleBtn) {
    shuffleBtn.addEventListener("click", startShufflePlayback);
}

// Bottom icon switches shuffle ON/OFF
if (shuffleControl) {
    shuffleControl.addEventListener("click", toggleShuffle);
}


/* ========================================
   AUTOMATIC NEXT SONG
======================================== */

audio.addEventListener("ended", nextSong);


/* ========================================
   PROGRESS BAR
======================================== */

audio.addEventListener("timeupdate", () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
        return;
    }

    progress.value =
        (audio.currentTime / audio.duration) * 100;

    currentTime.textContent = formatTime(audio.currentTime);
    duration.textContent = formatTime(audio.duration);
});

audio.addEventListener("loadedmetadata", () => {
    duration.textContent = formatTime(audio.duration);
});

progress.addEventListener("input", () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime =
            (progress.value / 100) * audio.duration;
    }
});


/* ========================================
   VOLUME
======================================== */

audio.volume = Number(volume.value);

volume.addEventListener("input", () => {
    audio.volume = Number(volume.value);
});


/* ========================================
   PLAYER STATUS
======================================== */

audio.addEventListener("play", () => {
    playBtn.textContent = "Ⅱ";
    updateSongHighlight();
});

audio.addEventListener("pause", () => {
    playBtn.textContent = "▶";
    updateSongHighlight();
});


/* ========================================
   INITIAL SETUP
======================================== */

updateShuffleButtons();

console.log("Vibe Music Player Loaded Successfully!");
