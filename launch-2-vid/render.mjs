import * as THREE from 'three'
import { createCanvas, loadImage, GlobalFonts, Path2D } from '@napi-rs/canvas'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const [width = 3836, ...stills] = process.argv.slice(2).map(Number)
const height = width === 3836 ? 2158 : Math.round((width * 9) / 32) * 2
const canvas = createCanvas(width, height),
  c = canvas.getContext('2d')
const camera = new THREE.OrthographicCamera(0, 1440, 0, 810, 0.1, 4000)
camera.position.z = 1600
camera.updateMatrixWorld()
const screen = new THREE.Matrix4().makeScale(width / 2, -height / 2, 1).setPosition(width / 2, height / 2, 0)
screen.multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse)
const scene = new THREE.Scene()
const atlas = {
  portfolio: [4, 3],
  coffee: [3, 2],
  packs: [4, 2],
  strips: [1, 3],
  covers: [2, 1],
  prints: [3, 3],
  fashion: [3, 3],
}
const images = {}
for (const file of readdirSync('assets').filter((f) => /\.(png|jpg)$/.test(f))) {
  images[file.split('.')[0]] = await loadImage(`assets/${file}`)
}
for (const [key, family, weight] of [
  ['sans', 'inter', 600],
  ['bold', 'inter', 700],
  ['plain', 'inter', 400],
  ['dm', 'dm-sans', 600],
  ['book', 'bodoni-moda', 500],
  ['light', 'dm-sans', 400],
]) {
  if (
    !GlobalFonts.registerFromPath(
      `node_modules/@fontsource/${family}/files/${family}-latin-${weight}-normal.woff`,
      key,
    )
  )
    throw Error(family)
}
const markers = JSON.parse(readFileSync('assets/handles.json'))
const guides = process.env.GUIDES !== '0'
const paper = '#f1e9dc',
  linen = '#ebe7df',
  dark = '#171216',
  white = '#fdfbfd',
  blue = '#86a6db',
  wine = '#571325',
  pink = '#f47ac0',
  cream = '#fdf8ec',
  orange = '#f55f2a'
