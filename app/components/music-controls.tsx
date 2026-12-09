import "./music-controls.css";

export default function MusicControls(songList: string[], currentSong: string, setCurrentSong: (song: string) => void, category: string = "cassette") {
  const buttonOrder = ["play", "eject", "next", "pause"];

  return (
    <div className="music-controls">
        <div className="button-row">
          {buttonOrder.map((button) => (
            <button className="music-controls-button" onClick={() => setCurrentSong(songList[0])} aria-label={button} key={button}>
              <img src={`images/music-controls/${button}.png`} alt="" />
            </button>
          ))}
        </div>
    </div>
  )
}