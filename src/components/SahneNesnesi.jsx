import { useRef } from 'react'
import { Outlines, TransformControls } from '@react-three/drei'
import { dereceyiRadyana, radyaniDereceye, yuvarla } from '../sahne.js'

// Türe göre doğru geometriyi seçer. Hepsi 1 birim genişlik/yükseklikte.
function Geometri({ tur }) {
  if (tur === 'silindir') return <cylinderGeometry args={[0.5, 0.5, 1, 32]} />
  if (tur === 'kure') return <sphereGeometry args={[0.5, 32, 16]} />
  return <boxGeometry args={[1, 1, 1]} />
}

export default function SahneNesnesi({ nesne, secili, mod, onSec, onDonusum, gizmoRef }) {
  // ref: React'in değil, Three.js'in nesnesine (THREE.Mesh) doğrudan erişmek için.
  // Gizmo hangi nesneyi hareket ettireceğini bu ref'ten öğreniyor.
  const meshRef = useRef(null)

  // Gizmo nesneyi sürükledikçe çalışır: Three.js nesnesindeki güncel değerleri okuyup state'e yazar.
  // Böylece Özellikler panelindeki sayılar sürüklerken canlı güncellenir.
  function gizmodanOku() {
    const m = meshRef.current
    onDonusum(nesne.id, {
      konum: m.position.toArray().map(yuvarla),
      donus: [m.rotation.x, m.rotation.y, m.rotation.z].map((r) => yuvarla(radyaniDereceye(r))),
      olcek: m.scale.toArray().map(yuvarla),
    })
  }

  return (
    <>
      <mesh
        ref={meshRef}
        position={nesne.konum}
        rotation={nesne.donus.map(dereceyiRadyana)}
        scale={nesne.olcek}
        onClick={(e) => {
          e.stopPropagation()
          // Fare gizmonun üstündeyse tıklama gizmoya aittir; arkadaki nesneyi seçme.
          if (gizmoRef.current?.axis) return
          // delta: basma ile bırakma arasında farenin kaç piksel kaydığı. Sürüklemeyse seçim yapma.
          if (e.delta > 2) return
          onSec(nesne.id)
        }}
      >
        <Geometri tur={nesne.tur} />
        <meshStandardMaterial color={nesne.renk} />
        {/* thickness PİKSEL cinsinden: yakınlaşıp uzaklaşınca çerçeve hep aynı kalınlıkta görünür. */}
        {secili && <Outlines thickness={3} color="#ffa500" />}
      </mesh>

      {/* Taşı / döndür / ölçekle tutamaçları (gizmo): sadece seçili nesnede ve bir araç seçiliyse. */}
      {secili && mod && (
        <TransformControls
          ref={gizmoRef}
          object={meshRef}
          mode={mod}
          onObjectChange={gizmodanOku}
        />
      )}
    </>
  )
}
