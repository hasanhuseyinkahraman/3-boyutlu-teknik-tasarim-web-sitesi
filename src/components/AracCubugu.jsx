import { useRef } from 'react'
import { MODLAR, NESNE_TURLERI } from '../sahne.js'

export default function AracCubugu({
  mod,
  seciliVar,
  geriAlinabilir,
  yinelenebilir,
  onEkle,
  onModDegis,
  onCogalt,
  onSil,
  onGeriAl,
  onYinele,
  onYeni,
  onIndir,
  sahneBos,
  onStl,
  onDosyaAc,
  onOrnekAraba,
}) {
  // Tarayıcının dosya seçme kutusu çirkin; onu gizleyip kendi butonumuzla tıklatıyoruz.
  const dosyaRef = useRef(null)

  return (
    <div className="arac-cubugu">
      <div className="grup">
        <span className="etiket">Ekle</span>
        {/* NESNE_TURLERI nesnesindeki her tür için bir buton üret. */}
        {Object.entries(NESNE_TURLERI).map(([tur, bilgi]) => (
          <button key={tur} onClick={() => onEkle(tur)}>
            {bilgi.ad}
          </button>
        ))}
      </div>

      <div className="grup">
        <span className="etiket">Gizmo</span>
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
      </div>

      <div className="grup">
        <span className="etiket">Düzen</span>
        <button disabled={!seciliVar} onClick={onCogalt} title="Shift+D">
          Çoğalt
        </button>
        <button disabled={!seciliVar} onClick={onSil} title="Delete">
          Sil
        </button>
        <button disabled={!geriAlinabilir} onClick={onGeriAl} title="Ctrl+Z">
          Geri al
        </button>
        <button disabled={!yinelenebilir} onClick={onYinele} title="Ctrl+Y">
          Yinele
        </button>
      </div>

      <div className="grup">
        <span className="etiket">Sahne</span>
        <button onClick={onYeni}>Yeni</button>
        <button onClick={() => dosyaRef.current.click()}>Aç</button>
        <button onClick={onIndir}>İndir</button>
        <button disabled={sahneBos} onClick={onStl} title="3D yazıcı dosyası indir">
          STL
        </button>
        <button onClick={onOrnekAraba}>Örnek araba</button>
        <input
          ref={dosyaRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const dosya = e.target.files[0]
            e.target.value = '' // Aynı dosya tekrar seçilirse de onChange çalışsın
            if (dosya) onDosyaAc(dosya)
          }}
        />
      </div>
    </div>
  )
}
