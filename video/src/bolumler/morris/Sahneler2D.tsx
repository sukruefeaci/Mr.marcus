import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Fontlar} from '../../fontlar';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const KIRMIZI = '#ff2d3a';

/* ---------------------------------------------------------------- Tarih */
export const TarihSahnesi: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  // Rakamlar seslendirmedeki "bin / dokuz yüz / seksen / sekiz" ile birlikte düşer
  const zamanlar = [0.0, 0.24, 0.86, 1.32];
  const yil = '1988';
  const alt = interpolate(t, [1.45, 1.9], [0, 1], cl);
  const zoom = interpolate(t, [0, 2.1], [1.0, 1.06]);
  return (
    <AbsoluteFill style={{background: '#030304', justifyContent: 'center', alignItems: 'center'}}>
      <AbsoluteFill
        style={{
          background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 5px)',
        }}
      />
      <div style={{transform: `scale(${zoom})`, textAlign: 'center'}}>
        <div style={{fontFamily: Fontlar.mono, fontSize: 230, fontWeight: 300, color: '#f2efe8', letterSpacing: 18}}>
          {yil.split('').map((c, i) => {
            const g = interpolate(t, [zamanlar[i], zamanlar[i] + 0.08], [0, 1], cl);
            return (
              <span key={i} style={{opacity: g, display: 'inline-block', transform: `translateY(${(1 - g) * -12}px)`}}>
                {c}
              </span>
            );
          })}
          <span style={{opacity: Math.floor(t * 2.5) % 2 ? 0 : 0.9, color: KIRMIZI}}>_</span>
        </div>
        <div
          style={{
            fontFamily: Fontlar.sans,
            fontSize: 30,
            letterSpacing: 9,
            color: 'rgba(242,239,232,0.7)',
            opacity: alt,
            marginTop: 6,
          }}
        >
          2 KASIM · CORNELL ÜNİVERSİTESİ, NEW YORK
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ Alt yazı bandı (isim) */
export const IsimEtiketi: React.FC<{isim: string; aciklama: string; bas: number; sure: number}> = ({
  isim,
  aciklama,
  bas,
  sure,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - bas * fps;
  const g = spring({frame: f, fps, config: {damping: 200}, durationInFrames: 18});
  const c = interpolate(f, [sure * fps - 10, sure * fps], [1, 0], cl);
  if (f < 0) return null;
  return (
    <div style={{position: 'absolute', left: 150, bottom: 250, opacity: Math.min(g, c)}}>
      <div style={{width: 80 * g, height: 4, background: KIRMIZI, marginBottom: 14}} />
      <div style={{fontFamily: Fontlar.baslik, fontSize: 58, color: '#fff', letterSpacing: 3, transform: `translateX(${(1 - g) * -20}px)`}}>
        {isim}
      </div>
      <div style={{fontFamily: Fontlar.sans, fontSize: 26, color: 'rgba(255,255,255,0.72)', marginTop: 4}}>{aciklama}</div>
    </div>
  );
};

/* ---------------------------------------------------------------- Kod */
const KOD_SATIRLARI = [
  {k: '/* worm.c  —  2 Kasım 1988 */', renk: '#4f8a63'},
  {k: 'int main(int argc, char **argv) {', renk: '#9dffc0'},
  {k: '    if (already_infected(host)) {', renk: '#9dffc0'},
  {k: '        if (random() % 7 == 0)', renk: '#9dffc0', hata: true},
  {k: '            infect(host);', renk: '#9dffc0', hata: true},
  {k: '    }', renk: '#9dffc0'},
  {k: '    spread_to_neighbors();', renk: '#9dffc0'},
  {k: '}', renk: '#9dffc0'},
];

export const KodSahnesi: React.FC<{hataAni: number}> = ({hataAni}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const toplam = KOD_SATIRLARI.reduce((a, s) => a + s.k.length, 0);
  let kalan = Math.floor(interpolate(t, [0.05, 1.55], [0, toplam], cl));
  const h = t - hataAni; // hata anına göre zaman
  const hataAktif = h >= 0;
  const glitch = h >= 0 && h < 0.35;
  const sars = glitch ? (random(`s${frame}`) - 0.5) * 26 : 0;
  const rgb = glitch ? 10 * (1 - h / 0.35) : 0;
  const zoom = interpolate(t, [0, 1.75, 2.85], [1.0, 1.05, 1.22], {...cl, easing: Easing.inOut(Easing.quad)});
  const satirlar = KOD_SATIRLARI.map((s, i) => {
    const parca = s.k.slice(0, Math.max(0, kalan));
    kalan -= s.k.length;
    const kirmizi = hataAktif && s.hata;
    return (
      <div
        key={i}
        style={{
          position: 'relative',
          color: kirmizi ? '#ffd5d8' : s.renk,
          textShadow: kirmizi ? `0 0 14px ${KIRMIZI}` : `0 0 10px rgba(109,255,163,0.55)`,
          whiteSpace: 'pre',
          height: 58,
        }}
      >
        {kirmizi && (
          <div
            style={{
              position: 'absolute',
              left: -24,
              right: -24,
              top: 2,
              bottom: 2,
              background: `rgba(255,45,58,${0.28 + 0.12 * Math.sin(h * 14)})`,
              borderLeft: `5px solid ${KIRMIZI}`,
            }}
          />
        )}
        <span style={{position: 'relative'}}>{parca}</span>
      </div>
    );
  });
  const icerik = (
    <div style={{fontFamily: Fontlar.mono, fontSize: 42, lineHeight: '58px'}}>
      {satirlar}
    </div>
  );
  return (
    <AbsoluteFill style={{background: '#020a05', overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `scale(${zoom}) translate(${sars}px, ${sars * 0.4}px)`,
          transformOrigin: '42% 52%',
          justifyContent: 'center',
          paddingLeft: 300,
        }}
      >
        {rgb > 0 && (
          <>
            <div style={{position: 'absolute', left: 300 + rgb, opacity: 0.6, filter: 'sepia(1) saturate(8) hue-rotate(-50deg)'}}>{icerik}</div>
            <div style={{position: 'absolute', left: 300 - rgb, opacity: 0.6, filter: 'sepia(1) saturate(8) hue-rotate(160deg)'}}>{icerik}</div>
          </>
        )}
        {icerik}
        {hataAktif && (
          <div
            style={{
              position: 'absolute',
              left: 1210,
              top: 482,
              fontFamily: Fontlar.baslik,
              fontSize: 44,
              letterSpacing: 4,
              color: KIRMIZI,
              opacity: interpolate(h, [0.1, 0.3], [0, 1], cl),
              textShadow: `0 0 20px ${KIRMIZI}`,
            }}
          >
            ← TEK BİR HATA
          </div>
        )}
      </AbsoluteFill>
      {/* CRT tarama çizgileri + kavis gölgesi */}
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0 2px, transparent 2px 4px)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.85) 100%)'}} />
      {glitch &&
        Array.from({length: 5}).map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: random(`gy${frame}-${i}`) * 1080,
              height: 6 + random(`gh${frame}-${i}`) * 30,
              background: i % 2 ? 'rgba(255,45,58,0.35)' : 'rgba(157,255,192,0.18)',
              transform: `translateX(${(random(`gx${frame}-${i}`) - 0.5) * 200}px)`,
            }}
          />
        ))}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- Ağ (yayılma) */
