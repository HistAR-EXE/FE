import * as T from 'three'
import type { Kit } from '../../time-portal/tunnel3d/kit'
import { canvasTexture } from './r2Assets'

/** Original printed surfaces for the interpretive meeting room. */
export function meetingPrints(kit: Kit) {
  function print(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
    const map = kit.track(canvasTexture(width * 2, height * 2, c => { c.scale(2, 2); draw(c) }))
    return kit.track(new T.MeshStandardMaterial({ map, roughness: .96 }))
  }

  const map = print(896, 472, c => {
    c.fillStyle = '#d1c09c'
    c.fillRect(0, 0, 896, 472)
    c.save()
    c.strokeStyle = '#ac9f82'
    c.lineWidth = 1
    for (let x = 20; x < 880; x += 44) {
      c.beginPath(); c.moveTo(x, 65); c.lineTo(x, 441); c.stroke()
    }
    for (let y = 65; y < 450; y += 44) {
      c.beginPath(); c.moveTo(20, y); c.lineTo(876, y); c.stroke()
    }
    // Patchwork field marks and the river are drawn by hand as a regional sketch.
    for (let i = 0; i < 72; i++) {
      const x = 35 + (i * 139) % 740, y = 78 + (i * 71) % 310
      c.save(); c.translate(x, y); c.rotate(Math.sin(i * 1.7) * .8)
      c.strokeStyle = '#93916b'
      for (let j = 0; j < 5; j++) {
        c.beginPath(); c.moveTo(j * 4, 0); c.lineTo(j * 4 - 5, 13); c.stroke()
      }
      c.restore()
    }
    c.beginPath(); c.moveTo(452, 65)
    c.bezierCurveTo(347, 134, 643, 101, 532, 197)
    c.bezierCurveTo(438, 266, 738, 248, 661, 343)
    c.bezierCurveTo(624, 397, 796, 374, 829, 441)
    c.strokeStyle = '#657f80'; c.lineWidth = 9; c.stroke()
    c.fillStyle = '#413f35'; c.font = '500 25px Arial'
    c.fillText('Sông Sài Gòn', 620, 226)
    c.font = '26px Arial'; c.fillText('Bến Dược', 285, 147); c.fillText('Củ Chi', 393, 314)
    c.strokeStyle = '#6b604d'; c.lineWidth = 2; c.strokeRect(14, 13, 868, 445)
    c.font = 'bold 28px Arial'; c.fillText('CỦ CHI  ·  LƯỢC ĐỒ ĐỊA DANH', 36, 50)
    c.restore()
  })
  const roster = print(480, 300, c => {
    c.fillStyle = '#d7c6a1'; c.fillRect(0, 0, 480, 300)
    c.fillStyle = '#433d34'; c.font = 'bold 28px Arial'; c.fillText('SỔ PHÂN CÔNG', 27, 47)
    c.font = '500 25px Arial'
    for (const [i, line] of ['Bếp  ·  chia phần ăn', 'Quân y  ·  giặt khăn', 'Nước  ·  chuyển về bếp'].entries()) {
      const y = 108 + i * 64
      c.fillText(line, 29, y); c.fillRect(26, y + 10, 420, 1)
    }
  })
  const banner = print(1024, 90, c => {
    c.fillStyle = '#79352c'; c.fillRect(0, 0, 1024, 90)
    c.fillStyle = '#efcf83'; c.font = 'bold 43px Arial'; c.textAlign = 'center'
    c.fillText('KHÔNG CÓ GÌ QUÝ HƠN ĐỘC LẬP, TỰ DO', 512, 60)
  })
  const dial = print(640, 270, c => {
    c.fillStyle = '#353e35'; c.fillRect(0, 0, 640, 270)
    c.fillStyle = '#c0b08b'; c.fillRect(252, 32, 344, 97)
    c.fillStyle = '#484438'
    for (let i = 0; i < 48; i++) c.fillRect(262 + i * 6.7, 50, 2, i % 5 === 0 ? 37 : 17)
    c.fillStyle = '#87482e'; c.fillRect(416, 37, 4, 85)
    c.strokeStyle = '#222820'; c.lineWidth = 6
    for (let i = 0; i < 18; i++) {
      c.beginPath(); c.moveTo(26, 31 + i * 12); c.lineTo(209, 31 + i * 12); c.stroke()
    }
    c.fillStyle = '#cec5af'; c.font = '18px serif'; c.fillText('ÂM LƯỢNG', 261, 168); c.fillText('DÒ SÓNG', 483, 168)
  })
  const log = print(400, 260, c => {
    c.fillStyle = '#cdbd99'; c.fillRect(0, 0, 400, 260)
    c.fillStyle = '#453e32'; c.font = 'bold 30px Arial'; c.fillText('SỔ TRỰC TIN', 22, 47)
    c.font = 'italic 20px Arial'; c.fillText('Giờ nghe', 20, 90); c.fillText('Ghi nhận', 144, 90)
    c.fillRect(125, 66, 1, 176)
    for (let y = 102; y < 249; y += 31) c.fillRect(18, y, 362, 1)
  })
  return { map, banner, roster, dial, log }
}
