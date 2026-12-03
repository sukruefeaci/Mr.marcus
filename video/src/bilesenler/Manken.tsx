import React, {useMemo} from 'react';
import * as THREE from 'three';

type V3 = [number, number, number];

/** İki nokta arasına kapsül çizer (kol, bacak vb.). */
export const Uzuv: React.FC<{a: V3; b: V3; r: number; mat: THREE.Material}> = ({a, b, r, mat}) => {
  const {pos, quat, len} = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return {pos: va.add(vb).multiplyScalar(0.5), quat, len};
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat} material={mat} castShadow receiveShadow>
      <capsuleGeometry args={[r, Math.max(0.001, len - r * 2 * 0.2), 8, 16]} />
    </mesh>
  );
};

export const mankenMalzemeleri = (kiyafet = '#1d2733', pantolon = '#15171b') => ({
  ten: new THREE.MeshPhysicalMaterial({color: '#e9e7e3', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15}),
  kiyafet: new THREE.MeshStandardMaterial({color: kiyafet, roughness: 0.92}),
  pantolon: new THREE.MeshStandardMaterial({color: pantolon, roughness: 0.85}),
  ayakkabi: new THREE.MeshStandardMaterial({color: '#0c0c0c', roughness: 0.6}),
});

/**
 * Yüzsüz, parlak beyaz manken — bilgisayar başında oturan poz.
 * `yazma` 0..∞ arasında artan bir değer: ellerin klavyede hafif hareketi.
 * Orijin: sandalye merkezi, yüz -z yönüne (masaya) bakar.
 */
export const OturanManken: React.FC<{yazma?: number; kiyafet?: string; basEgim?: number}> = ({
  yazma = 0,
  kiyafet,
  basEgim = 0.12,
}) => {
  const m = useMemo(() => mankenMalzemeleri(kiyafet), [kiyafet]);
  const elSag = 0.012 * Math.max(0, Math.sin(yazma * 9.0));
  const elSol = 0.012 * Math.max(0, Math.sin(yazma * 9.0 + 2.1));
  const omuzY = 1.02;
  return (
    <group>
      {/* Gövde (öne eğik) */}
      <group position={[0, 0.58, 0.02]} rotation={[-0.16, 0, 0]}>
        <mesh material={m.kiyafet} position={[0, 0.27, 0]} castShadow receiveShadow scale={[1.18, 1, 0.78]}>
          <capsuleGeometry args={[0.16, 0.3, 8, 20]} />
        </mesh>
        {/* Kapüşon yakası */}
        <mesh material={m.kiyafet} position={[0, 0.5, 0.05]} rotation={[1.3, 0, 0]} castShadow>
          <torusGeometry args={[0.085, 0.04, 10, 24]} />
        </mesh>
      </group>
      {/* Kalça */}
      <mesh material={m.pantolon} position={[0, 0.55, 0.02]} scale={[1.25, 0.7, 1]} castShadow>
        <sphereGeometry args={[0.15, 20, 16]} />
      </mesh>
      {/* Boyun + baş */}
      <Uzuv a={[0, 1.02, -0.05]} b={[0, 1.16, -0.08]} r={0.045} mat={m.ten} />
      <group position={[0, 1.27, -0.1]} rotation={[basEgim, 0.04, 0]}>
        <mesh material={m.ten} scale={[0.095, 0.125, 0.108]} castShadow>
          <sphereGeometry args={[1, 40, 32]} />
        </mesh>
      </group>
      {/* Kollar */}
      {([-1, 1] as const).map((s) => {
        const el = s < 0 ? elSol : elSag;
        const omuz: V3 = [0.19 * s, omuzY, -0.02];
        const dirsek: V3 = [0.25 * s, 0.82, -0.2];
        const bilek: V3 = [0.15 * s, 0.8 + el, -0.47];
        return (
          <group key={s}>
            <mesh material={m.kiyafet} position={omuz} castShadow>
              <sphereGeometry args={[0.07, 16, 12]} />
            </mesh>
            <Uzuv a={omuz} b={dirsek} r={0.055} mat={m.kiyafet} />
            <Uzuv a={dirsek} b={bilek} r={0.048} mat={m.kiyafet} />
            <mesh material={m.ten} position={[bilek[0] * 0.92, bilek[1] - 0.01, bilek[2] - 0.06]} scale={[0.045, 0.022, 0.065]} castShadow>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
          </group>
        );
      })}
      {/* Bacaklar */}
      {([-1, 1] as const).map((s) => {
        const kalca: V3 = [0.09 * s, 0.53, 0.0];
        const diz: V3 = [0.11 * s, 0.54, -0.42];
        const bilek: V3 = [0.12 * s, 0.09, -0.46];
        return (
          <group key={`b${s}`}>
            <Uzuv a={kalca} b={diz} r={0.075} mat={m.pantolon} />
            <Uzuv a={diz} b={bilek} r={0.06} mat={m.pantolon} />
            <mesh material={m.ayakkabi} position={[bilek[0], 0.04, bilek[2] - 0.06]} castShadow>
              <boxGeometry args={[0.1, 0.08, 0.26]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