type Dugum = {x: number; y: number; t: number; komsu: number[]};

const agKur = (n: number): Dugum[] => {
  const d: Dugum[] = [];
  let deneme = 0;
  while (d.length < n && deneme < 20000) {
    deneme++;
    const x = 80 + random(`x${deneme}`) * 1760;
    const y = 60 + random(`y${deneme}`) * 960;
    if (d.every((o) => Math.hypot(o.x - x, o.y - y) > 105)) d.push({x, y, t: Infinity, komsu: []});
  }
  d.forEach((a, i) => {
    const yakin = d
      .map((b, j) => ({j, m: Math.hypot(a.x - b.x, a.y - b.y)}))
      .filter((o) => o.j !== i)
      .sort((p, q) => p.m - q.m)
      .slice(0, 3);
    yakin.forEach(({j}) => {
      if (!a.komsu.includes(j)) a.komsu.push(j);
      if (!d[j].komsu.includes(i)) d[j].komsu.push(i);
    });
  });
  // Kaynak: merkeze en yakın düğüm (MIT). Bulaşma zamanı = BFS adımı.
  const kaynak = d.reduce((b, o, i) => (Math.hypot(o.x - 960, o.y - 560) < Math.hypot(d[b].x - 960, d[b].y - 560) ? i : b), 0);
  d[kaynak].t = 0;
  const kuyruk = [kaynak];
  while (kuyruk.length) {
    const i = kuyruk.shift()!;
    for (const j of d[i].komsu) {
      const yeni = d[i].t + 0.16 + random(`t${i}-${j}`) * 0.12;
      if (yeni < d[j].t) {
        d[j].t = yeni;
        kuyruk.push(j);
      }
    }
  }
  return d;
};

