import { Html, Line } from '@react-three/drei'
import { sinirKutusu } from '../geometri.js'
import { MM } from '../sahne.js'

const BOSLUK = 0.25 // Ölçü çizgisi parçadan ne kadar uzakta dursun (birim)
const UC = 0.08 // Çizginin iki ucundaki kısa çentiklerin yarı boyu

function OlcuCizgisi({ bas, son, centik, uzunluk, renk }) {
  const kaydir = (p, k) => p.map((d, i) => d + centik[i] * k)
  const orta = bas.map((d, i) => (d + son[i]) / 2)
  // depthTest={false}: çizgi başka parçaların arkasında kalsa da görünsün
  const ortak = { color: renk, lineWidth: 1.5, depthTest: false, renderOrder: 10 }
  return (
    <>
      <Line points={[bas, son]} {...ortak} />
      <Line points={[kaydir(bas, -UC), kaydir(bas, UC)]} {...ortak} />
      <Line points={[kaydir(son, -UC), kaydir(son, UC)]} {...ortak} />
      {/* Html: 3D noktanın ekrandaki yerine normal bir HTML yazısı koyar */}
      <Html position={orta} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <div className="olcu" style={{ borderColor: renk }}>
          {Math.round(uzunluk * MM * 10) / 10} mm
        </div>
      </Html>
    </>
  )
}

// Verilen nesneleri saran kutunun genişlik (X), yükseklik (Y) ve derinliğini (Z) gösterir.
export default function Olculer({ nesneler, gorunus }) {
  const { min, max } = sinirKutusu(nesneler)
  const sag = max.x + BOSLUK
  const sol = min.x - BOSLUK
  const on = max.z + BOSLUK
  // Ön ve yan görünüşte yatay ölçüler parçanın altında dursun; 3D ve üstte taban hizasında.
  const alt = gorunus === 'on' || gorunus === 'yan' ? min.y - BOSLUK : min.y

  // Bakış yönündeki ölçü o görünüşte tek nokta gibi görünür; onu çizmiyoruz.
  return (
    <>
      {gorunus !== 'yan' && (
        <OlcuCizgisi
          bas={[min.x, alt, on]}
          son={[max.x, alt, on]}
          centik={gorunus === 'on' ? [0, 1, 0] : [0, 0, 1]}
          uzunluk={max.x - min.x}
          renk="#e0505b"
        />
      )}
      {gorunus !== 'ust' && (
        <OlcuCizgisi
          bas={[sol, min.y, on]}
          son={[sol, max.y, on]}
          centik={gorunus === 'yan' ? [0, 0, 1] : [1, 0, 0]}
          uzunluk={max.y - min.y}
          renk="#5cb85c"
        />
      )}
      {gorunus !== 'on' && (
        <OlcuCizgisi
          bas={[sag, alt, min.z]}
          son={[sag, alt, max.z]}
          centik={gorunus === 'yan' ? [0, 1, 0] : [1, 0, 0]}
          uzunluk={max.z - min.z}
          renk="#4f7fe0"
        />
      )}
    </>
  )
}
