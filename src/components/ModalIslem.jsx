// Blender tarzı klavyeyle düzenleme: G (taşı), R (döndür), S (ölçekle).
// İşlem başlayınca nesne fareyi takip eder; X / Y / Z ile eksen kilitlenir.
// Sol tık / Enter: onayla. Sağ tık / Esc: iptal (nesne başlangıç haline döner).
// Ctrl basılıyken değerler adım adım ilerler (snap).
//
// Bu bileşen ekrana bir şey çizmez; sadece fareyi dinleyip nesnenin değerlerini hesaplar.
// <Canvas> içinde durmalı, çünkü kameraya (useThree) ihtiyacı var.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { dereceyiRadyana, radyaniDereceye, yuvarla } from '../sahne.js'

const EKSENLER = {
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1),
}
const EKSEN_SIRASI = { x: 0, y: 1, z: 2 }

// Ctrl basılıyken kullanılan adımlar
const SNAP = { tasi: 0.5, dondur: 15, olcek: 0.1 }
const adimla = (deger, adim) => Math.round(deger / adim) * adim

export default function ModalIslem({ tip, nesne, eksen, onEksenDegis, onGuncelle, onBitir, onIptal }) {
  const { camera, gl, get } = useThree()

  // İşlem başladığı andaki durum. useState(() => ...) sadece ilk çizimde çalışır;
  // sonradan nesne değişse de "başlangıç" sabit kalır; bütün hesaplar buna göre yapılır.
  const [baslangic] = useState(() => ({
    konum: nesne.konum,
    donus: nesne.donus,
    olcek: nesne.olcek,
    fare: get().pointer.clone(), // Farenin son konumu, NDC cinsinden (aşağıda açıklama var)
  }))

  // Farenin bildiğimiz son konumu. Eksen değişince fare kıpırdamasa da buradan yeniden hesaplıyoruz.
  const sonFare = useRef(baslangic.fare)

  // "En güncel fonksiyonlar" ref'i. App her çizimde bu fonksiyonları YENİDEN oluşturur.
  // Onları aşağıdaki effect'in bağımlılıklarına koysaydık, fare her kıpırdadığında
  // (state değişir → App yeniden çizilir → yeni fonksiyonlar) effect baştan kurulurdu.
  // Ref'te tutunca effect sadece tip veya eksen değişince yeniden kurulur.
  const geriCagir = useRef({ onGuncelle, onBitir, onIptal, onEksenDegis })
  useLayoutEffect(() => {
    geriCagir.current = { onGuncelle, onBitir, onIptal, onEksenDegis }
  })

  // İşlem sürerken kamera dönmesin. Kamera kontrolünü (OrbitControls) effect çalıştığı anda
  // get() ile alıyoruz; bu bir Three.js nesnesi, React'in verisi değil, değiştirmek güvenli.
  useEffect(() => {
    const kontrol = get().controls
    if (!kontrol) return
    kontrol.enabled = false
    return () => {
      kontrol.enabled = true
    }
  }, [get])

  useEffect(() => {
    const tuval = gl.domElement
    const raycaster = new THREE.Raycaster()
    const merkez = new THREE.Vector3(...baslangic.konum)
    const kameraYonu = camera.getWorldDirection(new THREE.Vector3())
    // Fonksiyonları her çağrıldıkları anda ref'ten oku; böylece hep en günceli çalışır.
    const onGuncelle = (d) => geriCagir.current.onGuncelle(d)
    const onBitir = () => geriCagir.current.onBitir()
    const iptal = () => geriCagir.current.onIptal()
    const onEksenDegis = (e) => geriCagir.current.onEksenDegis(e)

    // NDC (Normalized Device Coordinates): tuvalin sol kenarı -1, sağ kenarı +1;
    // alt kenarı -1, üst kenarı +1. Three.js ekran konumlarını bu birimde ister.
    function ndcHesapla(e) {
      const r = tuval.getBoundingClientRect()
      return new THREE.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1, // Ekranda y aşağı artar, NDC'de yukarı
      )
    }

    // NDC → piksel (merkez 0,0). Açı ve uzaklık hesabı için gerekli;
    // NDC'de yatay ve dikey birimler eşit değil (ekran geniş olduğu için).
    function piksel(ndc) {
      const r = tuval.getBoundingClientRect()
      return new THREE.Vector2((ndc.x * r.width) / 2, (ndc.y * r.height) / 2)
    }

    // Fareden sahneye ışın gönderip bir düzlemle kesiştiği noktayı bulur.
    function duzlemdeNokta(ndc, duzlem) {
      raycaster.setFromCamera(ndc, camera)
      return raycaster.ray.intersectPlane(duzlem, new THREE.Vector3())
    }

    function hesapla(fare, snap) {
      const a = eksen ? EKSENLER[eksen] : null

      if (tip === 'tasi') {
        // Nesnenin içinden geçen bir düzlem kuruyoruz, fare bu düzlem üzerinde kayıyor.
        // Eksen yoksa: kameraya dik düzlem (ekranda nereye çekersen oraya gider).
        // Eksen varsa: o ekseni içeren ve kameraya en çok bakan düzlem; sonra hareketin
        // sadece eksen yönündeki kısmını alıyoruz.
        let normal = kameraYonu.clone()
        if (a) {
          const n = a.clone().cross(kameraYonu).cross(a)
          if (n.lengthSq() > 1e-6) normal = n.normalize()
        }
        const duzlem = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, merkez)
        const ilk = duzlemdeNokta(baslangic.fare, duzlem)
        const simdi = duzlemdeNokta(fare, duzlem)
        if (!ilk || !simdi) return

        let fark = simdi.sub(ilk)
        if (a) fark = a.clone().multiplyScalar(fark.dot(a))
        let konum = merkez.clone().add(fark).toArray()
        // Eksen kilitliyse sadece o ekseni yuvarla; diğerleri olduğu gibi kalsın.
        if (snap) {
          konum = konum.map((k, j) =>
            !a || j === EKSEN_SIRASI[eksen] ? adimla(k, SNAP.tasi) : k,
          )
        }
        onGuncelle({ konum: konum.map(yuvarla) })
      }

      if (tip === 'dondur') {
        // Nesnenin ekrandaki merkezi etrafında farenin taradığı açı.
        const c = piksel(merkez.clone().project(camera))
        const v0 = piksel(baslangic.fare).sub(c)
        const v1 = piksel(fare).sub(c)
        let aci = Math.atan2(v1.y, v1.x) - Math.atan2(v0.y, v0.x)

        // Ekranda saat yönünün tersi = ekseni bize bakan döndürme (sağ el kuralı).
        // Eksen bizden uzağa bakıyorsa yönü ters çevir.
        const donmeEkseni = a ?? kameraYonu.clone().negate()
        if (donmeEkseni.dot(kameraYonu) > 0) aci = -aci
        let derece = radyaniDereceye(aci)
        if (snap) derece = adimla(derece, SNAP.dondur)

        let donus
        if (a) {
          // Eksen kilitliyse sadece o eksenin açısına ekle: paneldeki sayılarla birebir uyumlu.
          const i = EKSEN_SIRASI[eksen]
          donus = baslangic.donus.map((d, j) => (j === i ? d + derece : d))
        } else {
          // Eksen yoksa ekrana dik eksen etrafında döndür. Bunu açılarla değil
          // quaternion (dörtlü) ile yapıyoruz; keyfi bir eksen etrafında döndürmenin güvenli yolu bu.
          const qBas = new THREE.Quaternion().setFromEuler(
            new THREE.Euler(...baslangic.donus.map(dereceyiRadyana)),
          )
          const q = new THREE.Quaternion()
            .setFromAxisAngle(donmeEkseni, dereceyiRadyana(derece))
            .multiply(qBas)
          const e = new THREE.Euler().setFromQuaternion(q)
          donus = [e.x, e.y, e.z].map(radyaniDereceye)
        }
        onGuncelle({ donus: donus.map(yuvarla) })
      }

      if (tip === 'olcek') {
        // Fare nesnenin ekrandaki merkezinden ne kadar uzaklaştıysa o oranda büyüt.
        const c = piksel(merkez.clone().project(camera))
        const ilkUzaklik = Math.max(piksel(baslangic.fare).distanceTo(c), 1)
        let kat = piksel(fare).distanceTo(c) / ilkUzaklik
        if (snap) kat = Math.max(adimla(kat, SNAP.olcek), SNAP.olcek)
        const i = a ? EKSEN_SIRASI[eksen] : null
        const olcek = baslangic.olcek.map((s, j) =>
          i === null || j === i ? Math.max(0.01, s * kat) : s,
        )
        onGuncelle({ olcek: olcek.map(yuvarla) })
      }
    }

    // Eksen değiştiğinde fare kıpırdamasa da sonucu hemen güncelle.
    hesapla(sonFare.current, false)

    function fareHareket(e) {
      sonFare.current = ndcHesapla(e)
      hesapla(sonFare.current, e.ctrlKey)
    }

    function tus(e) {
      const k = e.key.toLowerCase()
      if (k in EKSENLER) {
        e.preventDefault()
        onEksenDegis(eksen === k ? null : k) // Aynı eksene tekrar basınca kilit kalkar
      } else if (e.key === 'Enter') {
        e.preventDefault() // Odakta bir buton varsa Enter onu tıklamasın
        onBitir()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        iptal()
      }
    }

    // Onay/iptal tıklaması sahneye ulaşmasın: yoksa arkadaki nesneyi seçer ya da seçimi kaldırırdı.
    // capture: true → olay tuvale ulaşmadan önce window'da yakalanır.
    function tikla(e) {
      e.stopPropagation()
      e.preventDefault()
      if (e.button === 0) {
        // Basıp bırakınca bir de "click" olayı gelecek; onu da bir kereliğine yut.
        window.addEventListener('click', yut, { capture: true, once: true })
        onBitir()
      } else if (e.button === 2) {
        window.addEventListener('contextmenu', yut, { capture: true, once: true })
        iptal()
      }
    }
    function yut(e) {
      e.stopPropagation()
      e.preventDefault()
    }

    window.addEventListener('pointermove', fareHareket)
    window.addEventListener('keydown', tus)
    window.addEventListener('pointerdown', tikla, { capture: true })
    window.addEventListener('contextmenu', yut, { capture: true })
    return () => {
      window.removeEventListener('pointermove', fareHareket)
      window.removeEventListener('keydown', tus)
      window.removeEventListener('pointerdown', tikla, { capture: true })
      window.removeEventListener('contextmenu', yut, { capture: true })
    }
  }, [tip, eksen, baslangic, camera, gl])

  return null
}
