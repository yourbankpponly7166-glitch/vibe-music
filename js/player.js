
// ========================================
// VIBE MUSIC - MUSIC PLAYER
// Improved Shuffle + Playback History
// ========================================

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

let shuffledOrder = [];
let shufflePosition = -1;

let playHistory = [];
let historyPosition = -1;


// ========================================
// FORMAT TIME
// ========================================

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
}


// ========================================
// SHUFFLE ARRAY
// ========================================

function shuffleArray(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}


// ========================================
// CREATE SHUFFLE ORDER
// ========================================

function createShuffleOrder(startIndex = -1) {

    let indexes = musicTracks.map((_, index) => index);

    if (startIndex >= 0) {
        indexes = indexes.filter(index => index !== startIndex);

        shuffledOrder = [
            startIndex,
            ...shuffleArray(indexes)
        ];

        shufflePosition = 0;

    } else {

        shuffledOrder = shuffleArray(indexes);
        shufflePosition = -1;
    }
}


// ========================================
// UPDATE SHUFFLE BUTTONS
// ========================================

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


// ========================================
// UPDATE SONG HIGHLIGHT
// ========================================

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


// ========================================
// PLAYBACK HISTORY
// ========================================

function addToHistory(index) {

    // Remove future history when a new song is selected
    playHistory = playHistory.slice(0, historyPosition + 1);

    playHistory.push(index);

    historyPosition = playHistory.length - 1;
}


// ========================================
// PLAY SONG
// ========================================

function playSong(songId, options = {}) {

    const index = musicTracks.findIndex(
        song => song.id === songId
    );

    if (index === -1) return;

    const song = musicTracks[index];

    const manual = options.manual !== false;
    const recordHistory = options.recordHistory !== false;

    currentSongIndex = index;

    // Only a manually selected song starts a new shuffle order
    if (shuffleEnabled && manual) {
        createShuffleOrder(index);
    }

    if (recordHistory) {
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


// ========================================
// NEXT SONG
// ========================================

function nextSong() {

    if (musicTracks.length === 0) return;

    if (currentSongIndex === -1) {

        if (shuffleEnabled) {
            createShuffleOrder();

            shufflePosition = 0;

            playSong(
                musicTracks[shuffledOrder[shufflePosition]].id,
                { manual: false }
            );

        } else {
            playSong(musicTracks[0].id);
        }

        return;
    }

    // Go forward in history if Previous was used
    if (historyPosition < playHistory.length - 1) {

        historyPosition++;

        const index = playHistory[historyPosition];

        if (shuffleEnabled) {
            const position = shuffledOrder.indexOf(index);

            if (position !== -1) {
                shufflePosition = position;
            }
        }

        playSong(musicTracks[index].id, {
            manual: false,
            recordHistory: false
        });

        return;
    }

    let nextIndex;

    if (shuffleEnabled) {

        // Continue the current shuffle round
        if (shufflePosition < shuffledOrder.length - 1) {

            shufflePosition++;

        } else {

            // Start a new round, excluding the current song
            createShuffleOrder(currentSongIndex);
            shufflePosition = 1;
        }

        nextIndex = shuffledOrder[shufflePosition];

    } else {

        nextIndex =
            (currentSongIndex + 1) % musicTracks.length;
    }

    playSong(musicTracks[nextIndex].id, {
        manual: false
    });
}


// ========================================
// PREVIOUS SONG
// ========================================

function previousSong() {

    if (currentSongIndex === -1) return;

    // Restart current song if more than 3 seconds have played
    if (audio.currentTime > 3) {
        audio.currentTime = 0;
        return;
    }

    if (historyPosition > 0) {

        historyPosition--;

        const previousIndex = playHistory[historyPosition];

        const position = shuffledOrder.indexOf(previousIndex);

        if (shuffleEnabled && position !== -1) {
            shufflePosition = position;
        }

        playSong(musicTracks[previousIndex].id, {
            manual: false,
            recordHistory: false
        });

    } else if (!shuffleEnabled) {

        const previousIndex =
            (currentSongIndex - 1 + musicTracks.length) %
            musicTracks.length;

        playSong(musicTracks[previousIndex].id);
    }
}


// ========================================
// PLAY / PAUSE
// ========================================

playBtn.addEventListener("click", () => {

    if (currentSongIndex === -1) {

        if (shuffleEnabled) {
            nextSong();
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


// ========================================
// NEXT / PREVIOUS BUTTONS
// ========================================

nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", previousSong);


// ========================================
// SHUFFLE PLAY
// ========================================

function toggleShuffle() {

    shuffleEnabled = !shuffleEnabled;

    if (shuffleEnabled) {

        if (currentSongIndex === -1) {

            // Start with a random song
            createShuffleOrder();

            shufflePosition = 0;

            updateShuffleButtons();

            playSong(
                musicTracks[shuffledOrder[0]].id,
                { manual: false }
            );

            return;
        }

        // Keep current song and shuffle the remaining songs
        createShuffleOrder(currentSongIndex);

    } else {

        shuffledOrder = [];
        shufflePosition = -1;
    }

    updateShuffleButtons();
}


// Connect both shuffle buttons
if (shuffleBtn) {
    shuffleBtn.addEventListener("click", toggleShuffle);
}

if (shuffleControl) {
    shuffleControl.addEventListener("click", toggleShuffle);
}


// ========================================
// AUTOMATIC NEXT SONG
// ========================================

audio.addEventListener("ended", nextSong);


// ========================================
// PROGRESS BAR
// ========================================

audio.addEventListener("timeupdate", () => {

    if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
        return;
    }

    progress.value =
        (audio.currentTime / audio.duration) * 100;

    currentTime.textContent = formatTime(audio.currentTime);
    duration.textContent = formatTime(audio.duration);
});


// ========================================
// SONG DURATION
// ========================================

audio.addEventListener("loadedmetadata", () => {
    duration.textContent = formatTime(audio.duration);
});


// ========================================
// SEEK SONG
// ========================================

progress.addEventListener("input", () => {

    if (Number.isFinite(audio.duration) && audio.duration > 0) {

        audio.currentTime =
            (progress.value / 100) * audio.duration;
    }
});


// ========================================
// VOLUME CONTROL
// ========================================

audio.volume = Number(volume.value);

volume.addEventListener("input", () => {
    audio.volume = Number(volume.value);
});


// ========================================
// PLAYER STATUS
// ========================================

audio.addEventListener("play", () => {
    playBtn.textContent = "Ⅱ";
    updateSongHighlight();
});

audio.addEventListener("pause", () => {
    playBtn.textContent = "▶";
    updateSongHighlight();
});


// ========================================
// INITIAL SETUP
// ========================================

updateShuffleButtons();

console.log("Vibe Music Player Loaded Successfully!");
