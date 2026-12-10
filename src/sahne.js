// Sahne verisiyle ilgili sabitler ve yardımcı fonksiyonlar.
// Burada React veya 3D kodu yok; sadece "bir nesne neye benzer" sorusunun cevabı var.

// Eklenebilen nesne türleri. Arayüzdeki adları ve renkleri tek yerden yönetiyoruz.
export const NESNE_TURLERI = {
  kup: { ad: 'Küp', renk: '#4a90d9' },
  silindir: { ad: 'Silindir', renk: '#d98c4a' },
  kure: { ad: 'Küre', renk: '#5cb85c' },
}

let sonId = 0

// Blender gibi adlandırma: ilk nesne "Küp", sonrakiler "Küp.001", "Küp.002"...
function yeniAd(tur, nesneler) {
  const temelAd = NESNE_TURLERI[tur].ad
  const ayniTurdenSayi = nesneler.filter((n) => n.tur === tur).length
  if (ayniTurdenSayi === 0) return temelAd
  return `${temelAd}.${String(ayniTurdenSayi).padStart(3, '0')}`
}

// Yeni nesneler hep orijinde doğar, zeminin ÜSTÜNE oturarak.
// Konum nesnenin merkezidir; tüm nesnelerimiz 1 birim yüksekliğinde olduğundan
// merkezi y = 0.5'e koyunca alt yüzü tam zemine (y = 0) değer.
// Yeni nesne seçili geldiği için G ile hemen istenen yere taşınabilir.
const BASLANGIC_KONUMU = [0, 0.5, 0]

export function nesneOlustur(tur, nesneler) {
  sonId += 1
  return {
    id: sonId,
    tur,
    ad: yeniAd(tur, nesneler),
    // [...dizi]: her nesneye kendi kopyası; aynı diziyi paylaşsalardı biri değişince hepsi değişirdi.
    konum: [...BASLANGIC_KONUMU], // [x, y, z] birim
    donus: [0, 0, 0], // [x, y, z] DERECE (Three.js radyan ister; çeviriyi çizerken yapıyoruz)
    olcek: [1, 1, 1], // [x, y, z] çarpan: 2 = iki kat
    renk: NESNE_TURLERI[tur].renk,
    gorunur: true,
  }
}

// Derece ↔ radyan çevirisi. 180° = π radyan.
export const dereceyiRadyana = (d) => (d * Math.PI) / 180
export const radyaniDereceye = (r) => (r * 180) / Math.PI

// 89.99999999 gibi kayan nokta artıklarını temizlemek için 4 basamağa yuvarla.
export const yuvarla = (s) => Math.round(s * 10000) / 10000

// Gizmo araçları (araç çubuğundaki butonlar).
export const MODLAR = [
  { mod: 'translate', ad: 'Taşı' },
  { mod: 'rotate', ad: 'Döndür' },
  { mod: 'scale', ad: 'Ölçekle' },
]

// Klavyeyle düzenleme (Blender'daki gibi): tuş → işlem tipi
export const ISLEM_TUSLARI = {
  g: { tip: 'tasi', ad: 'Taşı' },
  r: { tip: 'dondur', ad: 'Döndür' },
  s: { tip: 'olcek', ad: 'Ölçekle' },
}
