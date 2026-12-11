// 复古圣诞立体绘本 · 极速 60fps 渲染引擎 + 真 2.5mm 棉纸厚度 3D 纸偶生成器
import * as THREE from 'three';
export { THREE };

export const TRACKS = [
  {
    id: 'sugarplum', num: 'I', zh: '糖梅仙子之舞', en: 'Dance of the Sugar Plum Fairy',
    bgId: 'bg_sugarplum', bpm: 102, styleName: '星夜弧形雪池剧场',
    skyTop: '#0d1428', skyBot: '#1f2642', bokeh: '#ffd88a',
    hemi: ['#dbe6ff', '#4b3428', 1.45], key: ['#ffe4bd', 1.65], rim: '#9ec2ff',
    warmGlow: '#ffcb77', particle: 'snow', floorEmissive: '#284b6e', floorEmissiveI: 0.34,
    turnPageCol: '#faf2e1',
  },
  {
    id: 'flowers', num: 'II', zh: '花之圆舞曲', en: 'Waltz of the Flowers',
    bgId: 'bg_flowers', bpm: 132, styleName: '玫瑰圆亭 · 高空花廊包厢',
    skyTop: '#241425', skyBot: '#432639', bokeh: '#e9bcc8',
    hemi: ['#fff2ec', '#50313c', 0.88], key: ['#fff1e4', 2.34], rim: '#f2c8d6',
    keyPos: [-11.8, 7.6, 5.4], bokehScale: 0.20,
    warmGlow: '#f2c2a8', particle: 'petal', floorEmissive: '#623646', floorEmissiveI: 0.04,
    turnPageCol: '#fdf0ee',
  },
  {
    id: 'march', num: 'III', zh: '进行曲', en: 'March of the Toy Soldiers',
    bgId: 'bg_march', bpm: 126, styleName: '红幕大剧院 · 前排下沉乐池',
    skyTop: '#161b17', skyBot: '#382a1e', bokeh: '#ffd17a',
    hemi: ['#fff4e0', '#63432d', 1.74], key: ['#ffe2b2', 1.86], rim: '#ffca82',
    warmGlow: '#ffc96c', particle: 'spark', floorEmissive: '#5c1e1d', floorEmissiveI: 0.22,
    turnPageCol: '#f9eed9',
  },
  {
    id: 'trepak', num: 'IV', zh: '俄罗斯舞曲', en: 'Russian Dance · Trepak',
    bgId: 'bg_trepak', bpm: 152, styleName: '三层宫廷金字塔 · 彩灯广场',
    skyTop: '#260e16', skyBot: '#541d22', bokeh: '#ffb464',
    hemi: ['#ffe6cc', '#6a2b24', 1.65], key: ['#ffd096', 1.85], rim: '#ff9a58',
    warmGlow: '#ffb056', particle: 'confetti', floorEmissive: '#6e281a', floorEmissiveI: 0.28,
    turnPageCol: '#fae9cf',
  },
];

export const MUSICIANS = [
  { id: 'westie',  no: 'No.01', zh: '西高地', inst: '钢片琴', acc: '#bf3e36', note: '刚偷吃完两颗糖梅\n爪子敲琴键还有点甜' },
  { id: 'fox',     no: 'No.02', zh: '小红狐', inst: '小提琴', acc: '#c96832', note: '松香抹得最认真\n尾巴会悄悄打拍子' },
  { id: 'bunny',   no: 'No.03', zh: '垂耳兔', inst: '长笛',   acc: '#5a7e9e', note: '吹完高音会偷偷\n把长耳朵藏进围巾里' },
  { id: 'bear',    no: 'No.04', zh: '大棕熊', inst: '大提琴', acc: '#8b3a44', note: '戴着金丝小眼镜\n冬天抱琴拉曲最暖和' },
  { id: 'raccoon', no: 'No.05', zh: '小浣熊', inst: '定音鼓', acc: '#c79332', note: '最爱俄罗斯舞曲\n鼓槌挥得比雪花还快' },
];

export const EXTRAS = {
  swan:       { no: 'No.06', zh: '小天鹅',     note: '冰湖舞池领舞\n每转一圈都会掉星光' },
  nutcracker: { no: 'No.07', zh: '胡桃夹子熊', note: '圣诞夜首席护卫\n礼帽羽毛每天梳三遍' },
  penguin:    { no: 'No.08', zh: '小皇冠企鹅', note: '金冠总是歪着戴\n滑冰却从来不会摔跤' },
  owl:        { no: 'No.09', zh: '猫头鹰指挥', note: '全团摸鱼时会\n急得连敲三下谱架' },
};

