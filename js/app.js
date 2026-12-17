
const TOTAL_SONGS = 20;

// Vibe Music song list
const songNames = [
    "Arz Kiya Hai",
    "Banjaare",
    "Barsaat",
    "Yeh Dil Deewana",
    "Tere Liye",
    "Party All Night",
    "One Bottle Down",
    "Kalyani",
    "Dilruba Dilnasheen",
    "Pavazha Malli",
    "Haseen",
    "Love Dose",
    "Blue Eyes",
    "Dheere Dheere Se",
    "For A Reason",
    "Jugraafiya",
    "Naam Chale",
    "Jo Tere Sang",
    "Desi Kalakaar",
    "Sunflower"
];

// Create music tracks
const musicTracks = Array.from({ length: TOTAL_SONGS }, (_, index) => ({
    id: index + 1,
    title: songNames[index],
    artist: "Unknown Artist",
    file: `assets/songs/song${index < 9 ? index + 1 : index + 2}.mp3`,
    icon: "♫",
    color: [
        "#ff6b6b",
        "#6c5ce7",
        "#00b894",
        "#0984e3",
        "#e17055",
        "#fd79a8",
        "#a29bfe",
        "#00cec9"
    ][index % 8]
}));

// Get HTML elements
const songList = document.getElementById("songList");
const songCount = document.getElementById("songCount");

// Update song count
if (songCount) {
    songCount.textContent = `${TOTAL_SONGS} Tracks`;
}

// Display songs
function displaySongs(songs) {

    if (!songList) return;

    songList.innerHTML = "";

    songs.forEach((song) => {

        const songRow = document.createElement("div");
        songRow.className = "song-row";

        // Song row design matching style.css
        songRow.innerHTML = `
            <span class="song-number">${song.id}</span>

            <div class="song-info">
                <div class="song-cover"
                     style="background: ${song.color}">
                    ${song.icon}
                </div>

                <div>
                    <h3>${song.title}</h3>
                    <p>${song.artist}</p>
                </div>
            </div>

            <span class="song-artist">${song.artist}</span>

            <button class="row-play"
                    aria-label="Play ${song.title}">
                ▶
            </button>
        `;

        // Play selected song
        songRow.addEventListener("click", () => {
            playSong(song.id);
        });

        songList.appendChild(songRow);
    });
}

// Load all songs
displaySongs(musicTracks);
