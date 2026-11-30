import "./music-controls.css";

export type MusicCategory = "cassette" | "vinyl" | "cd";

export type MusicControlsProps = {
  songlist: string[];
  currentSongIndex: number;
  category: MusicCategory;
};

const categoryLabels: Record<MusicCategory, string> = {
  cassette: "Cassette",
  vinyl: "Vinyl",
  cd: "CD",
};

const controls = [
  { name: "Eject", image: "eject" },
  { name: "Play", image: "play" },
  { name: "Pause", image: "pause" },
  { name: "Next track", image: "next" },
];

export function MusicControls({
  songlist,
  currentSongIndex,
  category,
}: MusicControlsProps) {
  const hasSelectedSong =
    Number.isInteger(currentSongIndex) &&
    currentSongIndex >= 0 &&
    currentSongIndex < songlist.length;
  const currentSong = hasSelectedSong
    ? songlist[currentSongIndex]
    : undefined;

  return (
    <section
      className="music-controls"
      data-category={category}
      aria-label={`${categoryLabels[category]} music controls`}
    >
      <div className="music-controls__track" aria-live="polite">
        <span className="music-controls__category">
          {categoryLabels[category]}
        </span>
        <span className="music-controls__song">
          {currentSong ?? "No track selected"}
        </span>
        <span className="music-controls__position">
          {hasSelectedSong
            ? `${currentSongIndex + 1} / ${songlist.length}`
            : `0 / ${songlist.length}`}
        </span>
      </div>
      <div className="music-controls__buttons">
        {controls.map(({ name, image }) => (
          <button
            className="music-controls__button"
            key={name}
            type="button"
            aria-label={name}
          >
            <img src={`/images/music-controls/${image}.png`} alt="" />
          </button>
        ))}
      </div>
    </section>
  );
}
