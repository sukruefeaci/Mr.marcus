// ÇİZER: cel-shading + mürekkep konturu son işlemi. Hız için ayarlanabilir.
//  kenar: 'mrt' (varsayılan: tek geçişte renk + normal + derinlik; iç kıvrımlar da çizilir)
//         'derinlik' (yalnız derinlikten kontur, en ucuz) | 'normal' (ayrı normal geçişi; eski yöntem)
//  msaa: 0 | 2 | 4   golge: harita boyutu (0 = kapalı)
import * as THREE from 'three';

export function cizerKur({ W = 1920, H = 1080, kenar = 'mrt', msaa = 0, golge = 2048, tuval } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, canvas: tuval, powerPreference: 'high-performance' });
  renderer.setSize(W, H); renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = golge > 0; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const dt = new THREE.DepthTexture(W, H, THREE.FloatType); dt.format = THREE.DepthFormat;
  const rtRenk = new THREE.WebGLRenderTarget(W, H, kenar === 'normal' ? { samples: msaa, type: THREE.HalfFloatType } : { samples: msaa, type: THREE.HalfFloatType, depthTexture: dt, count: kenar === 'mrt' ? 2 : 1 });
  let rtNorm = null, normMat = null;
  if (kenar === 'normal') { rtNorm = new THREE.WebGLRenderTarget(W, H, { depthTexture: dt }); normMat = new THREE.MeshNormalMaterial(); }
  const post = new THREE.ShaderMaterial({
    defines: { NORMAL_KENAR: kenar === 'derinlik' ? 0 : 1 },
    uniforms: { tRenk: { value: kenar === 'mrt' ? rtRenk.textures[0] : rtRenk.texture }, tNorm: { value: rtNorm ? rtNorm.texture : kenar === 'mrt' ? rtRenk.textures[1] : null }, tDer: { value: dt },
      px: { value: new THREE.Vector2(1 / W, 1 / H) }, near: { value: .1 }, far: { value: 400 }, zaman: { value: 0 },
      soluk: { value: 0 }, kalin: { value: H / 1080 * 1.5 }, kararma: { value: 0 }, renkTon: { value: new THREE.Vector3(1.03, 1.0, .95) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `
      uniform sampler2D tRenk, tNorm, tDer; uniform vec2 px; uniform float near, far, zaman, soluk, kalin, kararma; uniform vec3 renkTon; varying vec2 vUv;
      float w(vec2 u){ float d=texture2D(tDer,u).x; float z=(near*far)/(far-d*(far-near)); return 1.0/z; }
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec2 o=px*kalin;
        float wc=w(vUv), wl=w(vUv-vec2(o.x,0.)), wr=w(vUv+vec2(o.x,0.)), wd=w(vUv-vec2(0.,o.y)), wu=w(vUv+vec2(0.,o.y));
        float lap=(abs(wl+wr-2.*wc)+abs(wu+wd-2.*wc))/max(wc,1e-4);
        // 1/z düzlemlerde doğrusaldır: ikinci türev yalnız basamaklarda (bir nesne diğerinin önünde) büyür
        float e=smoothstep(.006,.016,lap);
        #if NORMAL_KENAR
          vec3 nc=texture2D(tNorm,vUv).xyz*2.-1.;
          float en=0.; for(int i=0;i<4;i++){ vec2 d=i==0?vec2(o.x,0.):i==1?vec2(-o.x,0.):i==2?vec2(0.,o.y):vec2(0.,-o.y); en=max(en,length(nc-(texture2D(tNorm,vUv+d).xyz*2.-1.))); }
          e=max(e,smoothstep(.45,.75,en));
        #endif
        float dist=1.0/wc; e*=1.-smoothstep(60.,160.,dist)*.7;
        vec3 c=texture2D(tRenk,vUv).rgb;
        float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,.92); c=mix(c,c*renkTon,.5);
        vec3 ani=mix(vec3(l),vec3(.55,.62,.75)*l*1.3,.6); c=mix(c,ani,soluk);
        c=mix(c,vec3(.10,.08,.09),e*.92);
        vec2 v=vUv-.5; c*=1.-dot(v*vec2(1.,.8),v*vec2(1.,.8))*.6;
        c+=(h(vUv*vec2(${W}.,${H}.)+zaman)-.5)*.04;
        c*=1.-kararma;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
  const postSahne = new THREE.Scene(), postKam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  postSahne.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
  // MRT: sahnedeki her malzemeye ikinci çıktı (görüş uzayı normali) eklenir
  const yamali = new WeakSet();
  const yamala = scene => scene.traverse(o => { if (!o.material) return; for (const m of [].concat(o.material)) {
    if (yamali.has(m)) continue; yamali.add(m); const eski = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { eski?.call(m, sh, r);
      sh.fragmentShader = 'layout(location = 1) out highp vec4 gNormal;\n' + sh.fragmentShader.replace(/}\s*$/, m.isMeshBasicMaterial || !/normal_fragment_begin/.test(sh.fragmentShader) ? '  gNormal = vec4(.5, .5, 1., 1.);\n}' : '  gNormal = vec4(normalize(normal) * .5 + .5, 1.);\n}'); };
    m.customProgramCacheKey = () => 'mrt' + (m.onBeforeCompile.toString().length); m.needsUpdate = true; } });
  const ciz = (scene, camera, t, ek = {}) => {
    if (kenar === 'mrt') yamala(scene);
    post.uniforms.zaman.value = t * 7.31; post.uniforms.soluk.value = ek.soluk || 0; post.uniforms.kararma.value = ek.kararma || 0;
    post.uniforms.near.value = camera.near; post.uniforms.far.value = camera.far;
    renderer.setRenderTarget(rtRenk); renderer.render(scene, camera);
    if (rtNorm) {
      const bg = scene.background; scene.background = null; scene.overrideMaterial = normMat; const sm = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
      renderer.setClearColor(0x8080ff, 1); renderer.setRenderTarget(rtNorm); renderer.render(scene, camera);
      scene.overrideMaterial = null; scene.background = bg; renderer.shadowMap.autoUpdate = sm;
    }
    renderer.setRenderTarget(null); renderer.render(postSahne, postKam);
  };
  return { renderer, ciz, post };
}
