// Sahneyi kaydetme ve okuma: tarayıcı hafızası (otomatik) ve JSON dosyası (elle).

import { NESNE_TURLERI, nesneOlustur, yeniId } from './sahne.js'

const ANAHTAR = '3d-teknik-tasarim-sahne'

// Sahne → metin. "surum" ileride biçim değişirse eski dosyaları tanıyabilmek için.
function metneCevir(nesneler) {
  return JSON.stringify({ surum: 1, nesneler }, null, 2)
}

const ucSayiMi = (d) => Array.isArray(d) && d.length === 3 && d.every(Number.isFinite)

// Metin → sahne. Dosya bozuk veya başka bir programa ait olabilir; içeriğe güvenmeyip
// her nesneyi kontrol ediyoruz. Kontrolsüz alsaydık bozuk bir dosya siteyi çökertebilirdi.
export function metindenOku(metin) {
  const veri = JSON.parse(metin)
  if (!Array.isArray(veri?.nesneler)) throw new Error('Bu dosya bir sahne dosyası değil.')

  return veri.nesneler.map((n) => {
    const gecerli =
      n &&
      Object.hasOwn(NESNE_TURLERI, n.tur) &&
      typeof n.ad === 'string' &&
      ucSayiMi(n.konum) &&
      ucSayiMi(n.donus) &&
      ucSayiMi(n.olcek) &&
      /^#[0-9a-f]{6}$/i.test(n.renk)
    if (!gecerli) throw new Error('Dosyada tanınmayan bir nesne var.')
    return {
      id: yeniId(),
      tur: n.tur,
      ad: n.ad,
      konum: n.konum,
      donus: n.donus,
      olcek: n.olcek,
      renk: n.renk,
      gorunur: n.gorunur !== false,
    }
  })
}

// ---------- Tarayıcı hafızası (localStorage) ----------
// localStorage kapalı veya dolu olabilir; o durumda site kaydetmeden çalışmaya devam eder.

export function sahneyiSakla(nesneler) {
  try {
    localStorage.setItem(ANAHTAR, metneCevir(nesneler))
  } catch (hata) {
    console.warn('Sahne tarayıcıya kaydedilemedi:', hata)
  }
}

export function ilkSahne() {
  try {
    const kayitli = localStorage.getItem(ANAHTAR)
    if (kayitli) return metindenOku(kayitli)
  } catch (hata) {
    console.warn('Kayıtlı sahne okunamadı, boş sahneyle başlanıyor:', hata)
  }
  return [nesneOlustur('kup', [])]
}

// ---------- Dosya ----------

export const sahneDosyasi = (nesneler) =>
  new Blob([metneCevir(nesneler)], { type: 'application/json' })

export function indir(dosya, ad) {
  // Blob: bellekte oluşturulan "sanal dosya". Ona geçici bir adres verip indirme linkine tıklatıyoruz.
  const adres = URL.createObjectURL(dosya)
  const link = document.createElement('a')
  link.href = adres
  link.download = ad
  link.click()
  URL.revokeObjectURL(adres)
}
