"use client";

import type { ComponentType } from "react";
import Film from "@/components/editorial/Film";
import type { Piece } from "@/content/projects";
import { AlgoBadge, AlgoFilters, AlgoLogo, AlgoSlogan, AlgoStrips, AlgoTitle } from "./algoreto/AlgoretoPieces";
import { AmcBoil, AmcDrawing, AmcLogo, AmcSheet, AmcType } from "./amc/AmcPieces";
import { AksumButton, AksumHero, AksumLogo, AksumMap, AksumPillars, AksumType } from "./aksum/AksumPieces";

/** Pieces rebuilt in code, by id. `frame` puts one inside a browser window. */
const LIVE: Record<string, { Component: ComponentType; frame?: boolean }> = {
  "aksum-hero": { Component: AksumHero, frame: true },
  "aksum-logo": { Component: AksumLogo },
  "aksum-button": { Component: AksumButton },
  "aksum-map": { Component: AksumMap },
  "aksum-pillars": { Component: AksumPillars },
  "aksum-type": { Component: AksumType },
  "amc-sheet": { Component: AmcSheet, frame: true },
  "amc-drawing": { Component: AmcDrawing },
  "amc-logo": { Component: AmcLogo },
  "amc-boil": { Component: AmcBoil },
  "amc-type": { Component: AmcType },
  "algoreto-strips": { Component: AlgoStrips, frame: true },
  "algoreto-title": { Component: AlgoTitle },
  "algoreto-badge": { Component: AlgoBadge },
  "algoreto-slogan": { Component: AlgoSlogan },
  "algoreto-logo": { Component: AlgoLogo },
  "algoreto-filters": { Component: AlgoFilters },
};

function Browser({ children }: { children: React.ReactNode }) {
  return (
    <div className="dv dv-desktop">
      <div className="dv-bar" aria-hidden="true"><i /><i /><i /></div>
      <div className="dv-screen">{children}</div>
    </div>
  );
}

function Phone({ children }: { children: React.ReactNode }) {
  return <div className="dv dv-phone"><div className="dv-screen">{children}</div></div>;
}

export default function PieceTile({ piece }: { piece: Piece }) {
  let body: React.ReactNode = null;
  let pad = false;
  if (piece.kind === "live") {
    const live = LIVE[piece.id];
    if (!live) return null;
    body = live.frame ? <Browser><live.Component /></Browser> : <live.Component />;
    pad = !!live.frame;
  } else if (piece.kind === "film") {
    body = <Film src={piece.src} poster={piece.poster} label={piece.alt} />;
  } else if (piece.kind === "image") {
    body = <img src={piece.src} alt={piece.alt} loading="lazy" />;
  } else if (piece.kind === "scroll") {
    const shot = <img className="dv-shot" src={piece.src} alt={piece.alt} loading="lazy" style={{ animationDuration: `${piece.seconds ?? 36}s` }} />;
    body = piece.device === "phone" ? <Phone>{shot}</Phone> : <Browser>{shot}</Browser>;
    pad = true;
  } else {
    body = (
      <ul className="pc-palette">
        {piece.colors.map(([name, hex]) => <li key={hex}><i style={{ background: hex }} /><span>{name}</span><span>{hex}</span></li>)}
      </ul>
    );
  }
  return (
    <figure className="pc" data-size={piece.size ?? "full"} data-kind={piece.kind} data-pad={pad || undefined}>
      <div className="pc-tile">{body}</div>
      <figcaption>{piece.caption}</figcaption>
    </figure>
  );
}
