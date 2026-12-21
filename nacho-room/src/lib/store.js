// Mutable scene state shared between GSAP (DOM side) and useFrame (3D side).
// GSAP tweens these numbers directly; components read them every frame.
// No React re-render is needed for animated values.
export const scene = {
  lights: 0,      // 0 = room dark (intro), 1 = fully lit
  door: 0,        // 0 = closed, 1 = open
  corridor: 1,    // corridor opacity/visibility factor
  build: 0,       // 0 → 1 progressive furniture appearance
  // 'high' on desktops; 'low' on phones/tablets (no AO, fewer small lights)
  quality: typeof window !== 'undefined' && (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900) ? 'low' : 'high',
  rgbMode: 'premium', // 'premium' | 'noche' | 'gaming'
}

// DOM callbacks the 3D scene can call (set by App).
export const ui = { select: null }

export const palette = {
  navy: '#13244f',
  graphite: '#2a2d34',
  ink: '#060912',
  electric: '#2f7bff',
  cyan: '#5cc8ff',
  frost: '#e6eeff',
}
