import { MODLAR, NESNE_TURLERI } from '../sahne.js'

export default function AracCubugu({ onEkle, mod, onModDegis }) {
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

      <span className="ayrac" />
      <span className="etiket">Gizmo:</span>
      {MODLAR.map((m) => (
        <button
          key={m.mod}
          className={m.mod === mod ? 'aktif' : ''}
          // Seçili araca tekrar basınca kapanır: gizmo hiç görünmez.
          onClick={() => onModDegis(m.mod === mod ? null : m.mod)}
        >
          {m.ad}
        </button>
      ))}

      <span className="ipucu">
        <kbd>G</kbd> taşı <kbd>R</kbd> döndür <kbd>S</kbd> ölçekle, sonra <kbd>X</kbd>
        <kbd>Y</kbd>
        <kbd>Z</kbd> eksen
      </span>
    </div>
  )
}
