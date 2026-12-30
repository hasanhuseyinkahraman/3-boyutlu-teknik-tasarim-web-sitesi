import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import {
  Grid,
  Line,
  OrbitControls,
  OrthographicCamera,
  PerspectiveCamera,
} from '@react-three/drei'
import { DoubleSide, MOUSE } from 'three'
import SahneNesnesi from './SahneNesnesi.jsx'
import ModalIslem from './ModalIslem.jsx'
import Olculer from './Olculer.jsx'

// Izgaranın merkezden ne kadar uzağa kadar görüneceği (birim). Eksen çizgileri de bu uzunlukta.
const IZGARA_YARICAP = 40

const PERSPEKTIF_KONUM = [6, 5, 9]

// Ön / üst / yan görünüşlerde kameranın yeri ve ızgaranın dönüşü.
// Izgara normalde yerde (X-Z) yatar; ön ve yan görünüşte onu bize bakacak şekilde ayağa kaldırıyoruz.
const DIK_GORUNUSLER = {
  on: { konum: [0, 0, 50], izgara: [Math.PI / 2, 0, 0] },
  ust: { konum: [0, 50, 0], izgara: [0, 0, 0] },
  yan: { konum: [50, 0, 0], izgara: [0, 0, Math.PI / 2] },
}

// Farenin düğmeleri: 3D'de sol tuş döndürür; dik görünüşlerde döndürmek görünüşü bozacağı için kaydırır.
const FARE_3D = { LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN }
const FARE_DIK = { LEFT: MOUSE.PAN, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN }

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
  gorunus,
  olculerAcik,
  onSec,
  onDonusum,
  onEksenDegis,
  onIslemBitti,
  onIslemIptal,
}) {
  const seciliNesne = nesneler.find((n) => n.id === seciliId)

  const dik = DIK_GORUNUSLER[gorunus] // 3D görünüşte undefined

  // Neyin ölçüsü gösterilecek: seçili nesne; seçim yoksa dik görünüşlerde bütün tasarım.
  const gorunurler = nesneler.filter((n) => n.gorunur)
  const olculecek = seciliNesne ? gorunurler.filter((n) => n === seciliNesne) : dik ? gorunurler : []

  // Gizmonun kendisine erişim. Fare gizmonun üstündeyse gizmoRef.current.axis dolu olur ("X", "XY" gibi).
  const gizmoRef = useRef(null)

  return (
    <Canvas
      onPointerMissed={() => {
        // Gizmoya yapılan tıklama hiçbir nesneye çarpmadığı için buraya düşer; seçimi kaldırma.
        if (gizmoRef.current?.axis) return
        onSec(null)
      }}
    >
      {/* Perspektif: uzaktaki küçük görünür (göz gibi). Ortografik: uzaklık boyutu değiştirmez,
          bu yüzden teknik resimde ölçü bu görünüşlerden okunur. */}
      <PerspectiveCamera makeDefault={!dik} position={PERSPEKTIF_KONUM} fov={50} />
      {dik && (
        <OrthographicCamera key={gorunus} makeDefault position={dik.konum} zoom={110} far={200} />
      )}

      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 10, 7]} intensity={2.6} />

      {/* Listedeki her görünür nesne için bir 3D nesne çiz. key: React'in nesneleri ayırt etmesi için.
          Gizli nesneleri hiç çizmiyoruz; sadece görünmez yapsaydık tıklamaları yine yakalayabilirlerdi. */}
      {gorunurler.map((nesne) => (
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
        rotation={dik?.izgara ?? [0, 0, 0]}
        side={DoubleSide}
        cellSize={1}
        cellThickness={1}
        sectionSize={5}
        cellColor="#50506a"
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
      <OrbitControls
        key={gorunus}
        makeDefault
        enableRotate={!dik}
        mouseButtons={dik ? FARE_DIK : FARE_3D}
      />

      {olculerAcik && olculecek.length > 0 && <Olculer nesneler={olculecek} gorunus={gorunus} />}
    </Canvas>
  )
}
