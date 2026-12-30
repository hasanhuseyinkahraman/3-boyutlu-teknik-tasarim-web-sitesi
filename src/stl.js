// STL: 3D yazıcı programlarının okuduğu dosya biçimi. İçinde sadece üçgenler vardır; renk ve ad yoktur.

import * as THREE from 'three'
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js'
import { GEOMETRILER, matrisHesapla } from './geometri.js'
import { MM } from './sahne.js'

export function stlOlustur(nesneler) {
  const grup = new THREE.Group()
  for (const nesne of nesneler.filter((n) => n.gorunur)) {
    const mesh = new THREE.Mesh(GEOMETRILER[nesne.tur])
    mesh.applyMatrix4(matrisHesapla(nesne))
    grup.add(mesh)
  }
  grup.scale.setScalar(MM) // Birim → mm
  grup.rotation.x = Math.PI / 2 // Bizde yukarı Y, 3D yazıcılarda Z; modeli çevirip ayağa kaldır
  grup.updateMatrixWorld(true)

  return new Blob([new STLExporter().parse(grup, { binary: true })], { type: 'model/stl' })
}
