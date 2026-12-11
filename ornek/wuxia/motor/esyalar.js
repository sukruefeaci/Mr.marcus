// Eşyalar: kılıç vb. — karakterin eline bağlanır.
import * as THREE from 'three';
import { toon } from './karakter.js';
export function kilicYap({ kin = '#2a1c18', metal = '#d8e2ea', altin = '#e2b143' } = {}) {
  const g = new THREE.Group(), m = (geo, mat, y) => { const x = new THREE.Mesh(geo, mat); x.position.y = y; x.castShadow = true; g.add(x); return x; };
  m(new THREE.CylinderGeometry(.016, .016, .2, 10), toon(kin), .04);
  m(new THREE.BoxGeometry(.16, .025, .05), toon(altin), -.07);
  m(new THREE.SphereGeometry(.025, 10, 8), toon(altin), .15);
  const b = m(new THREE.BoxGeometry(.04, .85, .008), toon(metal), -.5); b.rotation.y = Math.PI / 2;
  return g;
}
// dinlenme pozunda sağ elin kavrayışına yerleştirir (karakter kurulduktan hemen sonra, poz uygulanmadan çağrılmalı)
export function eleVer(P, nesne, el = 'hand_r') {
  const kok = P.root, eskiP = kok.position.clone(), eskiR = kok.rotation.y; kok.position.set(0, 0, 0); kok.rotation.y = 0;
  P.poz({}); kok.updateMatrixWorld(true);
  const h = P.kemik(el), p = h.getWorldPosition(new THREE.Vector3()), s = el.endsWith('_r') ? 1 : -1;
  nesne.position.set(p.x - .085 * s * P.root.scale.x, p.y - .012 * P.root.scale.x, p.z + .005); nesne.rotation.set(-Math.PI / 2, 0, 0); nesne.scale.setScalar(P.root.scale.x);
  kok.add(nesne); kok.updateMatrixWorld(true); h.attach(nesne);
  kok.position.copy(eskiP); kok.rotation.y = eskiR;
  return nesne;
}
