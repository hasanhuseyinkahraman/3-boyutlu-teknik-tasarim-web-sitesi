import { useState } from 'react'
import { nesneOlustur } from './sahne.js'
import AracCubugu from './components/AracCubugu.jsx'
import Viewport from './components/Viewport.jsx'
import Outliner from './components/Outliner.jsx'

export default function App() {
  // State (durum): değiştiğinde React'in ekranı yeniden çizdiği veriler.
  // Sahnedeki tüm nesneler bu tek listede duruyor. Hem 3D görünüm hem Outliner bu listeyi okur.
  const [nesneler, setNesneler] = useState(() => [nesneOlustur('kup', [])])
  const [seciliId, setSeciliId] = useState(null)

  function nesneEkle(tur) {
    const yeni = nesneOlustur(tur, nesneler)
    // State'i doğrudan değiştirmiyoruz (push yok); eski liste + yeni nesneden YENİ bir liste kuruyoruz.
    setNesneler([...nesneler, yeni])
    setSeciliId(yeni.id) // Blender'daki gibi yeni eklenen nesne seçili gelsin.
  }

  function gorunurlukDegistir(id) {
    setNesneler(
      nesneler.map((n) => (n.id === id ? { ...n, gorunur: !n.gorunur } : n)),
    )
  }

  return (
    <div className="duzen">
      {/* tabIndex: panelin tıklanınca "odak" alabilmesi için. Aktif panel CSS'te çerçeveyle belli olur. */}
      <header className="panel ust" tabIndex={0}>
        <AracCubugu onEkle={nesneEkle} />
      </header>

      <main className="panel viewport" tabIndex={0}>
        <Viewport nesneler={nesneler} seciliId={seciliId} onSec={setSeciliId} />
      </main>

      <aside className="panel yan" tabIndex={0}>
        <Outliner
          nesneler={nesneler}
          seciliId={seciliId}
          onSec={setSeciliId}
          onGorunurlukDegistir={gorunurlukDegistir}
        />
      </aside>
    </div>
  )
}
