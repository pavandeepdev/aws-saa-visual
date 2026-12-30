import type { ReactNode } from 'react'

/** Small drawings on a 48 x 48 field. Used in flow diagrams, scenes and the course map. */
const ART: Record<string, ReactNode> = {
  server: <><rect className="s-steel" x="8" y="3" width="32" height="42" rx="3" /><path className="s-ink" d="M12 8h24v8H12zM12 20h24v8H12zM12 32h24v8H12z" /><path className="s-window" d="M30 10h4v4h-4zM30 22h4v4h-4zM30 34h4v4h-4z" /></>,
  user: <><path className="s-shirt" d="M6 46c0-15 7-20 18-20s18 5 18 20z" /><circle className="s-skin" cx="24" cy="15" r="11" /><path className="s-ink" d="M13 14c0-8 4-12 11-12s11 4 11 12c-5-1-8-3-10-6-3 3-7 5-12 6z" /></>,
  users: <><path className="s-shirt" d="M1 44c0-13 5-17 13-17s13 4 13 17z" /><circle className="s-skin" cx="14" cy="18" r="8" /><path className="s-orange" d="M21 46c0-14 5-18 13-18s13 4 13 18z" /><circle className="s-skin" cx="34" cy="19" r="8" /><path className="s-ink" d="M6 17c0-6 3-9 8-9s8 3 8 9zM26 18c0-6 3-9 8-9s8 3 8 9z" /></>,
  thief: <><path className="s-ink" d="M6 46c0-15 7-20 18-20s18 5 18 20z" /><circle className="s-skin" cx="24" cy="16" r="11" /><path className="s-ink" d="M12 11c0-6 4-10 12-10s12 4 12 10zM13 13h22v7H13z" /><path className="s-paper" d="M17 15h5v3h-5zM26 15h5v3h-5z" /></>,
  database: <><path className="s-shirt" d="M6 10v28c0 4 8 7 18 7s18-3 18-7V10z" /><ellipse className="s-window" cx="24" cy="10" rx="18" ry="7" /><path className="s-wire" d="M6 20c0 4 8 7 18 7s18-3 18-7M6 30c0 4 8 7 18 7s18-3 18-7" /></>,
  bucket: <><path className="s-shirt" d="M5 12h38l-5 33H10z" /><ellipse className="s-window" cx="24" cy="12" rx="19" ry="6" /></>,
  disk: <><rect className="s-steel" x="7" y="4" width="34" height="40" rx="4" /><circle className="s-paper" cx="24" cy="19" r="11" /><circle className="s-ink" cx="24" cy="19" r="3" /><path className="s-ink" d="M12 36h16v4H12z" /><circle className="s-orange" cx="35" cy="38" r="3" /></>,
  file: <><path className="s-paper s-edge" d="M9 3h20l10 10v32H9z" /><path className="s-steel" d="M29 3v10h10z" /><path className="s-line" d="M15 22h18M15 29h18M15 36h12" /></>,
  folder: <path className="s-orange" d="M4 10h15l4 5h21v27H4z" />,
  queue: <><rect className="s-steel" x="1" y="30" width="46" height="8" rx="4" /><path className="s-orange" d="M3 15h12v14H3zM18 15h12v14H18zM33 15h12v14H33z" /><circle className="s-ink" cx="8" cy="42" r="3" /><circle className="s-ink" cx="24" cy="42" r="3" /><circle className="s-ink" cx="40" cy="42" r="3" /></>,
  topic: <><path className="s-orange" d="M6 18h10l20-12v36L16 30H6z" /><path className="s-ink" d="M10 30h7l3 13h-7z" /><path className="s-wire" d="M41 16c3 5 3 11 0 16" /></>,
  stream: <><path className="s-shirt" d="M1 9c8-6 15 6 23 0s15 6 23 0v8c-8 6-15-6-23 0S9 11 1 17z" /><path className="s-window" d="M1 22c8-6 15 6 23 0s15 6 23 0v8c-8 6-15-6-23 0S9 24 1 30z" /><path className="s-shirt" d="M1 35c8-6 15 6 23 0s15 6 23 0v8c-8 6-15-6-23 0S9 37 1 43z" /></>,
  function: <><rect className="s-orange" x="3" y="3" width="42" height="42" rx="6" /><path className="s-mark" d="M14 12h6l14 25h-4M22 21L13 37" /></>,
  container: <><rect className="s-orange" x="2" y="12" width="44" height="26" /><path className="s-mark s-fine" d="M9 16v18M16 16v18M23 16v18M30 16v18M37 16v18" /></>,
  balancer: <><rect className="s-ink" x="19" y="2" width="10" height="10" /><path className="s-wire" d="M24 12v10M24 22L8 34M24 22v12M24 22l16 12" /><path className="s-orange" d="M2 34h12v12H2zM18 34h12v12H18zM34 34h12v12H34z" /></>,
  cache: <><rect className="s-steel" x="4" y="8" width="40" height="32" rx="3" /><path className="s-orange" d="M27 4L13 27h9l-3 17 16-24h-10z" /></>,
  globe: <><circle className="s-shirt" cx="24" cy="24" r="21" /><path className="s-wire s-light" d="M3 24h42M24 3c-12 12-12 30 0 42M24 3c12 12 12 30 0 42M7 13h34M7 35h34" /></>,
  cloud: <path className="s-paper s-edge" d="M13 40C5 40 1 35 1 30s4-9 9-9c1-8 7-13 14-13s12 5 13 11c6 0 10 4 10 10s-4 11-10 11z" />,
  building: <><path className="s-ink" d="M3 46V20h13v26zM18 46V5h13v41zM33 46V14h12v32z" /><path className="s-window" d="M7 25h5v4H7zM7 33h5v4H7zM22 10h5v4h-5zM22 18h5v4h-5zM22 26h5v4h-5zM37 19h4v4h-4zM37 27h4v4h-4z" /></>,
  shop: <><path className="s-paper s-edge" d="M6 20h36v25H6z" /><path className="s-red" d="M2 20L7 5h34l5 15z" /><path className="s-paper" d="M13 20l2-15h6v15zM27 20V5h6l2 15z" /><path className="s-window" d="M10 25h14v11H10z" /><path className="s-ink" d="M29 25h9v20h-9z" /></>,
  phone: <><rect className="s-ink" x="12" y="2" width="24" height="44" rx="4" /><path className="s-window" d="M15 7h18v31H15z" /><circle className="s-paper" cx="24" cy="42" r="2" /></>,
  screen: <><rect className="s-ink" x="2" y="5" width="44" height="30" rx="3" /><path className="s-window" d="M6 9h36v22H6z" /><path className="s-ink" d="M19 35h10v6h7v4H12v-4h7z" /></>,
  lock: <><path className="s-ring" d="M14 22v-7c0-13 20-13 20 0v7" /><rect className="s-orange" x="8" y="21" width="32" height="24" rx="4" /><path className="s-ink" d="M21 29h6v9h-6z" /></>,
  key: <><circle className="s-key" cx="13" cy="24" r="9" /><path className="s-key" d="M22 24h24M38 24v9M45 24v9" /></>,
  badge: <><path className="s-cord" d="M13 1l11 14L35 1" /><rect className="s-orange" x="9" y="13" width="30" height="33" rx="4" /><path className="s-paper" d="M14 22h20v19H14z" /><path className="s-tick" d="M18 31l5 5 8-10" /></>,
  shield: <><path className="s-shirt" d="M24 2l19 7v13c0 12-8 20-19 24C13 42 5 34 5 22V9z" /><path className="s-mark s-light" d="M15 24l7 7 12-14" /></>,
  wall: <><path className="s-red" d="M2 8h44v34H2z" /><path className="s-mark s-light s-fine" d="M2 19h44M2 31h44M16 8v11M32 8v11M9 19v12M24 19v12M39 19v12M16 31v11M32 31v11" /></>,
  gate: <><path className="s-ink" d="M2 8h9v38H2zM37 8h9v38h-9z" /><path className="s-steel" d="M11 16h26v5H11zM11 34h26v5H11zM14 16h4v28h-4zM22 16h4v28h-4zM30 16h4v28h-4z" /></>,
  door: <><path className="s-ink" d="M8 2h32v44H8z" /><path className="s-orange" d="M12 6h24v40H12z" /><circle className="s-ink" cx="31" cy="27" r="3" /></>,
  bell: <><path className="s-orange" d="M8 37c4-4 4-9 4-17C12 11 17 6 24 6s12 5 12 14c0 8 0 13 4 17z" /><path className="s-ink" d="M22 2h4v5h-4zM18 40h12c0 8-12 8-12 0z" /></>,
  clock: <><circle className="s-paper s-edge" cx="24" cy="24" r="20" /><path className="s-mark" d="M24 11v13l9 6" /></>,
  gear: <><path className="s-steel" d="M20 2h8l1 6 5 2 5-4 6 6-4 5 2 5 5 1v8l-5 1-2 5 4 5-6 6-5-4-5 2-1 5h-8l-1-5-5-2-5 4-6-6 4-5-2-5-6-1v-8l6-1 2-5-4-5 6-6 5 4 5-2z" /><circle className="s-paper" cx="24" cy="25" r="8" /></>,
  chart: <><path className="s-shirt" d="M6 27h9v17H6zM33 16h9v28h-9z" /><path className="s-orange" d="M19 7h10v37H19z" /><path className="s-mark" d="M2 45h44" /></>,
  eye: <><path className="s-paper s-edge" d="M1 24C12 6 36 6 47 24 36 42 12 42 1 24z" /><circle className="s-shirt" cx="24" cy="24" r="10" /><circle className="s-ink" cx="24" cy="24" r="4" /></>,
  camera: <><path className="s-steel" d="M4 10l34 7-4 15-33-8z" /><circle className="s-ink" cx="11" cy="19" r="5" /><path className="s-ink" d="M27 31h6v9h13v6H27z" /></>,
  robot: <><path className="s-ink" d="M22 2h4v8h-4z" /><circle className="s-orange" cx="24" cy="4" r="4" /><rect className="s-steel" x="7" y="10" width="34" height="26" rx="5" /><circle className="s-orange" cx="17" cy="21" r="4" /><circle className="s-orange" cx="31" cy="21" r="4" /><path className="s-ink" d="M16 29h16v3H16zM14 38h20v8H14z" /></>,
  org: <><path className="s-wire" d="M24 14v12M8 34v-8h32v8M24 26v8" /><path className="s-orange" d="M16 2h16v12H16z" /><path className="s-shirt" d="M1 34h14v12H1zM17 34h14v12H17zM33 34h14v12H33z" /></>,
  truck: <><path className="s-orange" d="M1 12h28v24H1z" /><path className="s-steel" d="M30 19h9l8 9v8H30z" /><path className="s-window" d="M33 22h5l5 6H33z" /><circle className="s-ink" cx="11" cy="38" r="6" /><circle className="s-ink" cx="37" cy="38" r="6" /></>,
  signpost: <><path className="s-ink" d="M22 2h5v44h-5z" /><path className="s-orange" d="M8 6h30l7 6-7 6H8z" /><path className="s-paper s-edge" d="M40 22H11l-7 6 7 6h29z" /></>,
  mail: <><path className="s-paper s-edge" d="M3 9h42v30H3z" /><path className="s-mark s-fine" d="M3 10l21 17 21-17" /></>,
  box: <><path className="s-wood" d="M4 14h40v31H4z" /><path className="s-orange" d="M4 14l6-10h28l6 10z" /><path className="s-paper" d="M20 14h8v12h-8z" /></>,
  camerafilm: <><rect className="s-ink" x="3" y="8" width="42" height="32" rx="2" /><path className="s-window" d="M11 14h26v20H11z" /><path className="s-paper" d="M5 12h3v4H5zM5 20h3v4H5zM5 28h3v4H5zM40 12h3v4h-3zM40 20h3v4h-3zM40 28h3v4h-3z" /></>,
  fire: <><path className="s-red" d="M24 1c3 10 16 15 16 29 0 10-7 17-16 17S8 40 8 30c0-7 4-10 6-16 3 3 4 5 5 8 4-6 6-13 5-21z" /><path className="s-orange" d="M24 23c2 6 8 8 8 14 0 5-3 9-8 9s-8-4-8-9c0-5 6-8 8-14z" /></>,
  coin: <><circle className="s-orange" cx="24" cy="24" r="21" /><circle className="s-coinrim" cx="24" cy="24" r="16" /><path className="s-mark" d="M30 17c-3-4-12-3-12 2 0 6 12 3 12 9 0 6-10 6-13 1M24 11v26" /></>,
}

export type GlyphName = keyof typeof ART
export const glyphNames = Object.keys(ART)

/** Place a glyph in an SVG. x and y are its top left corner. */
export function Glyph({ name, x = 0, y = 0, size = 48 }: { name: string; x?: number; y?: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size / 48})`}>{ART[name] ?? ART.box}</g>
}
