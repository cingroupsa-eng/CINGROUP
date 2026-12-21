// Line illustrations shown while a product has no photo.
const P = {
  pc: <><rect x="15" y="6" width="18" height="36" rx="2" /><circle cx="24" cy="15" r="4" /><circle cx="24" cy="25" r="4" /><circle cx="24" cy="35" r="3" /></>,
  monitor: <><rect x="5" y="9" width="38" height="23" rx="2" /><path d="M24 32v7M16 40h16" /><path d="M10 27l9-8 6 5 5-4 8 7" /></>,
  arm: <><rect x="20" y="6" width="22" height="14" rx="1.5" /><path d="M10 42V32l12-8 4-4M6 42h10" /><circle cx="10" cy="32" r="2" /><circle cx="22" cy="24" r="2" /></>,
  keyboard: <><rect x="4" y="15" width="40" height="18" rx="2.5" /><path d="M9 21h2M14 21h2M19 21h2M24 21h2M29 21h2M34 21h2M39 21h1M9 26h2M14 26h20M38 26h2" /></>,
  mouse: <><rect x="15" y="8" width="18" height="32" rx="9" /><path d="M24 8v10M15 18h18" /></>,
  pad: <><rect x="4" y="14" width="40" height="22" rx="3" /><path d="M8 32h32" /><rect x="30" y="18" width="8" height="11" rx="4" /></>,
  headset: <><path d="M9 30v-6a15 15 0 0 1 30 0v6" /><rect x="6" y="28" width="8" height="12" rx="3" /><rect x="34" y="28" width="8" height="12" rx="3" /></>,
  console: <><path d="M17 42V10q0-4 4-4h0v36z" /><path d="M31 42V10q0-4-4-4v36z" /><rect x="21" y="8" width="6" height="34" /><path d="M13 42h22" /></>,
  cable: <><path d="M6 14c10 0 8 20 18 20s8-20 18-20" /><path d="M6 24c10 0 8 10 18 10s8-10 18-10" /><rect x="18" y="30" width="12" height="8" rx="2" /></>,
  controller: <><path d="M14 18h20a8 8 0 0 1 8 8l1 7a4 4 0 0 1-7 3l-4-5H16l-4 5a4 4 0 0 1-7-3l1-7a8 8 0 0 1 8-8z" /><path d="M15 24v6M12 27h6" /><circle cx="32" cy="25" r="1.2" /><circle cx="35" cy="28" r="1.2" /></>,
  desk: <><path d="M4 18h40M4 18v24M44 18v24M30 18v24M30 28h14" /><path d="M10 18v-8h14v8M17 10v-3" /></>,
  chair: <><path d="M16 6h16v20H16z" /><path d="M12 28h24M24 28v8M14 42l10-6 10 6M12 22v6M36 22v6" /></>,
  shelf: <><path d="M6 16h36M6 32h36" /><rect x="10" y="8" width="5" height="8" /><circle cx="34" cy="12" r="4" /><path d="M14 24l4-4 4 4v8h-8zM28 32v-8h8v8" /></>,
  cabinet: <><rect x="8" y="14" width="32" height="26" rx="1.5" /><path d="M24 14v26M20 27h1M27 27h1" /><rect x="18" y="4" width="12" height="10" rx="1" /></>,
  ceiling: <><path d="M24 4v8" /><path d="M14 18l10-6 10 6v12l-10 6-10-6z" /><path d="M14 18l10 6 10-6M24 24v12" /></>,
  bulb: <><path d="M17 28a11 11 0 1 1 14 0v4H17z" /><path d="M18 37h12M20 42h8" /><path d="M24 2v-0M6 18H3M45 18h-3M10 6l2 2M38 6l-2 2" /></>,
  strip: <><path d="M4 30c8-10 14 6 22-4s12-8 18-6" /><circle cx="9" cy="25" r="1.4" /><circle cx="17" cy="26" r="1.4" /><circle cx="26" cy="26" r="1.4" /><circle cx="35" cy="20" r="1.4" /></>,
  lamp: <><path d="M18 40h12M24 40V22" /><rect x="19" y="8" width="10" height="14" rx="5" /><path d="M12 15h3M33 15h3M14 7l2 2M34 7l-2 2" /></>,
  rug: <><rect x="6" y="12" width="36" height="24" rx="2" /><rect x="11" y="17" width="26" height="14" rx="1" /><path d="M6 15H3M6 20H3M6 25H3M6 30H3M42 15h3M42 20h3M42 25h3M42 30h3" /></>,
  frame: <><rect x="4" y="12" width="40" height="24" rx="2" /><path d="M10 28l4-7 4 7z" /><circle cx="20" cy="24" r="3" transform="translate(2 0)" /><path d="M28 21l5 6M33 21l-5 6" /><rect x="36" y="21" width="5" height="6" transform="translate(-1 0)" /></>,
  sign: <><rect x="4" y="14" width="40" height="20" rx="4" /><path d="M10 20h5v8h-5v-4h3M20 28l3-8 3 8M21 26h4M30 28v-8l3 4 3-4v8" /><path d="M16 14l8-8 8 8" /></>,
  figure: <><circle cx="24" cy="11" r="5" /><path d="M16 42l3-16h10l3 16M19 26l-5 7M29 26l5 7" /><path d="M12 42h24" /></>,
  plant: <><path d="M16 30h16l-2 12H18z" /><path d="M24 30V14M24 22c-8 0-10-8-10-8s8-2 10 8M24 18c6 0 9-8 9-8s-8-1-9 8" /></>,
  pillow: <><path d="M8 14q16-6 32 0q-4 10 0 20q-16 6-32 0q4-10 0-20z" /><path d="M14 20q10 4 20 0" /></>,
  bed: <><path d="M4 38V14M44 38V26M4 26h40M4 32h40" /><rect x="8" y="19" width="12" height="7" rx="2" /></>,
  paint: <><rect x="10" y="16" width="28" height="26" rx="2" /><path d="M10 22h28M14 16q10-12 20 0" /><path d="M20 30h8" /></>,
  slats: <><path d="M8 6v36M15 6v36M22 6v36M29 6v36M36 6v36M43 6v36" /></>,
  curtain: <><path d="M6 6h36" /><path d="M9 6c2 8-2 14 0 22s-1 10 1 14M15 6c2 8-2 14 0 22s-1 10 1 14" /><path d="M39 6c-2 8 2 14 0 22s1 10-1 14M33 6c-2 8 2 14 0 22s1 10-1 14" /></>,
  gift: <><rect x="7" y="18" width="34" height="24" rx="2" /><path d="M5 12h38v6H5zM24 12v30" /><path d="M24 12c-4-8-12-8-12-3s8 3 12 3c4 0 12 2 12-3s-8-5-12 3" /></>,
}

const SWATCH = { 'paint-navy': '#13244f', 'paint-graphite': '#3a3d45', 'paint-white': '#f1f2f5' }

export default function ProductArt({ icon }) {
  const swatch = SWATCH[icon]
  return (
    <div className="art" aria-hidden>
      {swatch ? (
        <div className="art-swatch" style={{ '--sw': swatch }}>
          <span />
        </div>
      ) : (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          {P[icon] ?? P.gift}
        </svg>
      )}
    </div>
  )
}
