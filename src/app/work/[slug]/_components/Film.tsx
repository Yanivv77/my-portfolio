import { getImageProps } from "next/image";

import type { Film as FilmData } from "@/lib/case-studies/schema";
import { hashedSrc } from "@/lib/media";

/**
 * A short upright film with speech, beside what it says. The browser's own
 * player, so it adds no script; `preload="none"` means only the poster loads
 * until someone presses play. English subtitles are on by default.
 */
export function Film({ film }: { film: FilmData }) {
  const { poster } = film;
  // `poster` takes one URL, so it gets the sharper of next/image's two sizes.
  const { props: posterImage } = getImageProps({
    src: hashedSrc(poster.src),
    width: poster.width / 2,
    height: poster.height / 2,
    alt: "",
    quality: 60,
  });
  return (
    <div className="film">
      <video
        className="film-video"
        width={poster.width}
        height={poster.height}
        poster={posterImage.src}
        controls
        playsInline
        preload="none"
        aria-label={film.title}
        aria-describedby="film-transcript"
      >
        <source src={film.mp4} type="video/mp4" />
        <track
          kind="subtitles"
          src={film.subtitles}
          srcLang="en"
          label="English"
          default
        />
      </video>
      <div>
        <h3 className="cs-subheading">{film.title}</h3>
        <p>{film.body}</p>
        <p className="film-note">{film.note}</p>
        <details className="transcript">
          <summary>What the film shows</summary>
          <ol id="film-transcript">
            {film.transcript.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </details>
      </div>
    </div>
  );
}