export const trackById = (id) => TRACKS.find((t) => t.id === id) || TRACKS[0];

export function makeCanvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

export function ctex(w, h, draw, aniso = 4) {
  const [c, g] = makeCanvas(w, h);
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

// ---------------------------------------------------------------------------
// 预烘焙软接触阴影 & 柔焦光晕 / 雪花 Bokeh 贴图（零锯齿、低开销）
// ---------------------------------------------------------------------------
let _aoTex, _glowTex, _bokehTex, _zzTex;

export function getGlowTex() {
  if (_glowTex) return _glowTex;
  _glowTex = ctex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,244,212,0.95)');
    gr.addColorStop(0.32, 'rgba(255,214,142,0.38)');
    gr.addColorStop(0.7, 'rgba(255,186,108,0.08)');
    gr.addColorStop(1, 'rgba(255,180,100,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }, 1);
  return _glowTex;
}

export function getBokehTex() {
  if (_bokehTex) return _bokehTex;
  _bokehTex = ctex(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, 'rgba(255,255,255,0.96)');
    gr.addColorStop(0.52, 'rgba(255,250,240,0.72)');
    gr.addColorStop(0.84, 'rgba(255,244,225,0.18)');
    gr.addColorStop(1, 'rgba(255,244,225,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }, 1);
  return _bokehTex;
}

export function getZzTex() {
  if (_zzTex) return _zzTex;
  _zzTex = ctex(160, 160, (g, w, h) => {
    const grd = g.createRadialGradient(w * 0.5, h * 0.52, 8, w * 0.5, h * 0.52, 74);
    grd.addColorStop(0, 'rgba(20, 10, 28, 0.78)');
    grd.addColorStop(0.62, 'rgba(20, 10, 28, 0.36)');
    grd.addColorStop(1, 'rgba(20, 10, 28, 0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);

    g.lineJoin = 'round';
    g.textAlign = 'center';
    g.textBaseline = 'middle';

    g.font = 'italic 700 46px "Songti SC", Georgia, serif';
    g.strokeStyle = 'rgba(34, 14, 22, 0.94)';
    g.lineWidth = 8;
    g.fillStyle = '#fff0b8';
    g.strokeText('z', 44, 108);
    g.fillText('z', 44, 108);

    g.font = 'italic 700 66px "Songti SC", Georgia, serif';
    g.lineWidth = 9;
    g.fillStyle = '#ffe596';
    g.strokeText('Z', 92, 62);
    g.fillText('Z', 92, 62);

    g.font = '700 30px Georgia, serif';
    g.lineWidth = 6;
    g.fillStyle = '#f8c8d8';
    g.strokeText('♪', 128, 114);
    g.fillText('♪', 128, 114);
  }, 1);
  return _zzTex;
}

export function contactShadow(parent, w, d, x, y, z, opacity = 0.42) {
  if (!_aoTex) {
    _aoTex = ctex(128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
      gr.addColorStop(0, 'rgba(34,20,14,0.54)');
      gr.addColorStop(0.55, 'rgba(34,20,14,0.20)');
      gr.addColorStop(1, 'rgba(34,20,14,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    }, 1);
  }
  const m = new THREE.MeshBasicMaterial({ map: _aoTex, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
  o.rotation.x = -Math.PI / 2;
  o.position.set(x, y, z);
  o.renderOrder = 1;
  parent.add(o);
  return o;
}

export function glowSprite(parent, size, x, y, z, color = '#ffd98a', opacity = 0.62) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: getGlowTex(), color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  sp.scale.set(size, size, 1);
  sp.position.set(x, y, z);
  parent.add(sp);
  return sp;
}

// ---------------------------------------------------------------------------
// 为纸偶背面动态绘制「复古牛皮卡纸 + 手写隐藏彩蛋」贴图（严格按正面轮廓裁切！）
// ---------------------------------------------------------------------------
function makeKraftBackTexture(frontImg, info) {
  const w = 256, h = Math.max(128, Math.round(256 * (frontImg.height / frontImg.width)));
  const [c, g] = makeCanvas(w, h);
  // 1. 先绘制正面轮廓（左右镜像，因为背面绕 Y 旋转 180°）
  g.save();
  g.translate(w, 0); g.scale(-1, 1);
  g.drawImage(frontImg, 0, 0, w, h);
  g.restore();

  // 2. 用 source-in 把温润牛皮卡纸底色严丝合缝填入剪影内
  g.globalCompositeOperation = 'source-in';
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, '#eadbc2');
  gr.addColorStop(0.5, '#e0cca9');
  gr.addColorStop(1, '#d4bc94');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);

  // 3. 细腻手工纸纤维斑点 + 手写小档案
  g.globalCompositeOperation = 'source-atop';
  let seed = 9187;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 420; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,250,238,0.32)' : 'rgba(95,62,36,0.12)';
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.5, 1 + rnd() * 1.4);
  }

  if (info && info.no) {
    const cx = w * 0.5, cy = h * 0.52;
    // 复古手绘小名签框
    g.strokeStyle = 'rgba(138, 86, 52, 0.55)';
    g.lineWidth = 2;
    g.setLineDash([4, 3]);
    g.strokeRect(cx - 72, cy - 46, 144, 92);
    g.setLineDash([]);

    g.fillStyle = '#9c3b32';
    g.font = '700 15px Georgia, serif';
    g.textAlign = 'center';
    g.fillText(`${info.no} · ${info.zh}`, cx, cy - 22);

    g.fillStyle = '#5c3c28';
    g.font = '500 12.5px "Songti SC", "Noto Serif SC", serif';
    const lines = (info.note || '').split('\n');
    lines.forEach((ln, idx) => g.fillText(ln, cx, cy + 4 + idx * 18));

    // 小金色星徽落款
    g.fillStyle = '#c9933a';
    g.font = '12px serif';
    g.fillText('✦ THE NUTCRACKER ✦', cx, cy + 38);
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const edgeMatCache = new THREE.MeshLambertMaterial({ color: '#f3ead7' });
const tabMatCache = new THREE.MeshLambertMaterial({ color: '#f6eedc' });

// ---------------------------------------------------------------------------
// 真 2.5mm 棉纸厚度 3D 纸偶生成器（正面水彩 + 侧面实心棉纸边 + 背面牛皮手写彩蛋 + 底部折纸立座）
// ---------------------------------------------------------------------------
export function buildPaperStandee({ id, meta, texture, height, thickness = 0.044, backInfo = null, pickId = null, addTab = true }) {
  const w = height * meta.aspect;
  const h = height;
  const g = new THREE.Group();
  g.name = id;

  // 1. 侧面与实心厚卡纸核心（非镂空拱门资产用真实轮廓 ExtrudeGeometry，投射精准剪影阴影！）
  if (!meta.hasOpenArches && meta.contour && meta.contour.length >= 6) {
    const shape = new THREE.Shape();
    meta.contour.forEach(([nx, ny], i) => {
      const px = (nx - 0.5) * w;
      const py = ny * h;
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    });
    shape.closePath();
    const coreGeo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 1 });
    coreGeo.translate(0, 0, -thickness / 2);
    const core = new THREE.Mesh(coreGeo, edgeMatCache);
    core.castShadow = true;
    core.receiveShadow = true;
    if (pickId) core.userData.pickId = pickId;
    g.add(core);
  }

  // 2. 正面高清手绘水彩面（alphaTest 硬边裁剪，零半透明穿插排序 bug！）
  const frontMat = new THREE.MeshLambertMaterial({
    map: texture,
    alphaTest: 0.42,
    side: THREE.FrontSide,
  });
  const frontPlane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), frontMat);
  frontPlane.position.set(0, h / 2, thickness / 2 + 0.003);
  frontPlane.receiveShadow = true;
  if (meta.hasOpenArches) {
    frontPlane.castShadow = true;
    frontPlane.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: texture,
      alphaTest: 0.42,
    });
  }
  if (pickId) frontPlane.userData.pickId = pickId;
  g.add(frontPlane);

  // 3. 背面温润牛皮卡纸（角色带隐藏手写彩蛋，加微暖自发光避免背光面发灰！）
  const backTex = makeKraftBackTexture(texture.image, backInfo);
  const backMat = new THREE.MeshLambertMaterial({
    map: backTex,
    alphaTest: 0.42,
    side: THREE.FrontSide,
    emissive: new THREE.Color('#4a3520'),
    emissiveIntensity: 0.28,
  });
  const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), backMat);
  backPlane.position.set(0, h / 2, -thickness / 2 - 0.003);
  backPlane.rotation.y = Math.PI;
  backPlane.receiveShadow = true;
  if (pickId) backPlane.userData.pickId = pickId;
  g.add(backPlane);

  // 若有镂空拱门（如花之圆舞曲），中间再夹一层微微缩进的暖白棉纸厚边增强立体感
  if (meta.hasOpenArches) {
    const midMat = new THREE.MeshLambertMaterial({ map: backTex, alphaTest: 0.45, color: '#f5ecda', side: THREE.DoubleSide });
    const mid = new THREE.Mesh(new THREE.PlaneGeometry(w, h), midMat);
    mid.position.set(0, h / 2, 0);
    g.add(mid);
  }

  // 4. 底部精致棉纸折痕贴脚（贴合卡纸厚度，折平贴页时不再竖起突兀小灰片！）
  if (addTab) {
    const tabW = Math.min(w * 0.44, 0.64);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(tabW, 0.014, thickness + 0.024), tabMatCache);
    tab.position.set(0, 0.007, 0);
    tab.receiveShadow = true;
    if (pickId) tab.userData.pickId = pickId;
    g.add(tab);
  }

  return { group: g, width: w, height: h, frontMat };
}

