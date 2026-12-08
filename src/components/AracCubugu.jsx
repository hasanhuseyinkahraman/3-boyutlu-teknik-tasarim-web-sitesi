import { NESNE_TURLERI } from '../sahne.js'

export default function AracCubugu({ onEkle }) {
  return (
    <div className="arac-cubugu">
      <span className="baslik">3D Teknik Tasarım</span>
      <span className="ayrac" />
      <span className="etiket">Ekle:</span>
      {/* NESNE_TURLERI nesnesindeki her tür için bir buton üret. */}
      {Object.entries(NESNE_TURLERI).map(([tur, bilgi]) => (
        <button key={tur} onClick={() => onEkle(tur)}>
          {bilgi.ad}
        </button>
      ))}
    </div>
  )
}
