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
  category,
}: MusicControlsProps) {
  return (
    <section
      className="music-controls"
      data-category={category}
      aria-label={`${categoryLabels[category]} music controls`}
    >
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
