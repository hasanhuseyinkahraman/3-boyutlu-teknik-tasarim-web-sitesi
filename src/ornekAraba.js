// Editördeki şekillerle yapılmış örnek araba. Burada özel bir kod yok:
// aynı sahne Ekle / G / R / S / Shift+D ve Özellikler paneliyle elle de kurulabilir.
// Araba X ekseni boyunca uzanır, önü +X yönüne bakar.

import { yeniId } from './sahne.js'

const KIRMIZI = '#c0392b'
const CAM = '#a9d6e5'
const LASTIK = '#22252b'
const JANT = '#c8ccd4'

function parca(tur, ad, konum, olcek, renk, donus = [0, 0, 0]) {
  return { id: yeniId(), tur, ad, konum, donus, olcek, renk, gorunur: true }
}

function teker(ad, x, z) {
  const disari = Math.sign(z) * 0.03 // Jant lastikten biraz dışarı taşsın ki görünsün
  return [
    parca('silindir', `Lastik ${ad}`, [x, 0.4, z], [0.8, 0.3, 0.8], LASTIK, [90, 0, 0]),
    parca('silindir', `Jant ${ad}`, [x, 0.4, z + disari], [0.45, 0.3, 0.45], JANT, [90, 0, 0]),
  ]
}

export function ornekAraba() {
  return [
    parca('kup', 'Kasa', [0, 0.7, 0], [4, 0.6, 1.7], KIRMIZI),
    parca('kup', 'Kabin', [-0.4, 1.3, 0], [1.6, 0.6, 1.5], CAM),
    parca('kup', 'Tavan', [-0.4, 1.63, 0], [1.6, 0.08, 1.5], KIRMIZI),
    parca('kama', 'Ön cam', [0.75, 1.3, 0], [0.7, 0.6, 1.5], CAM),
    parca('kama', 'Arka cam', [-1.45, 1.3, 0], [0.5, 0.6, 1.5], CAM, [0, 180, 0]),
    ...teker('ön sol', 1.25, -0.8),
    ...teker('ön sağ', 1.25, 0.8),
    ...teker('arka sol', -1.25, -0.8),
    ...teker('arka sağ', -1.25, 0.8),
    parca('kure', 'Far sol', [2, 0.78, -0.55], [0.12, 0.26, 0.34], '#fff3b0'),
    parca('kure', 'Far sağ', [2, 0.78, 0.55], [0.12, 0.26, 0.34], '#fff3b0'),
    parca('kup', 'Stop sol', [-2.01, 0.8, -0.6], [0.06, 0.16, 0.36], '#ff5a4d'),
    parca('kup', 'Stop sağ', [-2.01, 0.8, 0.6], [0.06, 0.16, 0.36], '#ff5a4d'),
    parca('kup', 'Ön tampon', [2.03, 0.48, 0], [0.16, 0.16, 1.74], '#3a3f47'),
    parca('kup', 'Arka tampon', [-2.03, 0.48, 0], [0.16, 0.16, 1.74], '#3a3f47'),
  ]
}
