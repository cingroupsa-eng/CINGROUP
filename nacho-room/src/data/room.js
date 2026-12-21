// Room layout in metres. Origin = floor centre. +x = right, +z = towards the entrance door.
// The PLACARD position is fixed in real life: if it differs from the real room,
// change ONLY `placard` here and everything else (hotspot, camera preset) follows.
export const ROOM = { w: 3.5, d: 3.8, h: 2.6 }

const hx = ROOM.w / 2
const hz = ROOM.d / 2

export const LAYOUT = {
  // Entrance door in the front wall (z = +hz)
  door: { x0: 0.5, x1: 1.4, h: 2.05 },
  // Built-in wardrobe — right wall, back half. FIXED, cannot move.
  placard: { x: hx - 0.3, z0: -hz, z1: -0.05, depth: 0.6, h: 2.45 },
  // L-shaped corner desk — back-left corner (main run along navy back wall)
  desk: { main: { x0: -hx, x1: 0.45, depth: 0.62 }, ret: { z0: -hz + 0.62, z1: -0.95, depth: 0.5 }, top: 0.75 },
  // Bed (1.20 × 1.95 m mattress) — relocated against the left wall, headboard on the front wall.
  // z1 = face of the upholstered headboard wall panel.
  bed: { x0: -hx + 0.06, w: 1.26, len: 2.04, z1: hz - 0.09 },
  // Window with curtains — right wall, between the placard and the front corner (assumed).
  window: { z0: 0.25, z1: 1.45, y0: 0.9, y1: 2.15 },
}

// Camera presets for the zone buttons and hotspots.
export const VIEWS = {
  general: { label: 'Vista general', pos: [3.9, 4.3, 5.2], target: [0, 0.9, 0] },
  gamer: { label: 'Zona gamer', pos: [0.1, 1.55, 0.6], target: [-0.75, 0.95, -1.7] },
  setup: { label: 'Setup de cerca', pos: [-0.3, 1.36, -1.02], target: [-0.72, 1.02, -1.86] },
  rest: { label: 'Zona de descanso', pos: [0.95, 1.55, -0.75], target: [-1.05, 0.62, 1.05] },
  bed: { label: 'Cama', pos: [0.25, 1.15, 0.15], target: [-1.1, 0.6, 1.5] },
  placard: { label: 'Placard', pos: [-0.85, 1.55, 0.85], target: [1.45, 1.1, -0.95] },
}

export const ENTRY = {
  start: { pos: [0.95, 1.62, 8.2], target: [0.95, 1.25, 1.9] },
  atDoor: { pos: [0.95, 1.6, 3.1], target: [0.95, 1.3, 1.9] },
  inside: { pos: [0.9, 1.62, 1.35], target: [-0.4, 1.15, -1.2] },
}
