import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {interpolate, Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {OturanManken} from '../../bilesenler/Manken';

const KOD = [
  '$ cc -o worm worm.c',
  '$ ./worm &',
  '[1] 4412',
  'probe: cornell.edu ......',
  'probe: mit.edu ..........',
  'probe: berkeley.edu .....',
  'probe: harvard.edu ......',
  'hosts found: 12',
  'hosts found: 47',
  'hosts found: 112',
];

/** CRT ekranı: her karede yeniden çizilen yeşil fosfor metin. */
const useEkranDokusu = (ilerleme: number) => {
  const {canvas, tex} = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 384;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return {canvas, tex};
  }, []);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#031208';
  ctx.fillRect(0, 0, 512, 384);
  ctx.font = '22px "JetBrains Mono", monospace';
  ctx.fillStyle = '#6dffa3';
  ctx.shadowColor = '#6dffa3';
  ctx.shadowBlur = 8;
  const toplam = KOD.join('').length;
  let kalan = Math.floor(ilerleme * toplam);
  KOD.forEach((satir, i) => {
    if (kalan <= 0) return;
    const parca = satir.slice(0, kalan);
    kalan -= satir.length;
    ctx.fillText(parca, 22, 40 + i * 32);
  });
  for (let y = 0; y < 384; y += 4) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, y, 512, 2);
  }
  tex.needsUpdate = true;
  return tex;
};

/** İki çekim: (A) omuz üstü geniş plan, (B) yüzün yeşil ekran ışığında yakın planı. */
const Kamera: React.FC<{t: number; kesme: number}> = ({t, kesme}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const ara = (a: number[], b: number[], e: number) => a.map((v, i) => interpolate(e, [0, 1], [v, b[i]]));
  let pos: number[], hedef: number[];
  if (t < kesme) {
    const e = Easing.inOut(Easing.cubic)(t / kesme);
    pos = ara([1.75, 1.45, 1.2], [1.15, 1.36, 0.62], e);
    hedef = ara([-0.05, 0.98, -0.5], [-0.05, 1.02, -0.6], e);
  } else {
    const e = Easing.out(Easing.quad)((t - kesme) / (1 - kesme));
    pos = ara([1.45, 1.36, -0.78], [1.08, 1.33, -0.66], e);
    hedef = ara([-0.1, 1.1, -0.42], [-0.06, 1.16, -0.32], e);
  }
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(hedef[0], hedef[1], hedef[2]);
  camera.fov = 34;
  camera.updateProjectionMatrix();
  return null;
};

