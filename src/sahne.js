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

// Bir sıradaki x konumları: önce merkez, sonra sağ-sol dönüşümlü açılarak.
const SIRA_X = [0, 2, -2, 4, -4]

// Yeni nesneleri üst üste binmesinler diye 5'li sıralar halinde dizer.
// İlk nesne tam merkeze (0, 0) gelir; 5 nesnede bir arkaya yeni sıra açılır.
function yeniKonum(nesneler) {
  const sira = nesneler.length
  const x = SIRA_X[sira % SIRA_X.length]
  const z = -Math.floor(sira / SIRA_X.length) * 2
  return [x, 0.5, z] // y = 0.5: 1 birimlik nesnenin alt yüzü zemine otursun
}

export function nesneOlustur(tur, nesneler) {
  sonId += 1
  return {
    id: sonId,
    tur,
    ad: yeniAd(tur, nesneler),
    konum: yeniKonum(nesneler),
    renk: NESNE_TURLERI[tur].renk,
    gorunur: true,
  }
}
