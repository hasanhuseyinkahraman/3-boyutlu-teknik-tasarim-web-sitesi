// Blender'daki Outliner'ın sade hali: sahnedeki nesnelerin listesi.
export default function Outliner({ nesneler, seciliId, onSec, onGorunurlukDegistir }) {
  return (
    <div className="outliner">
      <div className="panel-baslik">Outliner</div>

      {nesneler.length === 0 && <div className="bos">Sahnede nesne yok</div>}

      <ul>
        {nesneler.map((nesne) => (
          <li
            key={nesne.id}
            className={nesne.id === seciliId ? 'secili' : ''}
            onClick={() => onSec(nesne.id)}
          >
            <span className="renk-nokta" style={{ background: nesne.renk }} />
            <span className={nesne.gorunur ? 'ad' : 'ad gizli'}>{nesne.ad}</span>
            <button
              className="goz"
              title={nesne.gorunur ? 'Gizle' : 'Göster'}
              onClick={(e) => {
                // Göz butonuna basmak satırı da seçmesin.
                e.stopPropagation()
                onGorunurlukDegistir(nesne.id)
              }}
            >
              {nesne.gorunur ? '👁' : '—'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
