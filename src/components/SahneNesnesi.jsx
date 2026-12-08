import { Outlines } from '@react-three/drei'

// Türe göre doğru geometriyi seçer. Hepsi 1 birim genişlik/yükseklikte.
function Geometri({ tur }) {
  if (tur === 'silindir') return <cylinderGeometry args={[0.5, 0.5, 1, 32]} />
  if (tur === 'kure') return <sphereGeometry args={[0.5, 32, 16]} />
  return <boxGeometry args={[1, 1, 1]} />
}

export default function SahneNesnesi({ nesne, secili, onSec }) {
  return (
    <mesh
      position={nesne.konum}
      onClick={(e) => {
        // Tıklama, ışın (ray) arkadaki nesnelere de çarpabilir.
        // stopPropagation: sadece en öndeki nesne seçilsin, arkadakilere iletilmesin.
        e.stopPropagation()
        onSec(nesne.id)
      }}
    >
      <Geometri tur={nesne.tur} />
      <meshStandardMaterial color={nesne.renk} />
      {/* Seçili nesnenin etrafına Blender'daki gibi turuncu çerçeve çiz.
          thickness PİKSEL cinsinden: yakınlaşıp uzaklaşınca çerçeve hep aynı kalınlıkta görünür. */}
      {secili && <Outlines thickness={3} color="#ffa500" />}
    </mesh>
  )
}
