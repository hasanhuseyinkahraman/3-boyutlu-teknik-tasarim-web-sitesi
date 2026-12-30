import { useEffect, useState } from 'react'
import { GORUNUSLER, ISLEM_TUSLARI, kopyaOlustur, nesneOlustur } from './sahne.js'
import { indir, metindenOku, sahneDosyasi } from './kayit.js'
import { ornekAraba } from './ornekAraba.js'
import { stlOlustur } from './stl.js'
import { useSahne } from './useSahne.js'
import AracCubugu from './components/AracCubugu.jsx'
import Viewport from './components/Viewport.jsx'
import Outliner from './components/Outliner.jsx'
import Ozellikler from './components/Ozellikler.jsx'

// Metin yazılan bir kutuda mıyız? (Renk kutusu da <input> ama ona yazı yazılmaz.)
const yaziYaziliyor = (e) => e.target instanceof HTMLInputElement && e.target.type === 'text'

export default function App() {
  // Sahnedeki tüm nesneler tek listede (useSahne). 3D görünüm, Outliner ve Özellikler onu okur.
  const sahne = useSahne()
  const { nesneler } = sahne

  // Bunlar sahnenin parçası değil, arayüzün durumu; kaydedilmez ve geri alınmaz.
  const [seciliId, setSeciliId] = useState(null)
  const [mod, setMod] = useState(null) // Gizmo: null (kapalı) / translate / rotate / scale
  const [islem, setIslem] = useState(null) // Klavyeyle düzenleme: null ya da { id, tip }
  const [eksen, setEksen] = useState(null) // Düzenlemede kilitli eksen: null / 'x' / 'y' / 'z'

  const [gorunus, setGorunus] = useState('3d') // 3d / on / ust / yan
  const [olculerAcik, setOlculerAcik] = useState(true)

  const seciliNesne = nesneler.find((n) => n.id === seciliId) ?? null

  function nesneEkle(tur) {
    const yeni = nesneOlustur(tur, nesneler)
    sahne.ekle(yeni)
    setSeciliId(yeni.id) // Blender'daki gibi yeni eklenen nesne seçili gelsin.
  }

  function islemBaslat(tip) {
    setEksen(null)
    setIslem({ id: `islem-${Date.now()}`, tip })
  }

  function cogalt(kaydir) {
    if (!seciliNesne) return
    const kopya = kopyaOlustur(seciliNesne, nesneler, kaydir)
    sahne.ekle(kopya)
    setSeciliId(kopya.id)
  }

  function sil() {
    if (!seciliNesne) return
    sahne.sil(seciliNesne.id)
    setSeciliId(null)
  }

  function sahneyiDegistir(yeniListe) {
    sahne.sahneyiDegistir(yeniListe)
    setSeciliId(null)
  }

  async function dosyaAc(dosya) {
    try {
      sahneyiDegistir(metindenOku(await dosya.text()))
    } catch (hata) {
      alert(`Dosya açılamadı. ${hata instanceof SyntaxError ? 'JSON biçimi bozuk.' : hata.message}`)
    }
  }

  // Klavye kısayolları. Bağımlılık dizisi yok: her çizimde dinleyici yenilenir,
  // böylece içindeki fonksiyonlar hep güncel sahneyi görür.
  useEffect(() => {
    function tusaBasildi(e) {
      if (islem) return // Düzenleme sürerken tuşları ModalIslem yönetiyor
      if (yaziYaziliyor(e)) return // Ad yazarken "s" harfi düzenleme başlatmasın
      const tus = e.key.toLowerCase()

      if (e.ctrlKey || e.metaKey) {
        if (tus === 'z' && !e.shiftKey) sahne.geriAl()
        else if (tus === 'y' || (tus === 'z' && e.shiftKey)) sahne.yinele()
        else return
        e.preventDefault()
        return
      }
      if (e.altKey) return

      const yeniGorunus = GORUNUSLER.find((g) => g.tus === e.key)
      if (yeniGorunus) {
        setGorunus(yeniGorunus.gorunus)
        return
      }
      if (!seciliNesne) return

      if (tus === 'delete') {
        sil()
      } else if (tus === 'd' && e.shiftKey && seciliNesne.gorunur) {
        // Blender'daki gibi: kopya tam üstte oluşur ve hemen fareyi takip etmeye başlar.
        cogalt(0)
        islemBaslat('tasi')
      } else if (Object.hasOwn(ISLEM_TUSLARI, tus) && !e.shiftKey && seciliNesne.gorunur) {
        islemBaslat(ISLEM_TUSLARI[tus].tip)
      } else {
        return
      }
      e.preventDefault()
    }
    window.addEventListener('keydown', tusaBasildi)
    return () => window.removeEventListener('keydown', tusaBasildi)
  })

  // Ekrandaki bilgi şeridi için: işlemin Türkçe adı
  const islemAdi = islem
    ? Object.values(ISLEM_TUSLARI).find((t) => t.tip === islem.tip).ad
    : null

  return (
    <div className="duzen">
      {/* tabIndex: panelin tıklanınca "odak" alabilmesi için. Aktif panel CSS'te çerçeveyle belli olur. */}
      <header className="panel ust" tabIndex={0}>
        <AracCubugu
          mod={mod}
          seciliVar={seciliNesne !== null}
          geriAlinabilir={sahne.geriAlinabilir}
          yinelenebilir={sahne.yinelenebilir}
          onEkle={nesneEkle}
          onModDegis={setMod}
          // Butonla çoğaltınca kopyayı 1 birim yana koy; tam üstte olsaydı fark edilmezdi.
          onCogalt={() => cogalt(1)}
          onSil={sil}
          onGeriAl={sahne.geriAl}
          onYinele={sahne.yinele}
          onYeni={() => sahneyiDegistir([])}
          onIndir={() => indir(sahneDosyasi(nesneler), 'sahne.json')}
          sahneBos={!nesneler.some((n) => n.gorunur)}
          onStl={() => indir(stlOlustur(nesneler), 'tasarim.stl')}
          onDosyaAc={dosyaAc}
          onOrnekAraba={() => sahneyiDegistir(ornekAraba())}
        />
      </header>

      <main className="panel viewport" tabIndex={0}>
        <Viewport
          nesneler={nesneler}
          seciliId={seciliId}
          mod={mod}
          islem={islem}
          eksen={eksen}
          gorunus={gorunus}
          olculerAcik={olculerAcik}
          onSec={setSeciliId}
          onDonusum={sahne.guncelle}
          onEksenDegis={setEksen}
          onIslemBitti={() => setIslem(null)}
          onIslemIptal={() => {
            sahne.vazgec(islem.id)
            setIslem(null)
          }}
        />

        <div className="gorunus-dugmeleri">
          {GORUNUSLER.map((g) => (
            <button
              key={g.gorunus}
              className={g.gorunus === gorunus ? 'aktif' : ''}
              title={`Kısayol: ${g.tus}`}
              onClick={() => setGorunus(g.gorunus)}
            >
              {g.ad}
            </button>
          ))}
          <button
            className={olculerAcik ? 'aktif' : ''}
            onClick={() => setOlculerAcik(!olculerAcik)}
          >
            Ölçüler
          </button>
          <span className="olcek-bilgisi">1 kare = 100 mm</span>
        </div>

        {/* Düzenleme sürerken ne yapıldığını ve nasıl bitirileceğini, yoksa kısayolları göster. */}
        <div className="islem-seridi">
          {islem ? (
            <>
              <strong>{islemAdi}</strong>
              {eksen ? (
                <span className={`eksen-${eksen}`}> · {eksen.toUpperCase()} ekseni</span>
              ) : (
                <span> · serbest</span>
              )}
              <span className="soluk">
                {' '}
                — X/Y/Z: eksen · Ctrl: adım adım · Sol tık/Enter: onayla · Sağ tık/Esc: iptal
              </span>
            </>
          ) : (
            <span className="soluk">
              {seciliNesne
                ? 'G: taşı · R: döndür · S: ölçekle · Shift+D: çoğalt · Delete: sil · Ctrl+Z: geri al'
                : `Seçmek için tıkla · Sol tuşla ${gorunus === '3d' ? 'döndür' : 'kaydır'} · Tekerlekle yakınlaş · 0-3: görünüş`}
            </span>
          )}
        </div>
      </main>

      <aside className="panel outliner-panel" tabIndex={0}>
        <Outliner
          nesneler={nesneler}
          seciliId={seciliId}
          onSec={setSeciliId}
          onGorunurlukDegistir={(nesne) => sahne.guncelle(nesne.id, { gorunur: !nesne.gorunur })}
        />
      </aside>

      <aside className="panel ozellikler-panel" tabIndex={0}>
        <Ozellikler nesne={seciliNesne} onGuncelle={sahne.guncelle} />
      </aside>
    </div>
  )
}