const palette = ['#d50046', '#dc8d33', '#f7ca17', '#d1f814', '#44f628', '#1ff6eb', '#3154cd', '#d900de']
let f, root
function layer(x, y, draw, sx = 1, sy = sx, angle = 0, opacity = 1, clip = null) {
  const node = new THREE.Group()
  node.position.set(x, y, 0)
  node.scale.set(sx, sy, 1)
  node.rotation.z = angle
  node.userData = { draw, opacity, clip }
  root.add(node)
  return node
}
function group(x, y, build, s = 1, clip = null) {
  const parent = root
  root = layer(x, y, null, s, s, 0, 1, clip)
  build()
  root = parent
}
function render(node) {
  c.save()
  const { draw, opacity, clip } = node.userData
  const [a, b, , , d, e, , , , , , , x, y] = new THREE.Matrix4().multiplyMatrices(
    screen,
    node.matrixWorld,
  ).elements
  c.setTransform(a, b, d, e, x, y)
  c.globalAlpha *= opacity
  if (clip) {
    c.beginPath()
    c.rect(...clip)
    c.clip()
  }
  if (draw) draw()
  node.children.forEach(render)
  c.restore()
}
function rect(x, y, w, h, col, r = 0) {
  c.fillStyle = col
  if (!r) c.fillRect(x, y, w, h)
  else {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
}
function line(col, l, ...pts) {
  c.beginPath()
  c.moveTo(pts[0], pts[1])
  for (let j = 2; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1])
  c.lineWidth = l
  c.strokeStyle = col
  c.stroke()
}
function border(x, y, w, h, col, l = 1) {
  c.lineWidth = l
  c.strokeStyle = col
  c.strokeRect(x, y, w, h)
}
function dot(x, y, r, col, stroke = 0) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  if (stroke) {
    c.strokeStyle = col
    c.lineWidth = stroke
    c.stroke()
  } else {
    c.fillStyle = col
    c.fill()
  }
}
function text(str, x, y, size, color = '#111', font = 'sans', w = 0, align = 'left', spacing = 0) {
  if (!str) return 0
  c.save()
  c.fillStyle = color
  c.font = `${size}px ${font}`
  c.letterSpacing = `${spacing}px`
  const m = c.measureText(str).width
  c.translate(x, y)
  c.scale(w ? w / m : 1, 1)
  c.textAlign = align
  c.fillText(str, 0, 0)
  c.restore()
  return w || m
}
function pic(name, i, x, y, w, h, crop = 0) {
  const img = images[name],
    [nx, ny] = atlas[name] || [1, 1],
    a = img.width / nx,
    b = img.height / ny
  let u = a * (i % nx),
    v = b * Math.floor(i / nx),
    sw = a,
    sh = b
  if (crop && w / h > a / b) {
    sh = (a * h) / w
    v += (b - sh) * crop
  } else if (crop) {
    sw = (b * w) / h
    u += (a - sw) * crop
  }
  const p = atlas[name] ? 3 : 0
  c.drawImage(img, u + p, v + p, sw - 2 * p, sh - 2 * p, x, y, w, h)
}
function photo(i, x, y, w, h, fit = 0) {
  pic(i >= 12 ? 'fashion' : 'portfolio', i >= 12 ? i - 12 : i, x, y, w, h, fit)
}
const mix = (a, b, u) => a + (b - a) * u
const range = (a, b, t = f) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1)
function key(pts, linear = false, at = f) {
  let i = 0
  while (i + 2 < pts.length && at >= pts[i + 2]) i += 2
  if (!linear || i + 2 >= pts.length) return pts[i + 1]
  return mix(pts[i + 1], pts[i + 3], range(pts[i], pts[i + 2], at))
}
function pointer(x, y, s = 1) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  c.beginPath()
  c.moveTo(0, 0)
  for (const p of [
    [0, 26],
    [6, 20],
    [11, 31],
    [16, 28],
    [11, 18],
    [20, 18],
    [0, 0],
  ])
    c.lineTo(...p)
  c.lineWidth = 1.3
  c.strokeStyle = '#fff'
  c.stroke()
  c.fillStyle = '#080808'
  c.fill()
  c.restore()
}
function mic(x, y, k) {
  rect(x - 5, y - 11, 10, 15, k, 5)
  c.beginPath()
  c.arc(x, y - 3, 7.5, 0, Math.PI)
  c.strokeStyle = k
  c.lineWidth = 2
  c.stroke()
  line(k, 2, x, y + 4, x, y + 10)
  line(k, 2, x - 5, y + 10, x + 5, y + 10)
}
function search(x, y, r, k) {
  dot(x, y, r, k, r * 0.25)
  line(k, r * 0.32, x + r * 0.68, y + r * 0.68, x + r * 1.53, y + r * 1.53)
}
function arrow(x, y, k, s = 1) {
  line(k, 2 * s, x - 6 * s, y - 6 * s, x + 6 * s, y - 6 * s, x + 6 * s, y + 6 * s)
  line(k, 2 * s, x - 7 * s, y + 7 * s, x + 6 * s, y - 6 * s)
}
function pivot(x, y, color = '#d90052', size = 5) {
  line(color, 0.9, x - size, y, x, y - size, x + size, y, x, y + size, x - size, y)
  dot(x, y, 2, color, 0.7)
}
function handles() {
  if (!guides || (f >= 16 && f < 20)) return
  for (const [x, y, k] of markers[f]) {
    const z = f >= 615 && f < 643 ? 4 : 6
    rect(x - z / 2, y - z / 2, z, z, palette[k])
    border(x - z / 2, y - z / 2, z, z, '#17132470', 0.55)
  }
  function anchor(x, y, arm = true) {
    const col = '#be034b'
    border(x - 37.5, y - 37.5, 75, 75, col, 1)
    for (const a of [-38, 0, 38]) for (const b of [-38, 0, 38]) if (a || b) rect(x + a - 3, y + b - 3, 6, 6, col)
    pivot(x, y, '#c8517a', 6)
    if (arm) {
      line('#22f4c7', 1, x, y, x, y + 77)
      rect(x - 3, y + 72, 6, 6, '#00eabc')
      pivot(x, y, '#15c7bd', 4)
    }
  }
  if (f >= 559 && f < 587) c.globalAlpha = 0.32
  anchor(720.5, 405.5)
  c.globalAlpha = 1
  if (f < 30) anchor(720, 730 - key([0, 0, 23, 2, 24, 3, 25, 5, 26, 7, 27, 10, 28, 13, 29, 18]), false)
  if (f >= 51 && f < 74) {
    const off = shopOffset()
    anchor(740, 558 + off, false)
    for (let i = 0; i < 4; i++)
      if (f >= [51, 55, 58, 62][i]) {
        const x = 331 + 206 * i
        for (const a of [0, 100, 200])
          for (const b of [0, 132, 265])
            if (a !== 100 || b !== 132) rect(x + a - 3, 423 + off + b, 6, 6, palette[6])
        pivot(x + 100, 558 + off, '#456cd0')
      }
    if (f >= 62)
      for (const x of [334, 367, 400, 415, 460, 506, 1069, 1102, 1135]) rect(x - 3, 405 + off, 6, 13, palette[0])
  }
  if (f >= 167 && f < 315) anchor(f < 184 ? 1151 : 1183, 111, false)
  if (f >= 74 && f < 155) {
    border(689, 403, 75, 75, '#bb0b4c99')
    const dx = key([74, -20, 76, -14, 78, -9, 80, -7, 84, -2, 90, 0], true)
    for (const [x, y, w, h, k] of [
      [379, 496, 14, 14, 6],
      [1076, 495, 46, 44, 5],
      [1076, 495, 21, 21, 6],
    ]) {
      for (const a of [-1, 0, 1])
        for (const b of [-1, 0, 1])
          if (a || b) rect(x + dx + (a * w) / 2 - 3, y + (b * h) / 2 - 3, 6, 6, palette[k])
    }
  }
  if (f >= 442 || (f >= 74 && f < 335))
    for (const x of [0, 720, 1440])
      for (const y of [0, 406, 810]) if (x !== 720 || y !== 406) rect(x - 2.8, y - 2.8, 5.6, 5.6, '#bc0547')
}
function community() {
  const shift = key([0, 0, 23, 2, 24, 3, 25, 5, 26, 7, 27, 10, 28, 13, 29, 18])
  group(
    0,
    -shift,
    () => {
      layer(0, 0, () => {
        rect(260, 90, 920, 680, blue)
        pic('strips', 1, 260, 90, 920, 55)
        rect(260, 145, 920, 25, white)
        text('Run Together', 266, 161, 11.8, wine, 'dm', 77)
        text('Casual city Runs Built Around Community and Conversation', 412, 163, 11.6, wine, 'dm', 342)
        text('Train Together Purposeful Track Sessions Focused On Speed', 792, 163, 11.6, wine, 'dm', 351)
        arrow(1155, 158, wine, 0.5)
        ;['OUR', 'COMMUNITY', '2026'].forEach((s, i) =>
          text(s, [403, 320, 410][i], 238 + i * 52, 48, white, 'dm', [104, 305, 120][i]),
        )
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6
          line(white, 3.6, 382, 327, 382 + 16 * Math.cos(a), 327 + 16 * Math.sin(a))
        }
        ;['(619) 555-0184', 'Runpoint@info.com', '©Runningclub'].forEach((s, i) =>
          text(s, 885, 258 + 28 * i, 26, white, 'dm', [204, 260, 183][i]),
        )
        ;[
          'We are more than a running club, Run Point is a growing',
          'community built around movement, shared experiences,',
          'and the neighborhoods we',
        ].forEach((s, i) => text(s, 323, 656 + i * 21, 19, white, 'light', [522, 522, 250][i]))
        c.beginPath()
        c.ellipse(1066, 671, 54, 24, 0, 0, Math.PI * 2)
        c.fillStyle = '#fff296'
        c.fill()
        c.strokeStyle = wine
        c.lineWidth = 0.8
        c.stroke()
        text('join us', 1031, 679, 28, wine, 'book', 70)
        line(wine, 0.9, 1031, 681, 1101, 681)
      })
      layer(0, 0, () => {
        for (const x of [-221, 411, 1043]) if (x < 1043 || f >= 23) pic('gallop', 0, x, 356, 632, 169)
      })
    },
    1,
    [260, 90 + shift, 920, 631],
  )
}
function exhibitions() {
  layer(0, 0, () => {
    rect(262, 90, 918, 629, '#f1f1f1')
    text('Archive', 280, key([30, 325, 34, 321, 38, 309, 42, 297, 50, 278], true), 213, '#f5e3ed', 'bold', 894)
    text('ZOÈ STARK', 287, 120, 12, pink, 'bold', 67)
    text('PHOTO       VIDEO      INDEX      BOOKS      ABOUT            CONTACT', 784, 120, 12, pink, 'bold', 376)
    const rowCount = key([30, 1, 34, 2, 38, 3, 41, 4, 44, 5])
    line(pink, 2, 269, 169, 1178, 169)
    for (let i = 0; i < rowCount; i++) {
      const y = 210 + 60 * i
      text(['2026', '2024', '2022', '2018', '2017'][i], 273, y - 3, 21, pink, 'sans', 49)
      const name = ['PLASTIC & PULP', 'MONOCHROME FLARE', 'RAW FRAMEWORK', 'POST/DIGITAL VOID', 'BRUTAL LIGHT'][i]
      const n = Math.min(name.length, [10, 12, 8, 16, 11][i] + Math.max(0, f - [30, 34, 38, 41, 44][i]) * 2)
      text(name.slice(0, n), 344, y, 31, pink, 'bold', ([255, 352, 292, 303, 226][i] * n) / name.length)
      text(i % 2 ? 'Group' : 'Solo', 738, y - 3, 22, pink)
      text(
        [
          'Apex Art Lab, New York',
          'The Halden Collection, London',
          'Espace Vance, Geneva',
          'Krol Museum, Amsterdam',
          'Keller Institute, Berlin',
        ][i],
        835,
        y - 5,
        20,
        pink,
        'dm',
        [223, 293, 215, 246, 201][i],
      )
      if (i) arrow(1149, y - 16, pink, 1.1)
      else for (let j = 0; j < 9; j++) rect(1134 + 8 * (j % 3), 183 + 8 * Math.floor(j / 3), 6, 6, pink)
      line(pink, 2, 269, 224 + 63 * i, 1178, 224 + 63 * i)
    }
    for (let i = 0; i < 4; i++)
      if (f >= [38, 34, 33, 30][i]) pic('packs', 4 + i, [415, 577, 740, 900][i], 509, 112, 110)
    text('Education', 343, 652, 10, pink)
    ;[
      ['2011-2015', 'Ban to school', 'New York'],
      ['2015-2017', 'Mayal House of Arts y', 'London'],
      ['2015-2017', 'Mayal House of Arts y', 'London'],
      ['Academic & Lectures', '2024-present', 'Guest Lecturer'],
      ['2025-present', '1:1 Photo Mentoring', 'Private Practice,', 'New York'],
    ].forEach((ss, i) =>
      ss.forEach((s, j) => text(s, [343, 475, 643, 811, 977][i], 669 + j * 13, 10.4, pink, 'dm')),
    )
  })
}
const logoPaths = [
  'M28 0H98V50H137V111H98V156Q98 194 137 183V248Q28 274 28 176V111H0V50H28Z',
  'M354 169H214Q225 211 265 189L279 183L349 190Q324 254 249 254C110 254 110 45 249 45Q361 45 354 169ZM214 130H289C276 94 226 94 214 130Z',
  'M370 50H420L432 71Q456 36 497 50V121Q440 109 440 164V248H370Z',
  'M647 110Q661 45 740 45Q826 45 826 126V248H776L765 228C726 276 631 254 637 190Q637 128 723 130H756Q760 87 721 109L716 117ZM756 168H734C691 168 698 213 733 204Q756 197 756 168Z',
].map((s) => new Path2D(s))
function wordmark(w, bottom) {
  layer(
    720 - w / 2,
    bottom - (w * 254) / 1051,
    () => {
      c.fillStyle = '#fcf4e9'
      for (const [i, offset] of [
        [0, 0],
        [1, 0],
        [2, 0],
        [2, 139],
        [3, 0],
        [1, 696],
      ]) {
        c.save()
        c.translate(offset, 0)
        c.fill(logoPaths[i], 'evenodd')
        c.restore()
      }
    },
    w / 1051,
  )
}
function catalog() {
  text('BEST SELLER', 331, 414, 10, 'black', 'sans', 68)
  text('AMERICA   AFRICA', 412, 414, 10, '#918d85', 'plain', 94)
  if (f >= 62) text('BROWSE ALL', 1068, 414, 10, 'black', 'sans', 67)
  for (let i = 0; i < 4; i++) {
    if (f < [51, 55, 58, 62][i]) continue
    const x = 330 + 206 * i
    pic('packs', i, x, 426, 199, 210)
    text(['El Paraiso', 'Finca La Loma', 'Halo Beriti', 'Daterra Reserve'][i], x, 656, 11, '#201915', 'dm')
    text(
      ['Colombia, anaerobic', 'Guatemala,natural', 'Ethiopia, washed', 'Brazil, pulped natura'][i],
      x,
      668,
      11,
      '#201915',
      'dm',
    )
    text(['8,50-55,00$', '7,75$-50,000$', '900$-58,000$', '7,25$-48,000$'][i], x, 689, 11, '#77a480', 'bold')
  }
}
function heading(n = 50) {
  const a = 'A curated collection of',
    b = 'exceptional growers'
  text(a.slice(0, n), 331, 315, 46, '#461320', 'book', (340 * Math.min(a.length, n)) / a.length, 'left', -2.3)
  text(
    b.slice(0, Math.max(0, n - a.length)),
    331,
    365,
    46,
    '#461320',
    'book',
    (304 * Math.min(b.length, n - a.length)) / b.length,
    'left',
    -2.3,
  )
}
function shopOffset() {
  return key([51, 40, 53, 25, 55, 19, 58, 14, 60, 10, 62, 6, 64, 4, 67, 2, 69, 0, 71, -1])
}
function shop() {
  const h = shopOffset()
  group(
    0,
    0,
    () => {
      layer(0, h, () => {
        rect(260, 90, 921, 680, cream)
        pic('strips', 2, 260, 50, 921, 196)
        heading(key([51, 0, 53, 9, 55, 21, 58, 33, 60, 40, 64, 42]))
        catalog()
      })
      wordmark(402 + h * 0.4, 230 + h)
      layer(0, 0, () => {
        text('MENU', 289, 116, 14, white, 'plain')
        text('CART', 1118, 114, 14, white, 'plain')
        search(1107, 108, 4, white)
      })
    },
    1,
    [260, 90, 921, 631],
  )
}
function promptUI(coffee) {
  const k = coffee ? dark : white
  const move = coffee
    ? key([442, -38, 444, -27, 446, -20, 447, -15, 449, -11, 451, -8, 452, -5, 454, -3, 455, -2, 456, -1, 460, 0])
    : key([74, -20, 76, -14, 78, -9, 80, -7, 84, -2, 90, 0], true)
  layer(move, coffee ? -36 : 0, () => {
    const x = coffee ? 405 : 375,
      y = coffee ? 401 : 384
    const n = coffee
      ? key([
          442, 10, 444, 14, 446, 16, 447, 18, 449, 19, 451, 23, 452, 25, 454, 27, 455, 29, 456, 32, 458, 34, 460,
          35, 461, 36, 462, 40, 463, 42, 465, 44, 467, 46, 469, 47, 470, 50, 471, 52, 473, 56, 474, 58, 477, 60,
        ])
      : key([
          74, 20, 75, 21, 76, 22, 78, 23, 81, 24, 82, 26, 83, 28, 86, 29, 88, 30, 89, 31, 91, 32, 92, 33, 94, 34,
          96, 35,
        ])
    const a = coffee
      ? 'Generate photos of the coffee-making process'
      : 'Build an editorial photography portfolio with bold'
    const b = coffee ? 'for my homepage.' : 'typography and complex image grids.'
    const s1 = coffee ? a.slice(0, n) : a,
      s2 = b.slice(0, coffee ? Math.max(0, n - a.length) : n)
    const w1 = text(s1, x, y, 26, k, 'dm', s1 === a ? (coffee ? 571 : 602) : 0, 'left', -0.48)
    const w2 = text(s2, x, y + 30, 26, k, 'dm', s2 === b ? (coffee ? 209 : 458) : 0, 'left', -0.48)
    if (coffee || f < 116) rect(x + (s2 ? w2 : w1) + 3, y + (s2 ? 8 : -22), 2.6, 25, coffee ? orange : white)
    const cy = coffee ? 499 : 496,
      plus = coffee ? 405 : 379
    line(k, 2, plus - 7, cy, plus + 7, cy)
    line(k, 2, plus, cy - 7, plus, cy + 7)
    text('Build', 839, 503, 20, k, 'dm', 47)
    line(k, 2, 899, 493, 905, 500, 912, 493)
    mic(coffee ? 965 : 998, cy - 2, k)
    const bx = coffee ? 1003 : 1052
    rect(bx, 473, 47, 45, orange, 6)
    arrow(bx + 23, 495, k, 0.83)
    if (coffee) {
      dot(463, 499, 11, '#ea4e12')
      for (let j = 0; j < 4; j++) line(linen, 1.2, 451, 500 + j * 3, 475, 500 + j * 3)
      text('Base1', 483, 507, 21, 'black', 'bold', 58)
    }
  })
  if (coffee) {
    if (f >= 471)
      layer(0, 0, () =>
        pointer(
          key([471, 1290, 475, 1130, 480, 1098, 485, 1054, 492, 1032, 505, 1028], true),
          key([471, 617, 475, 554, 480, 533, 485, 492, 492, 481, 505, 479], true),
          0.85,
        ),
      )
    return
  }
  if (f < 138) {
    const x = key(
      [74, -120, 90, -84, 96, -30, 108, 17, 115, 50, 120, 78, 125, 191, 130, 311, 132, 371, 137, 371],
      true,
    )
    const gap = key([74, 14, 125, 20, 131, 54, 135, 97], true)
    layer(0, 0, () => {
      for (const [i, id] of [8, 9, 0, 7, 1].entries()) {
        const dx = x - (f >= 134 ? [2, 2, 1.17, 1, 0][i] : 4 - i) * gap,
          dy = 155 + dx * 0.3
        if ((i === 1 && f >= 134) || (i === 3 && f >= 135)) continue
        photo(id, dx, dy, 68, 68, 0.5)
        text('DSC_023' + i, dx + 14, dy + 78, 7, white, 'plain')
      }
      if (guides) {
        line('#3750a999', 0.8, 0, 132, 420, 307)
        line('#3750a9aa', 1, 0, 163, 421, 305)
      }
      if (f > 118) pointer(x + 45, 200 + x * 0.3, 0.95)
    })
  } else {
    for (const [i, id] of [0, 1, 3, 2, 4].entries()) {
      if (f < [138, 142, 138, 142, 142][i]) continue
      const x = [366, 451, 537, 625, 712][i]
      layer(x, f === 154 && i === 3 ? 273 : 255, () => {
        if (f >= [146, 149, 152, 147, 147][i]) photo(id, 0, 0, 69, 69, 0.5)
        else if (guides) {
          pivot(34, 33, '#2edddf')
          border(0, 0, 68, 68, '#42526e')
        }
      })
    }
  }
}
function title(x, y, w) {
  const a = w / 406
  text('ZOÈ STARK', x, y, 53 * a, pink, 'bold', 292 * a)
  text('PHOTOGRAPHY', x, y + 65 * a, 53 * a, pink, 'bold', w)
}
function header() {
  const home = f < 184,
    grid = f >= 209
  text('ZOÈ STARK', 220, grid ? 161 : 159, 14, pink, 'bold', 79)
  text(
    'PHOTO       VIDEO       INDEX      BOOKS      ABOUT',
    home ? 373 : grid ? 732 : 560,
    158,
    14,
    pink,
    'bold',
    319,
  )
  text('CONTACT', 1144, 158, 14, pink, 'bold', 70)
  if (guides) {
    rect(208, 118, 43, 14, '#2064d3')
    text('section', 213, 128, 8, white)
    const x = home ? 1101 : 1134
    rect(x, 99, 100, 23, white)
    rect(x, 99, 26, 23, '#ffe267')
    text('Replace', x + 38, 115, 10, 'black', 'plain')
    line('#335ed272', 1, x + 50, 111, 1293, 183)
  }
}
const captions = [
  ['Neon Shadows', 'CULT Magazine, 2025'],
  ['Concrete Flora', 'Atelier NOX, 2024'],
  ['Desert Disco', 'VOID Publication, 2023'],
  ['Nostalgia in LA', 'Monster Magazine, 2024'],
  ['Silent Noise', 'STUDIO R, 2025'],
]
function caption(i, x, y) {
  captions[i].forEach((s, j) => text(s, x, y + 10 * j, 9.5, pink, 'sans'))
}
function portfolio() {
  if (f >= 164) layer(0, 0, () => rect(208, 131, 1025, 581, '#fff'))
  if (f < 187) {
    const dx = f >= 184 ? -8 : 0
    layer(dx, 0, () => {
      if (f >= 167) title(786, 189, 405)
      if (f >= 170 && guides) {
        border(242, 289, 968, 399, '#4884bc')
        rect(242, 277, 25, 12, '#1368cc')
        text('div', 249, 286, 8, white)
      }
      const boxes = [
        f < 158 ? [274, 386, 157, 211] : f < 161 ? [274, 434, 157, 211] : [242, 465, 166, 223],
        f < 162 ? [394, 255, 177, 121] : f < 164 ? [402, 265, 169, 116] : [408, 327, 202, 138],
        f < 164 ? [582, f === 155 ? 265 : 283, 271, 362] : [609, 327, 271, 361],
        f < 167 ? [901, 331, 147, 184] : [880, 451, 189, 237],
        f < 162 ? [1133, 353, 82, 72] : f < 164 ? [1105, 343, 105, 91] : [1068, 327, 142, 124],
      ]
      for (let i = 0; i < 5; i++)
        if (f >= [155, 161, 155, 156, 159][i]) {
          photo(i, ...boxes[i])
          if (guides) pivot(boxes[i][0] + boxes[i][2] / 2, boxes[i][1] + boxes[i][3] / 2, '#5176c8')
          if (f >= [164, 169, 168, 171, 171][i])
            caption(
              i,
              ...[
                [251, 441],
                [425, 490],
                [610, 311],
                [890, 420],
                [1085, 499],
              ][i],
            )
        }
    })
  } else if (f < 209) {
    const top = key([
      187, 203, 188, 215, 189, 214, 191, 212, 192, 210, 194, 208, 196, 205, 198, 203, 200, 201, 201, 199, 203, 197,
      204, 196, 206, 195,
    ])
    const size = key([
      187, 0.43, 188, 0.62, 189, 0.73, 191, 0.81, 192, 0.87, 194, 0.91, 196, 0.96, 198, 0.98, 200, 1, 203, 1.02,
    ])
    layer(0, 0, () => {
      const starts = [221, 390, 596, 796, 1060, 1208]
      ;[228, 139 * size, 268, 306 * size, 130].forEach((h, i) => {
        const x = starts[i],
          w = starts[i + 1] - x
        photo(i, x, top, w, h, 0.5)
        caption(i, [242, 456, 650, 877, 1106][i], 532 + (top - 201) * 0.55)
        if (guides) pivot(x + w / 2, top, '#547ccb')
      })
      if (guides) border(221, top, 987, 367, '#3874af')
      title(214, 638, 417)
    })
  } else {
    const scroll = key([
      209, -11, 221, -10, 223, -8, 224, -5, 225, 0, 227, 6, 228, 13, 230, 23, 232, 35, 233, 51, 235, 70, 236, 96,
      237, 133,
    ])
    const t = key([209, 1, 210, 0.78, 212, 0.58, 213, 0.46, 215, 0.33, 216, 0.24, 218, 0.15, 220, 0.06, 223, 0])
    group(
      0,
      -scroll,
      () => {
        const boxes = [
          [222, 241, 89, 127],
          [457, 242, 127, 125],
          [697, 241, 96, 127],
          [901, 241, 103, 127],
          [1099, 241, 115, 127],
          [222, 405, 153, 141],
          [461, 405, 139, 141],
          [681, 405, 128, 141],
          [869, 405, 162, 141],
          [1118, 405, 96, 141],
        ]
        ;[0, 4, 2, 5, 3, 1, 6, 7, 8, 9].forEach((id, i) => {
          let [x, y, w, h] = boxes[i]
          const a = (i % 2 ? -0.22 : 0.09) * t
          if (i >= 5) y -= t * 2
          layer(
            x + w / 2 + t * 7,
            y + h / 2,
            () => {
              photo(id, -w / 2, -h / 2, w, h, 0.5)
              if (guides) pivot(0, 0, i % 2 ? '#cc20dc' : '#7cfd27')
            },
            1 + a,
            1 + a,
          )
        })
        layer(0, 0, () => {
          text('ZOÈ STARK', 220, 654, 35, pink, 'bold', 197)
          text('PHOTOGRAPHY', 220, 686, 35, pink, 'bold', 275)
          ;[
            'Zoë Stark is a contemporary editorial photographer',
            'operating at the intersection of high fashion, graphic',
            'minimalism and raw urban realism.',
          ].forEach((s, i) => text(s, 600, 647 + 20 * i, 16, pink, 'bold', [405, 415, 269][i]))
          photo(18, 850, 734, 383, 402)
          photo(20, 260, 780, 72, 89)
          caption(0, 260, 753)
        })
      },
      1,
      [208, 131 + scroll, 1025, 581],
    )
  }
  if (f >= 165) layer(0, 0, header)
}
function productCard(x, y, s, angle, small = false) {
  group(
    x,
    y,
    () => {
      layer(0, 0, () => {
        rect(0, 0, 872, 508, small ? '#fdf0ef' : 'white')
        rect(0, 0, 450, 508, '#000')
        rect(0, 0, 190, 21, pink)
        text('PRE-ORDER NOW AVAILABLE', 7, 16, 11, white, 'sans', 150)
        if (small) text('PRODUCT CARD', 32, 492, 22, white)
        ;['Hardcore', 'Softcover', 'Signed print'].forEach((name, i) => {
          const yy = 31 + i * 101
          text(name, 460, yy, 25, pink, 'dm')
          text(['$90.00', '$75.00', '$20.00'][i], 740, yy, 23, pink, 'dm', 71)
          dot(829, yy - 9, 10, pink, 1.1)
          text(i < 2 ? 'Dimensions: 165 x 210 mm' : 'Signed 80x100', 463, yy + 40, 14, pink)
          text(i < 2 ? 'Pages: 240' : 'Archival print', 463, yy + 54, 14, pink)
          line(pink, 1.7, 466, yy + 68, 852, yy + 68)
        })
        text('+  Description', 463, 432, 11, pink)
        text('+  Shipping & Returns', 463, 446, 11, pink)
        line(pink, 1.7, 466, 464, 852, 464)
        text('PRE-ORDER', 610, 492, 21, pink, 'dm')
        if (!small && guides) border(0, 0, 872, 508, '#2970bb', 1.6)
      })
      group(
        0,
        0,
        () => {
          const turn = range(0, 1, angle)
          for (let j = 0; j < 2; j++) {
            const book = new THREE.Group()
            root.add(book)
            const track = j
              ? [
                  315, 425, 321, 408, 322, 392, 323, 371, 324, 343, 325, 311, 326, 291, 327, 280, 328, 273, 331,
                  257, 334, 249,
                ]
              : [
                  315, 220, 321, 202, 322, 194, 323, 180, 324, 167, 325, 151, 326, 146, 327, 137, 328, 132, 331,
                  115, 334, 108,
                ]
            book.position.set(small ? (j ? 310 : 146) : key(track, true), 251, 0)
            if (small) book.scale.set(0.75, 0.79, 1)
            book.rotation.order = 'YXZ'
            book.rotation.y = j ? mix(-0.57, -0.05, turn) : mix(0.62, 1.55, turn)
            book.rotation.x = -0.041
            book.rotation.z = j ? 0.084 * (1 - turn) : -0.125 * (1 - turn)
            const parent = root
            root = book
            for (const side of [-1, 1]) {
              if (side * book.rotation.y >= 0) continue
              const edge = layer(side * 109, 0, () => {
                c.drawImage(images.covers, 688, 35, 383, 790, -20, -151, 40, 302)
              })
              edge.rotation.y = (side * Math.PI) / 2
            }
            const face = layer(0, 0, () => c.drawImage(images.covers, 9, 14, 620, 807, -109, -151, 218, 302))
            face.position.z = 20
            const top = layer(0, 151, () => rect(-109, -20, 218, 40, '#4a291f'))
            top.rotation.x = -Math.PI / 2
            root = parent
          }
        },
        1,
        [0, 22, 450, 485],
      )
    },
    s,
  )
}
function components() {
  if (f < 315) {
    layer(0, 0, () => {
      rect(0, 0, 1440, 810, '#fff')
      photo(20, 95, -41, 96, 86)
      photo(20, 617, 11, 86, 92)
      photo(19, 364, 133, 96, 97)
      photo(18, 984, -144, 456, 381, 0.55)
      text('Concrete Flora', 364, 100, 14, pink)
      text('Atelier NOX, 2024', 364, 116, 14, pink)
      line(pink, 2, 967, 0, 967, 308)
      text('PORTRAITS.Q SERIES', 990, 273, 30, pink, 'bold')
      rect(0, 336, 1440, 474, pink)
      text("LET'S CHAT AND", 17, 392, 44, white, 'sans', 349)
      text('COLLABORATE', 17, 439, 44, white, 'sans', 321)
      for (let i = 0; i < 2; i++) {
        rect(25 + i * 88, 643, 69, 24, '#ffffff55', 12)
        text('BOOK A CALL', 35 + i * 88, 658, 8, pink)
      }
      text('ZOÈ STARK PHOTOGRAPHY', -12, 787, 104, white, 'bold', 1455)
      rect(0, 0, 1440, 810, '#100b109c')
      if (f < 273) {
        rect(421, 234, 599, 265, white, 13)
        rect(448, 259, 554, 55, '#f5eaea', 5)
        ;['Explore designed components', 'Upload from computer', 'Choose from library'].forEach((s, i) => {
          const y = 300 + i * 81
          text(s, 502, y, 35, '#080508', 'sans', [481, 357, 315][i])
          if (i === 1) {
            line('#000', 3, 459, 372, 459, 381, 484, 381, 484, 372)
            line('#000', 3, 472, 373, 472, 357, 466, 364)
            line('#000', 3, 472, 357, 478, 364)
          } else line('#000', 2.5, 457, y - 25, 468, y - 25, 471, y - 20, 484, y - 20, 484, y, 457, y, 457, y - 25)
        })
      } else text('Design Component', 183, 95, 26, white, 'dm', 246)
    })
    if (f >= 273) {
      const y = key([
        273, 441, 281, 441, 284, 437, 285, 431, 286, 419, 288, 396, 290, 351, 291, 264, 292, 202, 294, 173, 295,
        157, 297, 149, 299, 145, 300, 143,
      ])
      group(
        0,
        y,
        () => {
          const tile = (i, x, y, w, h) => layer(x, y, () => pic('prints', i, 0, 0, w, h))
          tile(0, 182, -322, 369, 286)
          if (f >= 281) tile(1, 563, -322, 447, 286)
          if (f >= 277) {
            tile(2, 1022, -322, 236, 286)
            tile(3, 182, 0, 369, 249)
            tile(4, 1022, 0, 236, 249)
          }
          productCard(568, 0, 0.493, 0, true)
          tile(5, 182, 265, 369, 268)
          tile(6, 568, 265, 220, 268)
          tile(7, 788, 265, 222, 268)
          tile(8, 1022, 265, 236, 268)
        },
        1,
        [175, 117 - y, 1090, 573],
      )
    }
  } else {
    const shift = key([315, 20, 319, 18, 322, 10, 325, 0, 328, -7, 331, -7, 334, 3], true)
    const scale = key([315, 1.002, 325, 1, 329, 0.992, 332, 0.979, 334, 0.96], true)
    const foot = key([315, 710, 320, 712, 325, 726, 327, 730, 329, 747, 331, 755, 334, 758], true)
    layer(
      717 * (1 - scale),
      0,
      () => {
        rect(209, 0, 1016, 810, 'white')
        photo(18, 720, -262, 449, 312, 0.5)
        photo(19, 384, -14, 74, 82)
        line(pink, 2, 706, 0, 706, 117)
        text('PORTRAITS.Q SERIES', 727, 98, 29, pink, 'bold', 309)
        rect(1045, 76, 69, 21, '#f8d6ec')
        text('Full catalog', 1051, 90, 10, pink)
        rect(209, foot, 1016, 110, pink)
        text("LET'S CHAT AND", 221, foot + 46, 34, white, 'bold', 279)
        text('COLLABORATE', 221, foot + 78, 34, white, 'bold', 258)
      },
      scale,
      1,
    )
    productCard(
      286 + shift,
      key([315, 164, 325, 165, 330, 165, 334, 175], true),
      scale,
      key([315, 0, 321, 0, 322, 0.49, 323, 0.63, 324, 0.8, 325, 0.92, 327, 1]),
    )
  }
  if (f >= 251) {
    const p = markers[f].filter(([x, y, k]) => k === 6 && x > 890 && y > 222 && y < (f < 315 ? 401 : 540))
    if (p.length)
      layer(0, 0, () => pointer(Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), 0.97))
  }
}
function merch() {
  const z = key(
    [
      335, 1.45, 336, 1.36, 337, 1.28, 338, 1.19, 340, 1.15, 343, 1.08, 345, 1.045, 350, 1, 355, 0.965, 360, 0.954,
      365, 0.95,
    ],
    true,
  )
  const bottom = key(
    [
      335, 725, 336, 681, 337, 645, 338, 605, 339, 591, 340, 578, 341, 558, 342, 551, 343, 544, 344, 538, 345, 532,
      346, 527, 347, 522, 348, 518, 349, 515, 350, 512, 351, 509, 352, 504, 353, 502, 354, 500, 355, 497, 357, 496,
      358, 494, 359, 493, 360, 491, 361, 486, 362, 483, 363, 480, 364, 476, 365, 472, 366, 467, 367, 462, 368, 455,
      369, 439, 370, 429, 371, 417, 372, 403, 373, 387, 374, 370, 375, 344, 376, 315, 377, 267, 378, 185, 379, 135,
      380, 92, 381, 59, 382, 24, 384, -15, 385, -47, 388, -85, 395, -119,
    ],
    true,
  )
  const y = key([335, 153, 336, 153, 337, 143, 338, 136, 340, 131, 345, 125, 350, 124], true)
  const left = key([335, 211, 336, 213, 338, 220, 341, 225, 345, 227], true)
  const nav = key([335, 255, 336, 241, 337, 224, 338, 209, 340, 199, 342, 190, 345, 185, 350, 182], true)
  const tint = key([335, 0, 370, 0, 373, 0.12, 374, 0.22, 375, 0.5, 376, 0.76, 377, 0.95, 378, 1], true)
  const slide = key(
    [
      374, 136, 375, 121, 376, 99, 377, 85, 378, 75, 379, 62, 380, 47, 381, 34, 382, 29, 384, 25, 385, 18, 386, 13,
      388, 10, 392, 4, 397, 0,
    ],
    true,
  )
  layer(0, 0, () => {
    rect(left, y, 1440 - 2 * left, 692 - y, white)
    c.globalAlpha = tint
    rect(left, y, 1440 - 2 * left, 692 - y, blue)
    c.globalAlpha = 1
    rect(left + 22, y - 26, 42, 17, '#fff', 2)
    text('Preview', left + 30, y - 14, 7)
    rect(656, y - 26, 99, 17, '#fff', 2)
    text('/ Home', 692, y - 14, 7)
    rect(739, y - 19, 6, 5, dark)
    rect(1142, y - 23, 41, 13, 'black')
    text('publish', 1150, y - 13, 7, white)
  })
  group(
    0,
    0,
    () => {
      if (f >= 375)
        layer(
          0,
          slide,
          () => {
            const columns = [
              ['Stadium Run Together', 'Parents & Kids Dash', 'Dog Jog', 'First 5K Together', 'Trail Adventure'],
              ['City Run Together', 'Hill Climb', 'Relay Mile', 'Run Club Race', 'Charity Run'],
              ['Speed Sessions', 'Recovery Sunday', 'Lunchtime 5K', 'Midnight Run', 'Park Trails'],
              [
                'Breath work Workshop',
                'Sports Massage Day',
                'Injury Prevention Workshop',
                'Community Picnic',
                'Breakfast Club',
              ],
            ]
            columns.forEach((ss, i) =>
              ss.forEach((s, j) => text('© ' + s, [465, 616, 733, 862][i], 228 + j * 10.5, 7.5, wine)),
            )
            text('Club Events©26', 206, 727, 139, wine, 'bold', 1030, 'left', -6)
          },
          1,
          1,
          0,
          tint,
        )
      if (f < 393)
        group(
          749 + (z - 1) * 32,
          bottom,
          () => {
            layer(0, 0, () => {
              text('RunPoint', 0, -109, 116, wine, 'bold', 510, 'center', -4)
              text('Merch', 0, -3, 116, wine, 'bold', 335, 'center', -4)
              text('trail tested   run ready', -236, 44, 8, wine, 'bold')
              text('keychain 12) tote bag (5) phone bag', 0, 45, 8, wine, 'bold', 131, 'center')
              text('(4) Socks (6) water bottle', 0, 54, 8, wine, 'bold', 94, 'center')
            })
            const catalog = [
              [-360, -237, 134, 158, -90, -60, 1],
              [-412, -35, 45, 160, 55, -63, 2],
              [354, -221, 74, 155, -65, -68, 4],
              [354, 115, 96, 160, 58, -91, 5],
              [-317, 173, 88, 146, 78, -68, 3],
            ]
            catalog.forEach(([x, y, w, h, dx, dy, n], i) => {
              const phase = (f - 350) * 0.157
              const turn = [
                0,
                Math.sin(phase) * 0.22,
                Math.sin(phase) * 0.16,
                Math.sin(phase) * 0.1,
                Math.sin(phase) * 0.18,
              ][i]
              const spin =
                i === 2
                  ? 0.55 + 0.53 * Math.abs(Math.sin(phase))
                  : i === 3
                    ? 0.5 + 0.5 * Math.abs(Math.cos(phase))
                    : 1
              layer(
                x,
                y,
                () => {
                  pic('merch' + i, 0, -w / 2, -h / 2, w, h)
                  if (f < 350) {
                    c.globalCompositeOperation = 'source-atop'
                    c.globalAlpha = 0.78 * (1 - range(335, 350))
                    c.drawImage(images['silhouette' + i], -w / 2, -h / 2, w, h)
                    c.globalCompositeOperation = 'source-over'
                  }
                },
                spin,
                1,
                turn,
                1 - range(380, 392),
              )
              layer(x + dx, y + dy, () => {
                dot(0, 0, 17, wine)
                text('' + n, 0, 6, 17, white, 'bold', 0, 'center')
              })
            })
          },
          z,
        )
      layer(0, 0, () => {
        rect(left, y, 1440 - 2 * left, nav - y, blue)
        const cy = (nav + y) / 2
        text('TEAMS       EVENTS      ROUTS      RACE', 720, cy + 3, 7.7, wine, 'bold', 150, 'center')
        search(1138, cy, 3.5, wine)
        rect(1150, cy - 10, 46, 20, '#fff291', 5)
        text('join us', 1160, cy + 3, 10, wine, 'book', 27)
      })
      if (f >= 374) {
        const xs = [
          371, 1138, 375, 1210, 379, 1190, 381, 1110, 385, 945, 389, 770, 395, 521, 397, 450, 401, 330, 405, 165,
          409, 176, 411, 264, 415, 421, 419, 596, 421, 681, 425, 776, 429, 945, 435, 1175, 438, 1290, 441, 1340,
        ]
        const ys = [
          371, 310, 375, 303, 379, 453, 381, 360, 385, 346, 389, 400, 395, 480, 399, 507, 401, 485, 405, 405, 409,
          338, 411, 298, 415, 233, 419, 210, 421, 213, 425, 246, 429, 348, 435, 408, 441, 413,
        ]
        const ids = [
          371, 14, 374, 10, 378, 12, 380, 14, 383, 13, 387, 11, 390, 12, 393, 10, 396, 11, 399, 15, 403, 16, 405,
          17, 409, 13, 412, 17, 415, 13, 418, 11, 421, 10, 424, 11, 427, 13, 430, 14, 433, 12, 436, 10,
        ]
        for (let i = 2; i >= 0; i--) {
          const t = f - 2 * i,
            id = key(ids, false, t),
            size = [105, 99, 90][i]
          const a =
            i === 2
              ? key(
                  [
                    374, 0.75, 384, 0.33, 390, 0.88, 401, 0.86, 415, 0.79, 421, 0.76, 423, 0, 426, 0, 429, 0.87,
                    441, 0.6,
                  ],
                  true,
                )
              : 1
          layer(
            key(xs, true, t),
            key(ys, true, t),
            () => photo(id, -size / 2, -size * 0.665, size, size * 1.33),
            1,
            1,
            0,
            a,
          )
        }
        layer(key(xs, true) + 35, key(ys, true) + 55, () => pointer(0, 0, 0.52))
      }
    },
    1,
    [left, y, 1440 - 2 * left, 692 - y],
  )
}
for (let i = 0; i < 5; i++) {
  const im = images['merch' + i],
    mask = createCanvas(im.width, im.height),
    m = mask.getContext('2d')
  m.drawImage(im, 0, 0)
  m.globalCompositeOperation = 'source-in'
  m.fillStyle = wine
  m.fillRect(0, 0, im.width, im.height)
  images['silhouette' + i] = mask
}
function generator() {
  const index = key([506, 0, 518, 1, 527, 2, 536, 3, 545, 4, 549, 5])
  const s =
    key([
      506, 201, 508, 205, 509, 208, 510, 210, 511, 211, 518, 225, 527, 238, 536, 267, 545, 303, 550, 331, 551, 332,
      555, 334, 557, 336, 558, 341,
    ]) / 334
  layer(
    720,
    405,
    () => {
      rect(-234, -284, 466, 567, '#e4dad9')
      text('Generating images', -184, -312, 27, '#090705', 'sans', 244)
      c.save()
      c.translate(-203, -322)
      c.rotate(f * 0.25)
      rect(-11, -11, 22, 22, orange, 6)
      for (let i = 0; i < 7; i++) {
        dot(5, 0, 3, cream)
        c.rotate((Math.PI * 2) / 7)
      }
      c.restore()
      for (const x of [-1, 1])
        for (const y of [-1, 1]) {
          rect(x * 199.5 - 33.5, y * 250 - 33.5, 67, 67, '#d5ccca')
          rect(x * 174 - 8, y * 225 - 8, 16, 16, '#f26034')
          rect(x * 230 - 2.5, y * 311 - 16, 5, 32, '#ee572b')
          rect(x * 263 - 16, y * 278 - 2.5, 32, 5, '#ee572b')
        }
      pic('coffee', index, -167, -217, 334, 434)
    },
    s,
  )
}
function reveal() {
  const bottom = key([
    559, 730, 580, 728, 581, 725, 582, 722, 584, 717, 586, 709, 587, 700, 589, 687, 590, 669, 591, 644, 593, 607,
    595, 542, 596, 425, 598, 339, 599, 294, 600, 265, 602, 245, 604, 230, 605, 219, 606, 211, 607, 205, 609, 201,
    611, 198, 612, 196, 613, 195,
  ])
  const logoHeight = key([
    559, 254, 580, 252, 581, 250, 582, 249, 584, 248, 586, 244, 587, 241, 589, 236, 590, 229, 591, 219, 593, 205,
    595, 179, 596, 109, 598, 82, 599, 67, 600, 58, 602, 52, 604, 47, 605, 43, 606, 41, 607, 39, 609, 37, 611, 36,
  ])
  const z = key([559, 0.971, 561, 0.982, 563, 0.989, 565, 0.993, 568, 0.997, 572, 1], true)
  group(
    720 * (1 - z),
    405 * (1 - z),
    () => {
      layer(0, 0, () => {
        rect(179, 83, 1081, 647, cream)
        for (const x of [165, 1275])
          for (const y of [65, 747]) {
            rect(x - 4.5, y - 4.5, 9, 9, '#ea5119')
            rect(x < 720 ? x + 17 : x - 36, y, 19, 1, '#d98351')
            rect(x, y < 405 ? y + 17 : y - 36, 1, 19, '#d98351')
          }
      })
      group(
        0,
        0,
        () => {
          layer(
            0,
            0,
            () => {
              pic('berries', 0, 6, -6 - (730 - bottom) * 0.95, 1425, 820)
              rect(179, 83, 1081, 647, '#a0744729')
            },
            1,
            1,
            0,
            1,
            [179, 83, 1081, bottom - 83],
          )
          if (f < 591)
            layer(
              0,
              bottom - 730,
              () => {
                text('Artisanal Coffee Roastery', 304, 470, 12, cream, 'plain', 148)
                text('Est. 2012', 304, 485, 12, cream, 'plain')
                text('®', 1191, 485, 26, cream, 'plain')
              },
              1,
              1,
              0,
              1 - range(578, 591),
            )
          wordmark((Math.max(46, logoHeight) * 1051) / 254, bottom - mix(27, 35, range(590, 602)))
          layer(0, 0, () => {
            text('MENU', 213, 125, 14, white, 'plain')
            search(1164, 119, 3.8, white)
            text('CART', 1175, 125, 14, white, 'plain')
            dot(1221, 120, 5, white)
            text('1', 1219, 123, 8, dark)
          })
          layer(-105, bottom - 270, heading, 1.144, 1.144, 0, range(589, 604))
          layer(-105, bottom - 272, catalog, 1.14, 1.14, 0, range(594, 606))
        },
        1,
        [179, 83, 1081, 647],
      )
    },
    z,
  )
}
function loader() {
  const spread = key([615, 0.83, 616, 0.93, 617, 0.97, 619, 1], true)
  layer(0, 0, () => {
    rect(0, 0, 1440, 810, '#0b0a0b')
    c.globalAlpha = 0.042
    pic('prints', 1, 850, -128, 590, 481)
    pic('prints', 7, -90, 354, 724, 467)
    c.globalAlpha = 0.02
    for (let j = 0; j < 12; j++) rect(351 + (j % 3) * 147, 54 + Math.floor(j / 3) * 19, 127, 5, '#fff')
  })
  layer(720, 402, () => {
    text('Seo & Geo', -34, 15, 45, white, 'dm', 224 * spread, 'right')
    text('Running...', 34, 15, 45, white, 'dm', 221 * spread)
    c.save()
    c.rotate((f - 615) * 0.38)
    c.beginPath()
    c.arc(0, 0, 21, 0, Math.PI * 1.57)
    c.strokeStyle = '#ddffff'
    c.lineWidth = 5
    c.stroke()
    c.restore()
    if (f >= 634) {
      dot(0, 0, 23, white)
      line('#23889b', 3, -9, 1, -2, 8, 11, -8)
    }
    if (guides)
      for (const x of [-295, 295]) for (const y of [-40, 40]) rect(x * spread - 7, y - 7, 14, 14, '#22eeee')
  })
}
function checks() {
  const active = key([643, 2, 646, 3, 651, 4, 655, 5])
  const pos = [295, 218, 192, 167, 131, 109, 88, 78, 67, 55, 43, 39, 36][Math.min(f - 643, 12)]
  layer(0, pos, () => {
    const lines = [
      'Preferred URL is set',
      'App has a logo',
      'Looks good on X',
      'Preferred URL is set',
      'Brand info is configured',
      'Page names are clear',
      'App has a description',
      'Name is a good length',
    ]
    for (const [i, s] of lines.entries()) {
      const y = [-258, -128, 0, 128, 260, 396, 517, 646][i]
      const done = i <= active
      text(
        s,
        289,
        y + 35,
        88,
        i === active ? '#000' : done ? '#bcbabc' : '#e3e1e4',
        'sans',
        [831, 603, 680, 836, 990, 885, 897, 920][i],
        'left',
        -2,
      )
      dot(221, y, 46, i === active ? '#0d80ff' : done ? '#bed6ff' : '#e5e2e6', done ? 0 : 6)
      if (done) line('white', 4, 204, y, 216, y + 12, 237, y - 11)
      if (guides) pivot(221, y, '#c8c8d4')
    }
  })
}
function race() {
  layer(0, 0, () => pic('street', 0, 0, 0, 1440, 810))
  const step =
    key([
      666, 0, 667, 1, 669, 2, 670, 3, 671, 4, 674, 5, 675, 6, 678, 7, 680, 8, 681, 9, 684, 10, 686, 11, 689, 12,
      691, 13, 692, 14, 694, 15,
    ]) - 8
  const runners = [
    [-572, -116, 240, 2],
    [-337, -94, 215, 7],
    [-105, -45, 247, 3],
    [72, 104, 258, 4],
    [190, 99, 265, 3],
    [425, 115, 252, 1],
    [695, 108, 275, 0],
    [941, 235, 271, 5],
    [1145, 270, 303, 3],
    [1550, 327, 272, 2],
    [1830, 442, 310, 1],
    [-402, 68, 278, 7],
    [-148, 147, 274, 1],
    [126, 260, 286, 5],
    [287, 214, 268, 2],
    [465, 267, 304, 2],
    [831, 326, 311, 6],
    [1340, 532, 355, 5],
    [1620, 642, 370, 1],
    [-310, 285, 355, 0],
    [-90, 394, 344, 3],
    [302, 472, 358, 4],
    [751, 626, 375, 1],
    [1232, 627, 387, 5],
    [1503, 814, 365, 7],
    [-473, 414, 380, 2],
    [-190, 510, 402, 5],
    [144, 621, 392, 4],
    [189, 673, 421, 7],
    [870, 815, 453, 7],
    [1010, 808, 439, 3],
    [1425, 951, 462, 1],
  ]
  runners.forEach(([x, y, h, i], j) => {
    const dx = step * (26 + (h - 240) * 0.084 + Math.sin(j) * 3)
    const phase = step * 1.15 + j * 3
    const w = h * (0.69 + 0.06 * Math.sin(phase))
    layer(
      x + dx,
      y + dx * 0.29 + Math.cos(phase) * 8,
      () => {
        const im = images['runner' + i]
        for (let k = 0; k < 36; k++) {
          const a = k / 36,
            bend = Math.sin(phase) * Math.pow(a, 3) * w * 0.12
          c.save()
          c.translate(bend, h * (a - 0.5))
          c.transform(1, 0, (0.36 * Math.sin(phase) * a * a * w) / h, 1, 0, 0)
          c.drawImage(im, 0, im.height * a, im.width, im.height / 36, -w / 2, 0, w, h / 36 + 0.35)
          c.restore()
        }
      },
      1,
      1,
      -0.1 + 0.055 * Math.cos(phase),
      0.95,
    )
  })
  layer(0, 0, () => {
    rect(0, 0, 1440, 810, '#e67b6312')
    for (const [x, y] of [
      [228, 234],
      [455, 220],
      [1202, 310],
      [841, 546],
      [452, 675],
    ]) {
      dot(x, y, 45, '#1478fa')
      if (guides) pivot(x, y, '#4cfcfe')
    }
    rect(410, 366, 621, 76, white, 38)
    search(444, 403, 9, '#98969a')
    line('#080609', 3, 909, 399, 924, 414)
    line('#080609', 3, 924, 399, 909, 414)
    line('#d6d4d6', 1.6, 950, 380, 950, 433)
    mic(990, 404, '#423e44')
    const n = key([
      666, 0, 667, 2, 669, 3, 670, 4, 672, 6, 674, 7, 675, 9, 676, 10, 677, 11, 678, 12, 679, 13, 681, 15, 682, 16,
      683, 17, 684, 18, 685, 19, 686, 20, 688, 21,
    ])
    const s = 'Running group near me'.slice(0, n)
    text(s, 493, 416, 30, '#080609', 'plain', s.length === 21 ? 310 : 0, 'left', -1.2)
  })
}
const shots = [
  [30, community, paper],
  [51, exhibitions, paper],
  [74, shop, paper],
  [155, () => promptUI(false), dark],
  [240, portfolio, dark],
  [335, components, dark],
  [442, merch, linen],
  [506, () => promptUI(true), linen],
  [559, generator, linen],
  [615, reveal, linen],
  [643, loader, dark],
  [666, checks, white],
  [697, race, dark],
]
function frame(n) {
  f = n
  scene.clear()
  root = scene
  const [, build, bg] = shots.find(([end]) => end > f)
  layer(0, 0, () => rect(0, 0, 1440, 810, bg))
  build()
  layer(0, 0, handles)
  scene.updateMatrixWorld()
  scene.children.forEach(render)
}
if (stills.length) {
  for (const n of stills) {
    frame(n)
    writeFileSync(`frame-${n}.jpg`, canvas.toBuffer('image/jpeg', 96))
  }
} else {
  const ff = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-vcodec',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      `${width}x${height}`,
      '-r',
      '25',
      '-i',
      '-',
      '-i',
      'audio/mix.wav',
      '-vf',
      'scale=out_color_matrix=bt709,format=yuv420p',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_primaries',
      'bt709',
      '-c:v',
      'libx264',
      '-crf',
      '15',
      '-preset',
      'veryfast',
      '-threads',
      '4',
      '-c:a',
      'aac',
      '-b:a',
      '256k',
      '-movflags',
      '+faststart',
      `launch-${width}.mp4`,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const exit = once(ff, 'exit')
  for (let n = 0; n < 697; n++) {
    frame(n)
    if (!ff.stdin.write(canvas.data())) await once(ff.stdin, 'drain')
    if (n % 100 === 0) console.log(n)
  }
  ff.stdin.end()
  if ((await exit)[0]) throw Error('Encoding failed')
}
