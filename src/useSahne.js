import { useEffect, useReducer } from 'react'
import { ilkSahne, sahneyiSakla } from './kayit.js'

// Geri al (Ctrl+Z) en fazla bu kadar adım hatırlar.
const GECMIS_SINIRI = 100

// Reducer: "eski durum + olay → yeni durum" hesaplayan fonksiyon.
// durum = {
//   nesneler:   sahnenin şu anki hali
//   gecmis:     önceki haller (geri al buradan okur)
//   gelecek:    geri alınan haller (yinele buradan okur)
//   sonAnahtar: son değişikliğin etiketi (aşağıda açıklanıyor)
// }
function azalt(durum, olay) {
  const { nesneler, gecmis, gelecek, sonAnahtar } = durum

  switch (olay.tip) {
    case 'degistir': {
      const yeni = olay.islev(nesneler)
      if (yeni === nesneler) return durum // Hiçbir şey değişmediyse geçmişe boş adım ekleme

      // Bir sürükleme onlarca küçük değişiklik üretir ama kullanıcı için TEK harekettir.
      // Aynı anahtarla gelen değişiklikler geçmişte tek adım sayılır.
      const ayniHareket = olay.anahtar != null && olay.anahtar === sonAnahtar
      return {
        nesneler: yeni,
        gecmis: ayniHareket ? gecmis : [...gecmis, nesneler].slice(-GECMIS_SINIRI),
        gelecek: [],
        sonAnahtar: olay.anahtar ?? null,
      }
    }

    case 'vazgec': // Esc / sağ tık: yarım kalan hareketi iz bırakmadan sil
      if (sonAnahtar !== olay.anahtar) return durum
      return { nesneler: gecmis.at(-1), gecmis: gecmis.slice(0, -1), gelecek, sonAnahtar: null }

    case 'geriAl':
      if (gecmis.length === 0) return durum
      return {
        nesneler: gecmis.at(-1),
        gecmis: gecmis.slice(0, -1),
        gelecek: [nesneler, ...gelecek],
        sonAnahtar: null,
      }

    case 'yinele':
      if (gelecek.length === 0) return durum
      return {
        nesneler: gelecek[0],
        gecmis: [...gecmis, nesneler],
        gelecek: gelecek.slice(1),
        sonAnahtar: null,
      }

    default:
      return durum
  }
}

const ayniMi = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// Kendi hook'umuz: sahne verisini ve onu değiştirmenin bütün yollarını tek yerde toplar.
export function useSahne() {
  const [durum, gonder] = useReducer(azalt, null, () => ({
    nesneler: ilkSahne(),
    gecmis: [],
    gelecek: [],
    sonAnahtar: null,
  }))

  // Sahne her değiştiğinde tarayıcıya kaydet; sayfa yenilenince iş kaybolmaz.
  useEffect(() => sahneyiSakla(durum.nesneler), [durum.nesneler])

  const degistir = (islev, anahtar) => gonder({ tip: 'degistir', islev, anahtar })

  return {
    nesneler: durum.nesneler,
    geriAlinabilir: durum.gecmis.length > 0,
    yinelenebilir: durum.gelecek.length > 0,

    ekle: (nesne) => degistir((liste) => [...liste, nesne]),
    sil: (id) => degistir((liste) => liste.filter((n) => n.id !== id)),
    sahneyiDegistir: (yeniListe) => degistir(() => yeniListe),

    // Bir nesnenin bazı alanlarını değiştirir: guncelle(id, { renk: '#ff0000' })
    guncelle: (id, degisiklik, anahtar) =>
      degistir((liste) => {
        const eski = liste.find((n) => n.id === id)
        if (!eski || Object.keys(degisiklik).every((k) => ayniMi(eski[k], degisiklik[k]))) {
          return liste
        }
        return liste.map((n) => (n.id === id ? { ...n, ...degisiklik } : n))
      }, anahtar),

    vazgec: (anahtar) => gonder({ tip: 'vazgec', anahtar }),
    geriAl: () => gonder({ tip: 'geriAl' }),
    yinele: () => gonder({ tip: 'yinele' }),
  }
}
