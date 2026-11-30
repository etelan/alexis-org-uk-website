import { fireEvent, render, screen } from "@testing-library/react";
import { MusicControls } from "./music-controls";

describe("MusicControls", () => {
  test("shows the selected song, category, and inert controls", () => {
    render(
      <MusicControls
        songlist={["First song", "Second song"]}
        currentSongIndex={1}
        category="cd"
      />,
    );

    expect(screen.getByText("Second song")).toBeInTheDocument();
    expect(screen.getByText("CD")).toBeInTheDocument();
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    expect(screen.getByText("Second song")).toBeInTheDocument();
  });

  test("handles an empty or out-of-range selection", () => {
    render(<MusicControls songlist={[]} currentSongIndex={0} category="vinyl" />);

    expect(screen.getByText("No track selected")).toBeInTheDocument();
    expect(screen.getByText("0 / 0")).toBeInTheDocument();
  });
});
