// Şekillerin geometrileri ve ölçü hesapları. 3D görünüm, ölçü çizgileri ve STL aynı geometriyi kullanır.

import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { dereceyiRadyana } from './sahne.js'

// Her şekil 1 birim yüksekliğinde. Aynı türdeki bütün nesneler tek bir geometriyi paylaşır.
export const GEOMETRILER = {
  kup: new THREE.BoxGeometry(1, 1, 1),
  silindir: new THREE.CylinderGeometry(0.5, 0.5, 1, 48),
  kure: new THREE.SphereGeometry(0.5, 32, 16),
  // Kama, Three.js'te hazır yok: dik üçgen çizip 1 birim kalınlık vererek (extrude) üretiyoruz.
  // mergeVertices şart: Outlines, köşeleri birleştirilmemiş geometrinin aslını değiştirip bozuyor.
  kama: mergeVertices(
    new THREE.ExtrudeGeometry(
      new THREE.Shape([
        new THREE.Vector2(-0.5, -0.5),
        new THREE.Vector2(0.5, -0.5),
        new THREE.Vector2(-0.5, 0.5),
      ]),
      { depth: 1, bevelEnabled: false },
    ).translate(0, 0, -0.5),
  ),
  koni: new THREE.ConeGeometry(0.5, 1, 48),
  halka: new THREE.TorusGeometry(0.38, 0.12, 16, 48),
}

// Nesnenin konum + dönüş + ölçeğini tek bir matriste toplar.
export function matrisHesapla(nesne) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(...nesne.konum),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...nesne.donus.map(dereceyiRadyana))),
    new THREE.Vector3(...nesne.olcek),
  )
}

// Verilen nesneleri tam saran kutu (bounding box). Ölçü çizgileri bu kutunun kenarlarını gösterir.
// Her köşeyi tek tek döndürüp bakıyoruz; böylece yan yatmış silindirin ölçüsü de doğru çıkar.
export function sinirKutusu(nesneler) {
  const kutu = new THREE.Box3()
  const nokta = new THREE.Vector3()
  for (const nesne of nesneler) {
    const matris = matrisHesapla(nesne)
    const koseler = GEOMETRILER[nesne.tur].attributes.position
    for (let i = 0; i < koseler.count; i++) {
      kutu.expandByPoint(nokta.fromBufferAttribute(koseler, i).applyMatrix4(matris))
    }
  }
  return kutu
}
