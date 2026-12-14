
// ========================================
// VIBE MUSIC - SONG LIST
// ========================================

const TOTAL_SONGS = 21;

const musicTracks = Array.from({ length: TOTAL_SONGS }, (_, index) => ({
    id: index + 1,
    title: `Song ${index + 1}`,
    artist: "Unknown Artist",
    file: `assets/songs/song${index + 1}.mp3`,
    icon: "♫",
    color: [
        "#302b63", "#dd2476", "#f7971e",
        "#41295a", "#2193b0", "#4776e6",
        "#ee0979", "#414345", "#11998e",
        "#fc4a1a", "#4568dc", "#b06ab3",
        "#1d976c", "#c31432", "#355c7d",
        "#6a3093", "#00b09b", "#753a88",
        "#cc2b5e", "#3a1c71", "#11998e"
    ][index % 21]
}));

const songList = document.getElementById("songList");
const searchInput = document.getElementById("searchInput");
const songCount = document.getElementById("songCount");

// Display songs
function renderSongs() {

    const search = searchInput.value.toLowerCase().trim();

    const filteredSongs = musicTracks.filter(song =>
        song.title.toLowerCase().includes(search) ||
        song.artist.toLowerCase().includes(search)
    );

    songCount.textContent = `${filteredSongs.length} Tracks`;
    songList.innerHTML = "";

    if (filteredSongs.length === 0) {
        songList.innerHTML =
            '<p class="empty-message">No songs found.</p>';
        return;
    }

    filteredSongs.forEach((song, index) => {

        const row = document.createElement("div");
        row.className = "song-row";
        row.dataset.songId = song.id;

        const number = document.createElement("span");
        number.className = "song-number";
        number.textContent = index + 1;

        const info = document.createElement("div");
        info.className = "song-info";

        const cover = document.createElement("div");
        cover.className = "song-cover";
        cover.style.background = song.color;
        cover.textContent = song.icon;

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = song.title;

        const artist = document.createElement("p");
        artist.textContent = song.artist;

        details.append(title, artist);
        info.append(cover, details);

        const artistName = document.createElement("span");
        artistName.className = "song-artist";
        artistName.textContent = song.artist;

        const playButton = document.createElement("button");
        playButton.className = "row-play";
        playButton.textContent = "▶";
        playButton.title = "Play song";

        playButton.addEventListener("click", event => {
            event.stopPropagation();
            playSong(song.id);
        });

        row.append(number, info, artistName, playButton);

        row.addEventListener("click", () => {
            playSong(song.id);
        });

        songList.appendChild(row);
    });

    if (typeof updateSongHighlight === "function") {
        updateSongHighlight();
    }

    console.log("Song list displayed:", filteredSongs.length);
}

// Search
searchInput.addEventListener("input", renderSongs);

// Initial display
renderSongs();
