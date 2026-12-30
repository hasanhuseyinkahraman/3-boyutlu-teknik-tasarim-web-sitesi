// Sahne verisiyle ilgili sabitler ve yardımcı fonksiyonlar.
// Burada React veya 3D kodu yok; sadece "bir nesne neye benzer" sorusunun cevabı var.

// Sahnedeki 1 birim (bir ızgara karesi) kaç milimetre?
export const MM = 100

// Eklenebilen nesne türleri. Arayüzdeki adları ve renkleri tek yerden yönetiyoruz.
export const NESNE_TURLERI = {
  kup: { ad: 'Küp', renk: '#4a90d9' },
  silindir: { ad: 'Silindir', renk: '#d98c4a' },
  kure: { ad: 'Küre', renk: '#5cb85c' },
  kama: { ad: 'Kama', renk: '#a97bd6' }, // Eğimli yüzey: ön cam, rampa, çatı
  koni: { ad: 'Koni', renk: '#d6c04a' },
  halka: { ad: 'Halka', renk: '#8a93a6' }, // Direksiyon, lastik
}

// Her nesneye benzersiz bir kimlik. Sayaç yerine zaman + rastgele sayı kullanıyoruz, çünkü sayaç
// sayfa yenilenince sıfırlanır ve kaydedilmiş nesnelerin kimlikleriyle çakışırdı.
export const yeniId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

// Blender gibi adlandırma: "Küp", "Küp.001", "Küp.002"... Kullanılmayan ilk adı bulur.
function bosAd(istenen, nesneler) {
  const kullanilan = new Set(nesneler.map((n) => n.ad))
  const temelAd = istenen.replace(/\.\d{3}$/, '') // "Küp.001" → "Küp"
  let ad = temelAd
  for (let i = 1; kullanilan.has(ad); i++) ad = `${temelAd}.${String(i).padStart(3, '0')}`
  return ad
}

// Yeni nesneler hep orijinde doğar, zeminin ÜSTÜNE oturarak.
// Konum nesnenin merkezidir; tüm nesnelerimiz 1 birim yüksekliğinde olduğundan
// merkezi y = 0.5'e koyunca alt yüzü tam zemine (y = 0) değer.
// Yeni nesne seçili geldiği için G ile hemen istenen yere taşınabilir.
const BASLANGIC_KONUMU = [0, 0.5, 0]

export function nesneOlustur(tur, nesneler) {
  return {
    id: yeniId(),
    tur,
    ad: bosAd(NESNE_TURLERI[tur].ad, nesneler),
    // [...dizi]: her nesneye kendi kopyası; aynı diziyi paylaşsalardı biri değişince hepsi değişirdi.
    konum: [...BASLANGIC_KONUMU], // [x, y, z] birim
    donus: [0, 0, 0], // [x, y, z] DERECE (Three.js radyan ister; çeviriyi çizerken yapıyoruz)
    olcek: [1, 1, 1], // [x, y, z] çarpan: 2 = iki kat
    renk: NESNE_TURLERI[tur].renk,
    gorunur: true,
  }
}

// Var olan bir nesnenin kopyası. Diziler paylaşılmasın diye onları da kopyalıyoruz.
// kaydir: kopya X ekseninde kaç birim yana konsun.
export function kopyaOlustur(nesne, nesneler, kaydir = 0) {
  const [x, y, z] = nesne.konum
  return {
    ...nesne,
    id: yeniId(),
    ad: bosAd(nesne.ad, nesneler),
    konum: [x + kaydir, y, z],
    donus: [...nesne.donus],
    olcek: [...nesne.olcek],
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

// Görünüşler (teknik resimdeki gibi) ve klavye kısayolları.
export const GORUNUSLER = [
  { gorunus: '3d', ad: '3D', tus: '0' },
  { gorunus: 'on', ad: 'Ön', tus: '1' },
  { gorunus: 'ust', ad: 'Üst', tus: '2' },
  { gorunus: 'yan', ad: 'Yan', tus: '3' },
]

// Klavyeyle düzenleme (Blender'daki gibi): tuş → işlem tipi
export const ISLEM_TUSLARI = {
  g: { tip: 'tasi', ad: 'Taşı' },
  r: { tip: 'dondur', ad: 'Döndür' },
  s: { tip: 'olcek', ad: 'Ölçekle' },
}
