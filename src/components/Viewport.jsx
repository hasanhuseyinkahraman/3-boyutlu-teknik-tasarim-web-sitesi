import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Grid, Line, OrbitControls } from '@react-three/drei'
import SahneNesnesi from './SahneNesnesi.jsx'
import ModalIslem from './ModalIslem.jsx'

// Izgaranın merkezden ne kadar uzağa kadar görüneceği (birim). Eksen çizgileri de bu uzunlukta.
const IZGARA_YARICAP = 40

// Zemindeki eksen çizgileri: kırmızı = X ekseni, mavi = Z ekseni (Three.js'in standart renkleri).
// y = 0.001: çizgiyi zeminden çok az yukarı alıyoruz; tam aynı yükseklikte olsaydı
// ızgarayla çakışıp titreşirdi (z-fighting).
function Eksenler() {
  const r = IZGARA_YARICAP
  return (
    <>
      <Line points={[[-r, 0.001, 0], [r, 0.001, 0]]} color="#e0505b" lineWidth={1.5} />
      <Line points={[[0, 0.001, -r], [0, 0.001, r]]} color="#4f7fe0" lineWidth={1.5} />
    </>
  )
}

export default function Viewport({
  nesneler,
  seciliId,
  mod,
  islem,
  eksen,
  onSec,
  onDonusum,
  onEksenDegis,
  onIslemBitti,
  onIslemIptal,
}) {
  const seciliNesne = nesneler.find((n) => n.id === seciliId)

  // Gizmonun kendisine erişim. Fare gizmonun üstündeyse gizmoRef.current.axis dolu olur ("X", "XY" gibi).
  const gizmoRef = useRef(null)

  return (
    <Canvas
      camera={{ position: [6, 5, 9], fov: 50 }}
      onPointerMissed={() => {
        // Gizmoya yapılan tıklama hiçbir nesneye çarpmadığı için buraya düşer; seçimi kaldırma.
        if (gizmoRef.current?.axis) return
        onSec(null)
      }}
    >
      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 10, 7]} intensity={2.6} />

      {/* Listedeki her görünür nesne için bir 3D nesne çiz. key: React'in nesneleri ayırt etmesi için.
          Gizli nesneleri hiç çizmiyoruz; sadece görünmez yapsaydık tıklamaları yine yakalayabilirlerdi. */}
      {nesneler.filter((nesne) => nesne.gorunur).map((nesne) => (
        <SahneNesnesi
          key={nesne.id}
          nesne={nesne}
          secili={nesne.id === seciliId}
          // Klavyeyle düzenleme sürerken gizmoyu gösterme; iki farklı araç aynı anda karışıklık yaratır.
          mod={islem ? null : mod}
          onSec={onSec}
          onDonusum={onDonusum}
          gizmoRef={gizmoRef}
        />
      ))}

      <Grid
        args={[20, 20]}
        cellSize={1}
        sectionSize={5}
        cellColor="#4a4a5c"
        sectionColor="#74748c"
        infiniteGrid
        fadeDistance={IZGARA_YARICAP}
        // fadeFrom: ızgaranın soluklaşmaya başladığı merkez. 1 = kamera (kamerayla kayar), 0 = dünya orijini (sabit).
        fadeFrom={0}
      />
      <Eksenler />

      {/* G / R / S ile başlatılan düzenleme. key: her yeni işlem sıfırdan başlasın. */}
      {islem && seciliNesne && (
        <ModalIslem
          key={islem.id}
          tip={islem.tip}
          nesne={seciliNesne}
          eksen={eksen}
          onEksenDegis={onEksenDegis}
          onGuncelle={(degisiklik) => onDonusum(seciliNesne.id, degisiklik, islem.id)}
          onBitir={onIslemBitti}
          onIptal={onIslemIptal}
        />
      )}
      {/* makeDefault: gizmo sürüklenirken drei bu kontrolü otomatik kapatır, kamera dönmez. */}
      <OrbitControls makeDefault />
    </Canvas>
  )
}
