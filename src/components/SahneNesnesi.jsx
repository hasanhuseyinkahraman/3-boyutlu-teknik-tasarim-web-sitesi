import { useRef } from 'react'
import { Outlines, TransformControls } from '@react-three/drei'
import { GEOMETRILER } from '../geometri.js'
import { dereceyiRadyana, radyaniDereceye, yuvarla } from '../sahne.js'

export default function SahneNesnesi({ nesne, secili, mod, onSec, onDonusum, gizmoRef }) {
  // ref: React'in değil, Three.js'in nesnesine (THREE.Mesh) doğrudan erişmek için.
  // Gizmo hangi nesneyi hareket ettireceğini bu ref'ten öğreniyor.
  const meshRef = useRef(null)

  // Her sürüklemenin etiketi; geri al, aynı etiketli değişiklikleri tek adım sayar.
  const suruklemeRef = useRef(null)

  // Gizmo nesneyi sürükledikçe çalışır: Three.js nesnesindeki güncel değerleri okuyup state'e yazar.
  // Böylece Özellikler panelindeki sayılar sürüklerken canlı güncellenir.
  function gizmodanOku() {
    const m = meshRef.current
    const yeni = {
      konum: m.position.toArray().map(yuvarla),
      donus: [m.rotation.x, m.rotation.y, m.rotation.z].map((r) => yuvarla(radyaniDereceye(r))),
      olcek: m.scale.toArray().map((s) => Math.max(0.01, yuvarla(s))),
    }
    onDonusum(nesne.id, yeni, suruklemeRef.current)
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
        <primitive object={GEOMETRILER[nesne.tur]} attach="geometry" />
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
          onMouseDown={() => {
            suruklemeRef.current = `gizmo-${Date.now()}`
          }}
          onObjectChange={gizmodanOku}
        />
      )}
    </>
  )
}
