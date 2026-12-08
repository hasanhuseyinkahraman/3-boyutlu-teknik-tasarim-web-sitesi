import { Canvas } from '@react-three/fiber'
import { Grid, Line, OrbitControls } from '@react-three/drei'
import SahneNesnesi from './SahneNesnesi.jsx'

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

export default function Viewport({ nesneler, seciliId, onSec }) {
  return (
    <Canvas
      camera={{ position: [6, 5, 9], fov: 50 }}
      // Hiçbir nesneye denk gelmeyen tıklamada seçimi kaldır.
      onPointerMissed={() => onSec(null)}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 10, 5]} intensity={1.2} />

      {/* Listedeki her görünür nesne için bir 3D nesne çiz. key: React'in nesneleri ayırt etmesi için.
          Gizli nesneleri hiç çizmiyoruz; sadece görünmez yapsaydık tıklamaları yine yakalayabilirlerdi. */}
      {nesneler.filter((nesne) => nesne.gorunur).map((nesne) => (
        <SahneNesnesi
          key={nesne.id}
          nesne={nesne}
          secili={nesne.id === seciliId}
          onSec={onSec}
        />
      ))}

      <Grid
        args={[20, 20]}
        cellSize={1}
        sectionSize={5}
        cellColor="#3a3a3a"
        sectionColor="#5a5a5a"
        infiniteGrid
        fadeDistance={IZGARA_YARICAP}
        // fadeFrom: ızgaranın soluklaşmaya başladığı merkez. 1 = kamera (kamerayla kayar), 0 = dünya orijini (sabit).
        fadeFrom={0}
      />
      <Eksenler />
      <OrbitControls makeDefault />
    </Canvas>
  )
}