const Oda: React.FC<{frame: number; sure: number; kesme: number}> = ({frame, sure, kesme}) => {
  const t = frame / sure;
  const ekran = useEkranDokusu(Math.min(1, t * 1.25));
  const titreme = 1 + Math.sin(frame * 1.7) * 0.04 + Math.sin(frame * 0.37) * 0.05;
  const duvar = useMemo(() => new THREE.MeshStandardMaterial({color: '#20242b', roughness: 0.95}), []);
  const ahsap = useMemo(() => new THREE.MeshStandardMaterial({color: '#3a2c22', roughness: 0.7}), []);
  const plastik = useMemo(() => new THREE.MeshStandardMaterial({color: '#8d877a', roughness: 0.6}), []);
  const koyu = useMemo(() => new THREE.MeshStandardMaterial({color: '#111316', roughness: 0.6}), []);
  return (
    <>
      <Kamera t={t} kesme={kesme} />
      <color attach="background" args={['#05070a']} />
      <fog attach="fog" args={['#05070a', 2.2, 5.5]} />
      <ambientLight intensity={0.08} color="#8aa0ff" />
      {/* Monitörün yüze vuran yeşil ışığı */}
      <pointLight position={[0, 1.0, -0.5]} intensity={2.6 * titreme} distance={2.6} decay={1.6} color="#7dffb0" castShadow />
      {/* Pencereden giren soğuk ay ışığı */}
      <spotLight position={[-2.2, 2.6, 0.8]} angle={0.55} penumbra={0.8} intensity={14} color="#5b7bff" castShadow />
      {/* Arkadan kontur ışığı */}
      <spotLight position={[0.6, 2.2, 1.6]} angle={0.4} penumbra={1} intensity={9} color="#9fb4ff" />
      {/* Masa lambası */}
      <pointLight position={[0.62, 1.12, -0.78]} intensity={0.35} distance={1.2} color="#ffb36b" />

      {/* Zemin ve duvarlar */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 8]} />
        <meshStandardMaterial color="#14161a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.5, -1.45]} material={duvar} receiveShadow>
        <planeGeometry args={[8, 3]} />
      </mesh>
      <mesh position={[-1.6, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} material={duvar} receiveShadow>
        <planeGeometry args={[6, 3]} />
      </mesh>
      {/* Pencere */}
      <mesh position={[-1.59, 1.55, -0.2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.9, 1.0]} />
        <meshBasicMaterial color="#26324f" />
      </mesh>
      <mesh position={[-1.585, 1.55, -0.2]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[0.03, 1.0, 0.03]} />
        <meshStandardMaterial color="#0b0d10" />
      </mesh>
      {/* Duvarda poster ve raf */}
      <mesh position={[0.75, 1.65, -1.44]}>
        <planeGeometry args={[0.45, 0.62]} />
        <meshStandardMaterial color="#3b1d1d" roughness={0.8} />
      </mesh>
      {[0, 1].map((i) => (
        <group key={i} position={[-0.75, 1.35 + i * 0.36, -1.33]}>
          <mesh material={ahsap} castShadow receiveShadow>
            <boxGeometry args={[0.8, 0.025, 0.22]} />
          </mesh>
          {Array.from({length: 7}).map((_, k) => (
            <mesh key={k} position={[-0.33 + k * 0.1, 0.12, 0]} castShadow>
              <boxGeometry args={[0.06, 0.22 - (k % 3) * 0.03, 0.17]} />
              <meshStandardMaterial color={['#5a2a2a', '#2a3a5a', '#4a4a3a', '#2f4a3a'][(k + i) % 4]} roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Masa */}
      <mesh position={[0, 0.75, -0.75]} material={ahsap} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.04, 0.75]} />
      </mesh>
      {[[-0.7, -0.42], [0.7, -0.42], [-0.7, -1.08], [0.7, -1.08]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.37, z]} material={ahsap} castShadow>
          <boxGeometry args={[0.04, 0.74, 0.04]} />
        </mesh>
      ))}
      {/* CRT monitör */}
      <group position={[0, 1.0, -0.86]}>
        <mesh material={plastik} castShadow receiveShadow>
          <boxGeometry args={[0.46, 0.4, 0.44]} />
        </mesh>
        <mesh position={[0, 0.0, 0.2205]}>
          <planeGeometry args={[0.36, 0.27]} />
          <meshBasicMaterial map={ekran} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.24, 0]} material={plastik}>
          <boxGeometry args={[0.28, 0.06, 0.28]} />
        </mesh>
      </group>
      {/* Klavye */}
      <mesh position={[0, 0.785, -0.5]} material={plastik} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.028, 0.16]} />
      </mesh>
      {/* Lamba, kupa, kâğıtlar */}
      <mesh position={[0.62, 0.95, -0.9]} material={koyu} castShadow>
        <coneGeometry args={[0.09, 0.12, 20, 1, true]} />
      </mesh>
      <mesh position={[0.62, 0.84, -0.9]} material={koyu}>
        <cylinderGeometry args={[0.012, 0.012, 0.2]} />
      </mesh>
      <mesh position={[-0.48, 0.82, -0.55]} castShadow>
        <cylinderGeometry args={[0.04, 0.035, 0.1, 20]} />
        <meshStandardMaterial color="#8c1f1f" roughness={0.5} />
      </mesh>
      <mesh position={[0.4, 0.772, -0.5]} rotation={[0, 0.3, 0]} receiveShadow>
        <boxGeometry args={[0.22, 0.004, 0.3]} />
        <meshStandardMaterial color="#d8d3c4" roughness={1} />
      </mesh>

      {/* Sandalye */}
      <mesh position={[0, 0.44, 0.04]} material={koyu} castShadow receiveShadow>
        <boxGeometry args={[0.48, 0.06, 0.46]} />
      </mesh>
      <mesh position={[0, 0.82, 0.27]} rotation={[0.12, 0, 0]} material={koyu} castShadow>
        <boxGeometry args={[0.44, 0.62, 0.05]} />
      </mesh>
      <mesh position={[0, 0.21, 0.04]} material={koyu}>
        <cylinderGeometry args={[0.03, 0.03, 0.42]} />
      </mesh>

      <OturanManken yazma={frame / 30} />
    </>
  );
};

export const OdaSahnesi: React.FC<{sure: number; kesme?: number}> = ({sure, kesme = 0.55}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15}}
      camera={{fov: 34, near: 0.05, far: 20}}
    >
      <Oda frame={frame} sure={sure} kesme={kesme} />
    </ThreeCanvas>
  );
};