const Bilgisayar: React.FC<{renk: string; parlama: number}> = ({renk, parlama}) => (
  <svg width="38" height="34" viewBox="0 0 38 34" style={{filter: parlama ? `drop-shadow(0 0 ${parlama}px ${renk})` : undefined}}>
    <rect x="2" y="2" width="34" height="22" rx="2" fill="none" stroke={renk} strokeWidth="3" />
    <rect x="7" y="7" width="24" height="12" fill={renk} opacity="0.35" />
    <rect x="15" y="25" width="8" height="4" fill={renk} />
    <rect x="9" y="29" width="20" height="3" rx="1" fill={renk} />
  </svg>
);

export const AgSahnesi: React.FC<{birOndaAni: number}> = ({birOndaAni}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ag = useMemo(() => agKur(120), []);
  const maksT = Math.max(...ag.map((d) => d.t).filter(Number.isFinite));
  const hiz = maksT / 2.6; // tüm ağ ~2.6 sn'de kırmızıya döner
  const yerel = t * hiz;
  const enfekte = ag.filter((d) => d.t <= yerel).length;
  const sayac = Math.round((enfekte / ag.length) * 6000);
  const odak = interpolate(t - birOndaAni, [0, 0.4], [0, 1], cl);
  const egim = interpolate(t, [0, 4.9], [32, 22]);
  const zoom = interpolate(t, [0, 4.9], [1.0, 1.14]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #2a0508 0%, #0b0203 60%, #050101 100%)', overflow: 'hidden'}}>
      <AbsoluteFill style={{perspective: 1600}}>
        <AbsoluteFill
          style={{
            transform: `rotateX(${egim}deg) scale(${zoom})`,
            transformOrigin: '50% 60%',
            opacity: 1 - odak * 0.7,
            filter: odak ? `blur(${odak * 3}px)` : undefined,
          }}
        >
          {/* Izgara */}
          <AbsoluteFill
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,45,58,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(255,45,58,0.10) 1px, transparent 1px)',
              backgroundSize: '80px 80px',
            }}
          />
          <svg width="1920" height="1080" style={{position: 'absolute'}}>
            {ag.flatMap((a, i) =>
              a.komsu
                .filter((j) => j > i)
                .map((j) => {
                  const b = ag[j];
                  const [ilk, ikinci] = a.t <= b.t ? [a, b] : [b, a];
                  const p = interpolate(yerel, [ilk.t, ikinci.t], [0, 1], cl);
                  return (
                    <g key={`${i}-${j}`}>
                      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="rgba(255,255,255,0.13)" strokeWidth={1.5} />
                      {p > 0 && (
                        <line
                          x1={ilk.x}
                          y1={ilk.y}
                          x2={ilk.x + (ikinci.x - ilk.x) * p}
                          y2={ilk.y + (ikinci.y - ilk.y) * p}
                          stroke={KIRMIZI}
                          strokeWidth={2.5}
                          opacity={0.85}
                        />
                      )}
                    </g>
                  );
                }),
            )}
          </svg>
          {ag.map((d, i) => {
            const g = yerel - d.t;
            const enf = g >= 0;
            const halka = enf && g < 0.5 * hiz;
            const r = halka ? interpolate(g, [0, 0.5 * hiz], [10, 70]) : 0;
            return (
              <div key={i} style={{position: 'absolute', left: d.x - 19, top: d.y - 17}}>
                {halka && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 19 - r,
                      top: 17 - r,
                      width: r * 2,
                      height: r * 2,
                      borderRadius: '50%',
                      border: `2px solid ${KIRMIZI}`,
                      opacity: 1 - r / 70,
                    }}
                  />
                )}
                <Bilgisayar renk={enf ? KIRMIZI : 'rgba(235,235,235,0.75)'} parlama={enf ? 8 : 0} />
                {d.t === 0 && (
                  <div style={{position: 'absolute', top: 38, left: -12, fontFamily: Fontlar.sans, fontWeight: 700, fontSize: 20, color: '#fff', letterSpacing: 2}}>
                    MIT
                  </div>
                )}
              </div>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
      {/* Sayaç */}
      <div style={{position: 'absolute', left: 130, top: 160, padding: '14px 26px', background: 'rgba(5,1,1,0.82)', borderLeft: `4px solid ${KIRMIZI}`, fontFamily: Fontlar.mono, color: '#fff', opacity: 1 - odak}}>
        <div style={{fontSize: 22, letterSpacing: 6, color: 'rgba(255,255,255,0.6)'}}>ETKİLENEN SİSTEM</div>
        <div style={{fontSize: 76, color: KIRMIZI, textShadow: `0 0 24px ${KIRMIZI}`}}>~{sayac.toLocaleString('tr-TR')}</div>
      </div>
      {/* Her 10 bilgisayardan 1'i */}
      {odak > 0 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: odak}}>
          <div style={{display: 'flex', gap: 34, transform: 'scale(2.1)'}}>
            {Array.from({length: 10}).map((_, i) => {
              const kirmizi = i === 6 && t - birOndaAni > 0.55;
              return (
                <div key={i} style={{opacity: interpolate(t - birOndaAni, [i * 0.03, i * 0.03 + 0.2], [0, 1], cl)}}>
                  <Bilgisayar renk={kirmizi ? KIRMIZI : 'rgba(235,235,235,0.8)'} parlama={kirmizi ? 12 : 0} />
                </div>
              );
            })}
          </div>
          <div
            style={{
              marginTop: 90,
              fontFamily: Fontlar.baslik,
              fontSize: 64,
              letterSpacing: 6,
              color: '#fff',
              opacity: interpolate(t - birOndaAni, [0.6, 0.9], [0, 1], cl),
            }}
          >
            HER <span style={{color: KIRMIZI}}>10</span> BİLGİSAYARDAN <span style={{color: KIRMIZI}}>1</span>'İ
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- Başlık */
export const BaslikSahnesi: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const glitch = t < 0.3;
  const dx = glitch ? (random(`b${frame}`) - 0.5) * 40 : 0;
  const g = interpolate(t, [0, 0.12], [0, 1], cl);
  const alt = interpolate(t, [0.45, 0.85], [0, 1], cl);
  return (
    <AbsoluteFill style={{background: '#040404', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{textAlign: 'center', transform: `scale(${interpolate(t, [0, 2], [1.04, 1])})`}}>
        <div style={{position: 'relative', fontFamily: Fontlar.baslik, fontSize: 190, letterSpacing: 14, color: '#f4f1ea', opacity: g}}>
          {glitch && (
            <>
              <span style={{position: 'absolute', left: dx, color: KIRMIZI, opacity: 0.8}}>MORRIS SOLUCANI</span>
              <span style={{position: 'absolute', left: -dx, color: '#3fd0ff', opacity: 0.5}}>MORRIS SOLUCANI</span>
            </>
          )}
          <span style={{position: 'relative'}}>MORRIS SOLUCANI</span>
        </div>
        <div style={{width: interpolate(alt, [0, 1], [0, 520]), height: 4, background: KIRMIZI, margin: '10px auto 26px'}} />
        <div style={{fontFamily: Fontlar.sans, fontSize: 34, letterSpacing: 8, color: 'rgba(244,241,234,0.75)', opacity: alt}}>
          İNTERNETİ ÇÖKERTEN İLK SOLUCAN
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 165, right: 150, fontFamily: Fontlar.baslik, fontSize: 30, letterSpacing: 6, color: 'rgba(255,255,255,0.55)', opacity: alt}}>
        MR. MARCUS
      </div>
    </AbsoluteFill>
  );
};