// ---------------------------------------------------------------------------
// 舞台核心：60fps 直接渲染 + 暖金散景冬夜书房背景 + 15Hz 节流阴影 + 360° 自由环绕镜头
// ---------------------------------------------------------------------------
export function createStage(cv, initTrack) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const dprCap = coarse ? 1.75 : (innerWidth > 900 ? 1.5 : 2);
  const renderer = new THREE.WebGLRenderer({
    canvas: cv, antialias: true, alpha: false,
    preserveDrawingBuffer: false, powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  // 用精致长焦透视相机（FOV 32°），既有真实立体书微缩景深，转到背面看彩蛋又自然不畸变！
  const camera = new THREE.PerspectiveCamera(32, 1, 0.2, 120);
  scene.add(camera);

  // 电影感暖烛光 × 冷冬夜三点光系统
  const hemi = new THREE.HemisphereLight(initTrack.hemi[0], initTrack.hemi[1], initTrack.hemi[2]);
  const keyLight = new THREE.DirectionalLight(initTrack.key[0], initTrack.key[1]);
  const defKeyPos = initTrack.keyPos || [6.5, 13.5, 9.5];
  keyLight.position.set(defKeyPos[0], defKeyPos[1], defKeyPos[2]);
  keyLight.castShadow = true;
  const shRes = coarse ? 1024 : 2048;
  keyLight.shadow.mapSize.set(shRes, shRes);
  Object.assign(keyLight.shadow.camera, { left: -7.5, right: 7.5, top: 7.5, bottom: -7.5, near: 2, far: 34 });
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.018;
  keyLight.shadow.radius = 2.2;
  keyLight.shadow.camera.updateProjectionMatrix();

  // 柔和暖背补光（勾勒棉纸侧厚边，同时让转到背面看手写牛皮彩蛋时温暖清晰！）
  const rimLight = new THREE.DirectionalLight('#ffdfb8', 0.85);
  rimLight.position.set(-5, 8, -9);

  scene.add(hemi, keyLight, keyLight.target, rimLight);

  // 冬夜书房电影级 85mm f/1.4 圣诞串灯散景（真实光学镜头微亮外环 Bokeh + 书房暖氛围光晕，单次全屏绘制！）
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: {
      cTop: { value: new THREE.Color(initTrack.skyTop) },
      cBot: { value: new THREE.Color(initTrack.skyBot) },
      cBokeh: { value: new THREE.Color(initTrack.bokeh) },
      cRim: { value: new THREE.Color(initTrack.rim) },
      uTime: { value: 0 },
      uBoost: { value: 1.0 },
      uBokehScale: { value: initTrack.bokehScale ?? 1.0 },
      res: { value: new THREE.Vector2(1, 1) },
    },
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.99999, 1.0); }',
    fragmentShader: `
      uniform vec3 cTop; uniform vec3 cBot; uniform vec3 cBokeh; uniform vec3 cRim;
      uniform float uTime; uniform float uBoost; uniform float uBokehScale; uniform vec2 res;

      // 真实大光圈定焦镜头散景圆盘（通透奶油虚化 + 轻柔光学微亮外环，绝不发灰抢戏！）
      float lensDisc(vec2 p, vec2 c, float r, float edge){
        float d = length(p - c) / r;
        float body = smoothstep(1.0 + edge, 1.0 - edge, d);
        float ring = exp(-pow((d - 0.85) / max(0.14, edge * 0.95), 2.0)) * 0.19 * body;
        float core = exp(-d * d * 2.1) * 0.16;
        return body * 0.34 + ring + core;
      }
      float softGlow(vec2 p, vec2 c, float r){
        float d = length(p - c) / r;
        return exp(-d * d * 2.1);
      }

      void main(){
        vec2 uv = gl_FragCoord.xy / res;
        float asp = res.x / max(1.0, res.y);
        vec2 p = vec2((uv.x - 0.5) * asp, uv.y);

        // 1. 深冬夜幕渐变 + 书本背后淡淡暖烛书房辉光
        vec3 col = mix(cBot, cTop, smoothstep(0.06, 0.94, uv.y));
        float hearth = exp(-dot((uv - vec2(0.5, 0.44)) * vec2(1.15, 1.55), (uv - vec2(0.5, 0.44)) * vec2(1.15, 1.55)) * 2.6);
        col += cBokeh * hearth * 0.13 * uBoost;

        // 暖琥珀/蜜金/柔和主题色温（保持温暖高级色调，避免灰白发雾）
        vec3 warmGold  = mix(cBokeh, vec3(1.0, 0.80, 0.44), 0.56);
        vec3 champagne = mix(cBokeh, vec3(1.0, 0.92, 0.72), 0.48);
        vec3 accent    = mix(cBokeh, cRim, 0.42);

        vec3 bokehSum = vec3(0.0);

        // 2. 远景柔雾氛围光团（5 颗极柔大散景，营造深邃冬夜圣诞树虚化层次）
        bokehSum += warmGold * softGlow(p, vec2(-0.44 * asp, 0.82), 0.20) * 0.13;
        bokehSum += accent   * softGlow(p, vec2(-0.14 * asp, 0.92), 0.21) * 0.09;
        bokehSum += warmGold * softGlow(p, vec2( 0.24 * asp, 0.88), 0.20) * 0.12;
        bokehSum += warmGold * softGlow(p, vec2( 0.45 * asp, 0.72), 0.22) * 0.12;
        bokehSum += accent   * softGlow(p, vec2(-0.46 * asp, 0.58), 0.18) * 0.09;

        // 3. 中景 12 颗真实 85mm f/1.4 圣诞串灯光学散景（边缘更奶油柔焦，中心主城堡背后自然收柔！）
        float t = uTime;
        float centerEase = 0.55 + 0.45 * smoothstep(0.14, 0.46, length((uv - vec2(0.5, 0.56)) * vec2(1.1, 1.0)));
        bokehSum += warmGold  * lensDisc(p, vec2(-0.43 * asp, 0.86 + sin(t*0.42)*0.008), 0.058, 0.26) * (0.26 + 0.07*sin(t*1.1));
        bokehSum += champagne * lensDisc(p, vec2(-0.36 * asp, 0.77 + cos(t*0.38)*0.007), 0.036, 0.22) * (0.30 + 0.09*sin(t*1.4 + 1.2));
        bokehSum += accent    * lensDisc(p, vec2(-0.31 * asp, 0.91 + sin(t*0.35)*0.006), 0.044, 0.26) * 0.18;
        bokehSum += warmGold  * lensDisc(p, vec2(-0.22 * asp, 0.83 + cos(t*0.46)*0.007), 0.028, 0.20) * (0.28 + 0.08*sin(t*1.7 + 2.3));
        bokehSum += champagne * lensDisc(p, vec2(-0.13 * asp, 0.93), 0.046, 0.28) * 0.17;
        bokehSum += warmGold  * lensDisc(p, vec2(-0.41 * asp, 0.63), 0.042, 0.25) * (0.22 + 0.06*cos(t*1.3 + 0.6));
        bokehSum += warmGold  * lensDisc(p, vec2( 0.04 * asp, 0.94 + sin(t*0.36)*0.005), 0.028, 0.22) * 0.19;
        bokehSum += champagne * lensDisc(p, vec2( 0.19 * asp, 0.89 + cos(t*0.41)*0.007), 0.044, 0.26) * (0.22 + 0.07*sin(t*1.2 + 3.1));
        bokehSum += warmGold  * lensDisc(p, vec2( 0.28 * asp, 0.82 + sin(t*0.48)*0.007), 0.033, 0.20) * (0.32 + 0.09*cos(t*1.6 + 1.9));
        bokehSum += accent    * lensDisc(p, vec2( 0.37 * asp, 0.90), 0.052, 0.28) * 0.18;
        bokehSum += warmGold  * lensDisc(p, vec2( 0.43 * asp, 0.74 + cos(t*0.34)*0.008), 0.062, 0.26) * (0.25 + 0.07*sin(t*0.9 + 4.0));
        bokehSum += champagne * lensDisc(p, vec2( 0.38 * asp, 0.62), 0.032, 0.22) * (0.26 + 0.08*sin(t*1.8 + 2.7));

        // 4. 8 颗高锐度暖金小串灯珠光（清透闪耀点睛！）
        bokehSum += champagne * lensDisc(p, vec2(-0.46 * asp, 0.73), 0.013, 0.16) * (0.50 + 0.18*sin(t*2.1 + 0.4));
        bokehSum += warmGold  * lensDisc(p, vec2(-0.27 * asp, 0.72), 0.015, 0.18) * (0.42 + 0.15*cos(t*1.9 + 1.8));
        bokehSum += champagne * lensDisc(p, vec2(-0.18 * asp, 0.90), 0.012, 0.16) * (0.46 + 0.16*sin(t*2.4 + 2.9));
        bokehSum += warmGold  * lensDisc(p, vec2( 0.13 * asp, 0.92), 0.014, 0.18) * (0.44 + 0.16*cos(t*2.0 + 3.7));
        bokehSum += champagne * lensDisc(p, vec2( 0.25 * asp, 0.73), 0.015, 0.16) * (0.48 + 0.18*sin(t*2.3 + 5.1));
        bokehSum += warmGold  * lensDisc(p, vec2( 0.34 * asp, 0.78), 0.011, 0.15) * (0.52 + 0.18*cos(t*2.6 + 0.9));
        bokehSum += accent    * lensDisc(p, vec2( 0.46 * asp, 0.84), 0.016, 0.18) * (0.38 + 0.14*sin(t*1.7 + 4.4));
        bokehSum += champagne * lensDisc(p, vec2(-0.34 * asp, 0.67), 0.012, 0.16) * (0.44 + 0.15*cos(t*2.2 + 2.1));

        // 5. 细腻冬夜星尘微芒
        vec2 st = floor(gl_FragCoord.xy / 3.0);
        float h = fract(sin(dot(st, vec2(12.9898, 78.233))) * 43758.5453);
        float star = step(0.9987, h) * smoothstep(0.42, 0.95, uv.y) * (0.42 + 0.58 * sin(t * 2.2 + h * 42.0));

        col += bokehSum * centerEase * uBoost * uBokehScale + vec3(1.0, 0.96, 0.86) * star * 0.56 * uBokehScale;
        float vig = smoothstep(0.24, 1.18, length((uv - vec2(0.5, 0.5)) * vec2(1.0, 1.08)));
        col *= (1.0 - 0.28 * vig);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    depthWrite: false, depthTest: false, toneMapped: true,
  }));
  bg.frustumCulled = false; bg.renderOrder = -1000;
  camera.add(bg);

  const lGoal = {
    skyTop: new THREE.Color(initTrack.skyTop),
    skyBot: new THREE.Color(initTrack.skyBot),
    bokeh: new THREE.Color(initTrack.bokeh),
    hemiSky: new THREE.Color(initTrack.hemi[0]),
    hemiGnd: new THREE.Color(initTrack.hemi[1]),
    hemiI: initTrack.hemi[2],
    keyC: new THREE.Color(initTrack.key[0]),
    keyI: initTrack.key[1],
    keyPos: new THREE.Vector3(...(initTrack.keyPos || [6.5, 13.5, 9.5])),
    bokehScale: initTrack.bokehScale ?? 1.0,
    rimC: new THREE.Color(initTrack.rim),
    boost: 1.0,
  };
  let curBoost = 1.0;
  const moonSkyTop = new THREE.Color('#050918');
  const moonSkyBot = new THREE.Color('#101d3a');
  const moonBokeh = new THREE.Color('#6284cc');
  const moonHemiSky = new THREE.Color('#6a90da');
  const moonHemiGnd = new THREE.Color('#1b2440');
  const moonKeyC = new THREE.Color('#9ec0fa');
  const moonRimC = new THREE.Color('#7ca4ed');
  const _sSkyTop = new THREE.Color();
  const _sSkyBot = new THREE.Color();
  const _sBokeh = new THREE.Color();
  const _sHemiSky = new THREE.Color();
  const _sHemiGnd = new THREE.Color();
  const _sKeyC = new THREE.Color();
  const _sRimC = new THREE.Color();

  // 球坐标镜头（支持 360° 无缝旋转偷看纸偶背面彩蛋！）
  const cur = { dist: 16.5, az: 0, el: 34, tx: 0, ty: 0.9, tz: 0.2 };
  const goal = { ...cur };
  const ticks = [];
  let lw = 0, lh = 0;

  function place() {
    const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight;
    if (w !== lw || h !== lh) {
      lw = w; lh = h;
      const cap = coarse ? 1.75 : (w > 900 ? 1.5 : 2);
      renderer.setPixelRatio(Math.min(devicePixelRatio, cap));
      renderer.setSize(w, h, false);
      const dpr = renderer.getPixelRatio();
      bg.material.uniforms.res.value.set(w * dpr, h * dpr);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const az = THREE.MathUtils.degToRad(cur.az);
    const el = THREE.MathUtils.degToRad(cur.el);
    const ce = Math.cos(el), se = Math.sin(el);
    camera.position.set(
      cur.tx + cur.dist * ce * Math.sin(az),
      cur.ty + cur.dist * se,
      cur.tz + cur.dist * ce * Math.cos(az),
    );
    camera.lookAt(cur.tx, cur.ty, cur.tz);
  }

  let drag = null, pinch = null;
  const pts = new Map();
  cv.addEventListener('pointerdown', (e) => {
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) drag = { x: e.clientX, y: e.clientY, az: goal.az, el: goal.el };
    else if (pts.size === 2) {
      drag = null;
      const [[x1, y1], [x2, y2]] = [...pts.values()];
      pinch = { d: Math.hypot(x2 - x1, y2 - y1), dist: goal.dist };
    }
  });
  const endPtr = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (pts.size === 0) drag = null; };
  addEventListener('pointerup', endPtr);
  addEventListener('pointercancel', endPtr);
  addEventListener('pointermove', (e) => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pts.size === 2) {
      const [[x1, y1], [x2, y2]] = [...pts.values()];
      const d = Math.hypot(x2 - x1, y2 - y1);
      if (d > 10) goal.dist = THREE.MathUtils.clamp(pinch.dist * (pinch.d / d), 4.6, 36);
      return;
    }
    if (!drag) return;
    // 允许 360° 自由环绕看背面牛皮卡纸彩蛋！
    goal.az = drag.az - (e.clientX - drag.x) * 0.24;
    goal.el = THREE.MathUtils.clamp(drag.el + (e.clientY - drag.y) * 0.14, 10, 68);
  });
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    goal.dist = THREE.MathUtils.clamp(goal.dist * (1 + e.deltaY * 0.001), 4.6, 36);
  }, { passive: false });

  let last = performance.now(), frames = 0, fastShadowUntil = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const k = 1 - Math.pow(0.0012, dt);
    cur.dist += (goal.dist - cur.dist) * k;
    cur.az += (goal.az - cur.az) * k;
    cur.el += (goal.el - cur.el) * k;
    cur.tx += (goal.tx - cur.tx) * k;
    cur.ty += (goal.ty - cur.ty) * k;
    cur.tz += (goal.tz - cur.tz) * k;

    const lk = 1 - Math.pow(0.02, dt);
    curBoost += (lGoal.boost - curBoost) * lk;
    const offMix = Math.max(0, Math.min(1, 1 - curBoost));
    _sSkyTop.copy(lGoal.skyTop).lerp(moonSkyTop, 0.88 * offMix);
    _sSkyBot.copy(lGoal.skyBot).lerp(moonSkyBot, 0.82 * offMix);
    _sBokeh.copy(lGoal.bokeh).lerp(moonBokeh, 0.72 * offMix);
    _sHemiSky.copy(lGoal.hemiSky).lerp(moonHemiSky, 0.80 * offMix);
    _sHemiGnd.copy(lGoal.hemiGnd).lerp(moonHemiGnd, 0.80 * offMix);
    _sKeyC.copy(lGoal.keyC).lerp(moonKeyC, 0.78 * offMix);
    _sRimC.copy(lGoal.rimC).lerp(moonRimC, 0.82 * offMix);

    bg.material.uniforms.uTime.value = now * 0.001;
    bg.material.uniforms.cTop.value.lerp(_sSkyTop, lk);
    bg.material.uniforms.cBot.value.lerp(_sSkyBot, lk);
    bg.material.uniforms.cBokeh.value.lerp(_sBokeh, lk);
    bg.material.uniforms.cRim.value.lerp(_sRimC, lk);
    bg.material.uniforms.uBoost.value = 0.04 + 0.96 * curBoost;
    bg.material.uniforms.uBokehScale.value += (lGoal.bokehScale - bg.material.uniforms.uBokehScale.value) * lk;
    hemi.color.lerp(_sHemiSky, lk); hemi.groundColor.lerp(_sHemiGnd, lk);
    hemi.intensity += (lGoal.hemiI * (0.36 + 0.64 * curBoost) - hemi.intensity) * lk;
    keyLight.color.lerp(_sKeyC, lk);
    keyLight.intensity += (lGoal.keyI * (0.32 + 0.68 * curBoost) - keyLight.intensity) * lk;
    keyLight.position.lerp(lGoal.keyPos, lk);
    rimLight.color.lerp(_sRimC, lk);
    rimLight.intensity += ((0.42 + 0.43 * curBoost) - rimLight.intensity) * lk;

    for (let i = 0; i < ticks.length; i++) ticks[i](dt, now / 1000);
    place();
    // 平时 15Hz 节流阴影省 GPU；开书与翻页折纸展开期间提至 30Hz，让纸偶投影丝滑同步折起与弹立！
    const shStep = now < fastShadowUntil ? 2 : 4;
    if (frames % shStep === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    frames++;
  }
  requestAnimationFrame(loop);

  return {
    renderer, scene, camera, hemi, keyLight, cur, goal,
    onTick: (f) => ticks.push(f),
    dirtyShadow(boostMs = 0) {
      renderer.shadowMap.needsUpdate = true;
      if (boostMs > 0) fastShadowUntil = Math.max(fastShadowUntil, performance.now() + boostMs);
    },
    renderNow() { place(); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); },
    go(v, instant = false) {
      // 最短角度环绕插值，避免从 180° 退回 0° 时绕大圈
      if (v.az !== undefined) {
        let diff = ((v.az - goal.az + 540) % 360) - 180;
        goal.az = goal.az + diff;
      }
      const { az, ...rest } = v;
      Object.assign(goal, rest);
      if (instant) Object.assign(cur, goal);
    },
    setFestiveBoost(b) { lGoal.boost = b; },
    setTrackTheme(tr, instant = false) {
      lGoal.skyTop.set(tr.skyTop); lGoal.skyBot.set(tr.skyBot); lGoal.bokeh.set(tr.bokeh);
      lGoal.hemiSky.set(tr.hemi[0]); lGoal.hemiGnd.set(tr.hemi[1]); lGoal.hemiI = tr.hemi[2];
      lGoal.keyC.set(tr.key[0]); lGoal.keyI = tr.key[1]; lGoal.rimC.set(tr.rim);
      const kp = tr.keyPos || [6.5, 13.5, 9.5];
      lGoal.keyPos.set(kp[0], kp[1], kp[2]);
      lGoal.bokehScale = tr.bokehScale ?? 1.0;
      if (instant) {
        curBoost = lGoal.boost;
        const offMix = Math.max(0, Math.min(1, 1 - curBoost));
        bg.material.uniforms.cTop.value.copy(lGoal.skyTop).lerp(moonSkyTop, 0.88 * offMix);
        bg.material.uniforms.cBot.value.copy(lGoal.skyBot).lerp(moonSkyBot, 0.82 * offMix);
        bg.material.uniforms.cBokeh.value.copy(lGoal.bokeh).lerp(moonBokeh, 0.72 * offMix);
        bg.material.uniforms.cRim.value.copy(lGoal.rimC).lerp(moonRimC, 0.82 * offMix);
        bg.material.uniforms.uBoost.value = 0.04 + 0.96 * curBoost;
        bg.material.uniforms.uBokehScale.value = lGoal.bokehScale;
        hemi.color.copy(lGoal.hemiSky).lerp(moonHemiSky, 0.80 * offMix);
        hemi.groundColor.copy(lGoal.hemiGnd).lerp(moonHemiGnd, 0.80 * offMix);
        hemi.intensity = lGoal.hemiI * (0.36 + 0.64 * curBoost);
        keyLight.color.copy(lGoal.keyC).lerp(moonKeyC, 0.78 * offMix);
        keyLight.intensity = lGoal.keyI * (0.32 + 0.68 * curBoost);
        keyLight.position.copy(lGoal.keyPos);
        rimLight.color.copy(lGoal.rimC).lerp(moonRimC, 0.82 * offMix);
        rimLight.intensity = 0.42 + 0.43 * curBoost;
      }
    },
  };
}
