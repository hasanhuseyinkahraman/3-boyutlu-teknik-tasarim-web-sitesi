import { Canvas } from '@react-three/fiber'
import { Grid, OrbitControls } from '@react-three/drei'

export default function App() {
  return (
    // <Canvas>: R3F'in 3D çizim alanı. İçine yazılan her şey HTML değil, 3D sahnenin parçasıdır.
    // camera: kameranın başlangıç konumu [x, y, z] ve görüş açısı (fov, derece cinsinden).
    <Canvas camera={{ position: [4, 3, 6], fov: 50 }}>
      {/* Işıklar: ışık olmazsa standart materyalli nesneler simsiyah görünür. */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 10, 5]} intensity={1.2} />

      {/* Küp. mesh = şekil (geometry) + yüzey görünümü (material). */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#4a90d9" />
      </mesh>

      {/* Zemindeki ızgara (drei'den hazır bileşen). Her kare 1 birim. */}
      <Grid
        args={[20, 20]}
        cellSize={1}
        sectionSize={5}
        cellColor="#3a3a3a"
        sectionColor="#5a5a5a"
        infiniteGrid
        fadeDistance={40}
      />

      {/* Fareyle kamerayı döndürme (sol tık), kaydırma (sağ tık) ve yakınlaştırma (tekerlek). */}
      <OrbitControls makeDefault />
    </Canvas>
  )
}
