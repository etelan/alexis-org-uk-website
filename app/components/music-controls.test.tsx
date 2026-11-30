import { fireEvent, render, screen } from "@testing-library/react";
import { MusicControls } from "./music-controls";

describe("MusicControls", () => {
  test("shows icon controls without track text", () => {
    render(
      <MusicControls
        songlist={["First song", "Second song"]}
        currentSongIndex={1}
        category="cd"
      />,
    );

    expect(screen.queryByText("Second song")).not.toBeInTheDocument();
    expect(screen.queryByText("CD")).not.toBeInTheDocument();
    expect(screen.queryByText("2 / 2")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    expect(screen.getAllByRole("button")).toHaveLength(4);
  });

  test("retains the category as non-visible component metadata", () => {
    render(<MusicControls songlist={[]} currentSongIndex={0} category="vinyl" />);

    expect(screen.getByRole("region", { name: "Vinyl music controls" })).toHaveAttribute(
      "data-category",
      "vinyl",
    );
  });
});
