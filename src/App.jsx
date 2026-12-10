import { useEffect, useState } from 'react'
import { ISLEM_TUSLARI, nesneOlustur } from './sahne.js'
import AracCubugu from './components/AracCubugu.jsx'
import Viewport from './components/Viewport.jsx'
import Outliner from './components/Outliner.jsx'
import Ozellikler from './components/Ozellikler.jsx'

export default function App() {
  // State (durum): değiştiğinde React'in ekranı yeniden çizdiği veriler.
  // Sahnedeki tüm nesneler bu tek listede duruyor. 3D görünüm, Outliner ve Özellikler bu listeyi okur.
  const [nesneler, setNesneler] = useState(() => [nesneOlustur('kup', [])])
  const [seciliId, setSeciliId] = useState(null)
  const [mod, setMod] = useState(null) // Gizmo: null (kapalı) / translate / rotate / scale
  const [islem, setIslem] = useState(null) // Klavyeyle düzenleme: null ya da { id, tip }
  const [eksen, setEksen] = useState(null) // Düzenlemede kilitli eksen: null / 'x' / 'y' / 'z'

  const seciliNesne = nesneler.find((n) => n.id === seciliId) ?? null

  function nesneEkle(tur) {
    const yeni = nesneOlustur(tur, nesneler)
    // State'i doğrudan değiştirmiyoruz (push yok); eski liste + yeni nesneden YENİ bir liste kuruyoruz.
    setNesneler([...nesneler, yeni])
    setSeciliId(yeni.id) // Blender'daki gibi yeni eklenen nesne seçili gelsin.
  }

  // Bir nesnenin bazı alanlarını değiştirir: guncelle(3, { renk: '#ff0000' })
  // setNesneler'e değer değil FONKSİYON veriyoruz: (onceki) => yeni liste.
  // Gizmo sürüklenirken saniyede onlarca güncelleme gelir; fonksiyon biçimi her seferinde
  // en güncel listeyle çalışılmasını garanti eder, araya giren güncellemeler kaybolmaz.
  function guncelle(id, degisiklik) {
    setNesneler((onceki) => onceki.map((n) => (n.id === id ? { ...n, ...degisiklik } : n)))
  }

  function gorunurlukDegistir(id) {
    setNesneler((onceki) => onceki.map((n) => (n.id === id ? { ...n, gorunur: !n.gorunur } : n)))
  }

  // Klavye kısayolları: G = taşı, R = döndür, S = ölçekle (Blender'daki harfler).
  // Seçili bir nesne varken basılınca nesne doğrudan fareyi takip etmeye başlar.
  // useEffect: bileşen ekrana gelince dinleyiciyi ekle, ekrandan kalkınca kaldır (return kısmı).
  useEffect(() => {
    function tusaBasildi(e) {
      if (islem) return // Düzenleme sürerken tuşları ModalIslem yönetiyor
      // Bir yazı kutusuna yazarken "s" harfi düzenleme başlatmasın.
      if (e.target instanceof HTMLInputElement) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const bulunan = ISLEM_TUSLARI[e.key.toLowerCase()]
      if (!bulunan || !seciliNesne?.gorunur) return
      e.preventDefault()
      setEksen(null)
      setIslem({ id: Date.now(), tip: bulunan.tip })
    }
    window.addEventListener('keydown', tusaBasildi)
    return () => window.removeEventListener('keydown', tusaBasildi)
  }, [islem, seciliNesne])

  // Ekrandaki bilgi şeridi için: işlemin Türkçe adı
  const islemAdi = islem
    ? Object.values(ISLEM_TUSLARI).find((t) => t.tip === islem.tip).ad
    : null

  return (
    <div className="duzen">
      {/* tabIndex: panelin tıklanınca "odak" alabilmesi için. Aktif panel CSS'te çerçeveyle belli olur. */}
      <header className="panel ust" tabIndex={0}>
        <AracCubugu onEkle={nesneEkle} mod={mod} onModDegis={setMod} />
      </header>

      <main className="panel viewport" tabIndex={0}>
        <Viewport
          nesneler={nesneler}
          seciliId={seciliId}
          mod={mod}
          islem={islem}
          eksen={eksen}
          onSec={setSeciliId}
          onDonusum={guncelle}
          onEksenDegis={setEksen}
          onIslemBitti={() => setIslem(null)}
        />

        {/* Düzenleme sürerken ne yapıldığını ve nasıl bitirileceğini göster. */}
        {islem && (
          <div className="islem-seridi">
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
          </div>
        )}
      </main>

      <aside className="panel outliner-panel" tabIndex={0}>
        <Outliner
          nesneler={nesneler}
          seciliId={seciliId}
          onSec={setSeciliId}
          onGorunurlukDegistir={gorunurlukDegistir}
        />
      </aside>

      <aside className="panel ozellikler-panel" tabIndex={0}>
        <Ozellikler nesne={seciliNesne} onGuncelle={guncelle} />
      </aside>
    </div>
  )
}
