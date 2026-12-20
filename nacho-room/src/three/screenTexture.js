import * as THREE from 'three'

// Monitor wallpaper drawn on a canvas: synth horizon + NACHO wordmark.
export function makeScreenTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 576
  const g = c.getContext('2d')
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace

  const draw = () => {
    const bg = g.createLinearGradient(0, 0, 0, 576)
    bg.addColorStop(0, '#030616')
    bg.addColorStop(0.55, '#0c1d56')
    bg.addColorStop(1, '#020409')
    g.fillStyle = bg
    g.fillRect(0, 0, 1024, 576)
    // sun
    const sun = g.createRadialGradient(512, 300, 10, 512, 300, 170)
    sun.addColorStop(0, 'rgba(92,200,255,0.95)')
    sun.addColorStop(0.5, 'rgba(47,123,255,0.45)')
    sun.addColorStop(1, 'rgba(47,123,255,0)')
    g.fillStyle = sun
    g.fillRect(0, 0, 1024, 576)
    // perspective grid
    g.strokeStyle = 'rgba(92,170,255,0.55)'
    g.lineWidth = 2
    for (let i = 0; i <= 14; i++) {
      const y = 330 + Math.pow(i / 14, 2) * 246
      g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke()
    }
    for (let i = -12; i <= 12; i++) {
      g.beginPath(); g.moveTo(512 + i * 12, 330); g.lineTo(512 + i * 110, 576); g.stroke()
    }
    // wordmark
    g.fillStyle = '#e6eeff'
    g.font = '700 120px "Chakra Petch", sans-serif'
    g.textAlign = 'center'
    g.shadowColor = '#2f7bff'
    g.shadowBlur = 30
    g.fillText('NACHO', 512, 220)
    g.shadowBlur = 0
    g.font = '500 26px "Chakra Petch", sans-serif'
    g.fillStyle = 'rgba(200,220,255,0.8)'
    g.fillText('PRESS START', 512, 270)
    // HUD corners
    g.fillStyle = 'rgba(230,238,255,0.7)'
    g.font = '500 20px "Chakra Petch", sans-serif'
    g.textAlign = 'left'
    g.fillText('LVL 99', 36, 44)
    g.textAlign = 'right'
    g.fillText('144 Hz', 988, 44)
    tex.needsUpdate = true
  }
  draw()
  if (document.fonts) document.fonts.load('700 120px "Chakra Petch"').then(draw).catch(() => {})
  return tex
}
