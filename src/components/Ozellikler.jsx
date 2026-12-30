// Seçili nesnenin özelliklerini gösteren ve düzenleten panel.
// Kullanıcı milimetre görür; state'te birim ve ölçek durur. Çeviriyi burada, sınırda yapıyoruz.

import { GEOMETRILER } from '../geometri.js'
import { MM, yuvarla } from '../sahne.js'

// Şeklin ölçeklenmemiş boyutu (mm). Halka dışında hepsi 100 x 100 x 100.
function temelBoyut(tur) {
  const geometri = GEOMETRILER[tur]
  if (!geometri.boundingBox) geometri.computeBoundingBox()
  const { min, max } = geometri.boundingBox
  return ['x', 'y', 'z'].map((e) => yuvarla((max[e] - min[e]) * MM))
}

// Tek bir sayı kutusu.
// Neden "kontrolsüz" (uncontrolled) input: Yazarken "-" veya "1," gibi ara durumlar sayı değildir.
// Her tuşta state'e yazsaydık bunlar 0'a dönüşür, yazmak imkansızlaşırdı. Bu yüzden kutu
// kendi metnini kendisi tutuyor; değer sadece Enter'a basınca veya kutudan çıkınca işleniyor.
function SayiGirdisi({ eksen, deger, onDegis, min }) {
  function isle(e) {
    // Türkçe klavyede ondalık ayıracı virgül: "1,5" → "1.5"
    let sayi = Number(e.currentTarget.value.replace(',', '.'))
    if (e.currentTarget.value.trim() === '' || Number.isNaN(sayi)) {
      e.currentTarget.value = String(deger) // Geçersizse eski değere dön
      return
    }
    if (min !== undefined) sayi = Math.max(min, sayi)
    if (sayi !== deger) onDegis(sayi)
    else e.currentTarget.value = String(deger)
  }

  return (
    <label className="sayi">
      <span className={`eksen eksen-${eksen.toLowerCase()}`}>{eksen}</span>
      {/* key={deger}: Değer dışarıdan değişirse (ör. gizmoyla sürükleyince) kutu yeniden
          oluşturulur ve yeni değeri gösterir. defaultValue sadece ilk oluşturmada okunur. */}
      <input
        key={deger}
        type="text"
        inputMode="decimal"
        defaultValue={deger}
        onBlur={isle}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur() // blur → onBlur → isle
          if (e.key === 'Escape') {
            e.currentTarget.value = String(deger) // Vazgeç: eski değere dön
            e.currentTarget.blur()
          }
        }}
      />
    </label>
  )
}

// X / Y / Z üçlüsü. Bir eksen değişince diğer ikisini koruyup yeni bir dizi kurar.
function UcluGirdi({ baslik, birim, degerler, onDegis, min }) {
  return (
    <div className="alan">
      <div className="alan-baslik">
        {baslik} <span className="birim">{birim}</span>
      </div>
      <div className="uclu">
        {['X', 'Y', 'Z'].map((eksen, i) => (
          <SayiGirdisi
            key={eksen}
            eksen={eksen}
            deger={degerler[i]}
            min={min}
            onDegis={(yeni) => onDegis(degerler.map((d, j) => (j === i ? yeni : d)))}
          />
        ))}
      </div>
    </div>
  )
}

export default function Ozellikler({ nesne, onGuncelle }) {
  if (!nesne) {
    return (
      <div className="ozellikler">
        <div className="panel-baslik">Özellikler</div>
        <div className="bos">Bir nesne seç</div>
      </div>
    )
  }

  const temel = temelBoyut(nesne.tur)
  const guncelle = (degisiklik) => onGuncelle(nesne.id, degisiklik)

  return (
    <div className="ozellikler">
      <div className="panel-baslik">Özellikler</div>

      <div className="alan">
        <div className="alan-baslik">Ad</div>
        <input
          key={`${nesne.id}-${nesne.ad}`}
          className="ad-girdisi"
          type="text"
          defaultValue={nesne.ad}
          onBlur={(e) => {
            const ad = e.currentTarget.value.trim()
            if (ad && ad !== nesne.ad) guncelle({ ad })
            else e.currentTarget.value = nesne.ad // Boş ad olmaz
          }}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
      </div>

      <UcluGirdi
        baslik="Konum"
        birim="mm"
        degerler={nesne.konum.map((k) => yuvarla(k * MM))}
        onDegis={(mm) => guncelle({ konum: mm.map((k) => yuvarla(k / MM)) })}
      />
      <UcluGirdi
        baslik="Döndürme"
        birim="derece"
        degerler={nesne.donus}
        onDegis={(donus) => guncelle({ donus })}
      />
      <UcluGirdi
        baslik="Boyut"
        birim="mm"
        degerler={nesne.olcek.map((o, i) => yuvarla(o * temel[i]))}
        min={1} // 0 boyut nesneyi yok eder, negatif boyut ters çevirir
        onDegis={(mm) => guncelle({ olcek: mm.map((b, i) => yuvarla(b / temel[i])) })}
      />

      <div className="alan">
        <div className="alan-baslik">Renk</div>
        <input
          type="color"
          value={nesne.renk}
          // Renk seçerken onlarca ara renk gelir; etiket sayesinde tek geri al adımı olurlar.
          onChange={(e) => onGuncelle(nesne.id, { renk: e.target.value }, `renk-${nesne.id}`)}
        />
      </div>
    </div>
  )
}
