// 构图 B · 180° 对称大跨页无框立体绘本（四幕专属舞台风格 + 四套角色站位编排 + 真翻页全员收起/弹起动效）
import {
  THREE, MUSICIANS, EXTRAS, TRACKS, ctex,
  buildPaperStandee, contactShadow, glowSprite, getGlowTex, getBokehTex, getZzTex,
} from './engine.js';
import { createStageArt } from './stageArt.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (x, a, b) => clamp01((x - a) / (b - a));
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const easeInCubic = (x) => { const t = clamp01(x); return t * t * t; };
const easeInOutCubic = (x) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const easeOutBack = (x, c1 = 1.35) => {
  const t = clamp01(x);
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

// ---------------------------------------------------------------------------
// 四幕彻底差异化的空间拓扑、大尺度 3D 乐池构造与角色编排（每幕一眼迥异！）
// ---------------------------------------------------------------------------
const STAGE_LAYOUTS = {
  // ① 糖梅仙子：星夜冰湖公园 · 下沉发光冰湖 + 后排弧形双阶雪池乐台 + 复古路灯
  sugarplum: {
    floor: { x: 0, y: 0.008, z: 1.24, sx: 1.24, sz: 0.82 },
    bdY: 0, bdScale: 1.0,
    band: {
      westie:  { x: -2.95, y: 0.48, z: -0.15, ry:  0.46, s: 1.0 },
      fox:     { x: -1.65, y: 0.48, z: -0.92, ry:  0.22, s: 1.0 },
      bunny:   { x:  0.00, y: 0.48, z: -1.14, ry:  0.00, s: 1.0 },
      bear:    { x:  1.65, y: 0.48, z: -0.90, ry: -0.22, s: 1.0 },
      raccoon: { x:  2.95, y: 0.48, z: -0.12, ry: -0.46, s: 1.0 },
    },
    dancers: {
      swan:       { x: -0.16, z:  0.14 },
      nutcracker: { x:  0.78, z: -0.08 },
      penguin:    { x: -1.08, z: -0.22 },
    },
    owl: { x: -2.85, y: 0.0, z: 2.08, ry: 0.48, s: 1.0 },
  },

  // ② 花之圆舞曲：皇家玫瑰花亭 · 中央 6 柱白色铁艺玫瑰圆亭 + 左右高空悬挑双层包厢乐池（y=0.96!）
  flowers: {
    floor: { x: 0, y: 0.12, z: 0.65, sx: 1.15, sz: 0.88 },
    bdY: 0, bdScale: 1.0,
    band: {
      westie:  { x: -3.28, y: 0.96, z: -0.12, ry:  0.52, s: 0.94 }, // 左高空花廊包厢！
      fox:     { x: -2.52, y: 0.96, z: -1.02, ry:  0.34, s: 0.92 }, // 左高空包厢内侧
      bunny:   { x:  2.52, y: 0.96, z: -1.02, ry: -0.34, s: 0.92 }, // 右高空包厢内侧
      bear:    { x:  3.32, y: 0.96, z: -0.10, ry: -0.52, s: 0.92 }, // 右高空花廊包厢！
      raccoon: { x:  3.38, y: 0.22, z:  1.42, ry: -0.68, s: 0.95 }, // 右前花坛低台
    },
    dancers: {
      swan:       { x:  0.00, z: -0.02 }, // 站在 6 柱白色玫瑰花亭正中！
      nutcracker: { x:  0.84, z:  0.28 },
      penguin:    { x: -0.84, z:  0.28 },
    },
    owl: { x: -3.18, y: 0.22, z: 1.56, ry: 0.62, s: 0.95 }, // 左前花坛低台与浣熊对称！
  },

  // ③ 进行曲：维多利亚大剧院 · 彻底前后反转！前排下沉交响乐池（带木金围栏）+ 后方 0.86 高红幕金框主舞台！
  march: {
    floor: { x: 0, y: 0.88, z: -0.35, sx: 1.24, sz: 0.68 },
    bdY: 0.86, bdScale: 0.85,
    band: {
      westie:  { x: -3.35, y: 0.0, z: 1.22, ry:  0.34, s: 0.86 }, // 最前排下沉乐池左翼！
      fox:     { x: -2.02, y: 0.0, z: 1.72, ry:  0.18, s: 0.84 }, // 前排下沉乐池左中
      bunny:   { x:  1.65, y: 0.0, z: 1.78, ry: -0.16, s: 0.84 }, // 前排下沉乐池右中
      bear:    { x:  2.78, y: 0.0, z: 1.52, ry: -0.28, s: 0.84 }, // 前排下沉乐池右翼
      raccoon: { x:  3.58, y: 0.0, z: 0.92, ry: -0.44, s: 0.84 }, // 前排下沉乐池最右
    },
    dancers: {
      nutcracker: { x:  0.00, z:  0.12 }, // 高高站在 0.88 红幕主舞台正中检阅！
      swan:       { x: -1.10, z: -0.08 },
      penguin:    { x:  1.10, z: -0.08 },
    },
    owl: { x: -0.15, y: 0.0, z: 2.02, ry: 0.04, s: 0.80 }, // 正前排乐池中央指挥席！
  },

  // ④ 俄罗斯舞曲：莫斯科红场三层陡峭金字塔交响高台（西高地与小浣熊登顶 y=1.12 狂欢！）+ 四角高灯柱挂彩灯串！
  trepak: {
    floor: { x: 0, y: 0.18, z: 1.48, sx: 1.32, sz: 0.78 },
    bdY: 0.35, bdScale: 0.96,
    band: {
      westie:  { x: -0.98, y: 1.12, z: -1.02, ry:  0.12, s: 0.96 }, // 顶层云端金字塔高台左王炸！
      raccoon: { x:  0.98, y: 1.12, z: -1.02, ry: -0.12, s: 0.96 }, // 顶层云端金字塔高台右王炸！
      fox:     { x: -2.68, y: 0.64, z: -0.42, ry:  0.38, s: 0.96 }, // 中层左翼阶梯高台
      bear:    { x:  2.68, y: 0.64, z: -0.42, ry: -0.38, s: 0.94 }, // 中层右翼阶梯高台
      bunny:   { x: -3.28, y: 0.24, z:  0.98, ry:  0.58, s: 0.94 }, // 前左低阶广场角
    },
    dancers: {
      swan:       { x:  0.00, z:  0.14 },
      nutcracker: { x:  1.02, z: -0.16 },
      penguin:    { x: -1.02, z: -0.16 },
    },
    owl: { x: 3.12, y: 0.24, z: 1.24, ry: -0.58, s: 0.94 }, // 前右低阶广场角与长笛兔呼应！
  },
};

// ---------------------------------------------------------------------------
// 四幕专属书页底绘（星夜银蓝 / 玫瑰奶油粉 / 圣诞冬青羊皮纸 / 沙俄绯金花边）
// ---------------------------------------------------------------------------
function makePageTexture(side /* 'left' | 'right' */, trackId) {
  const palette = {
    sugarplum: {
      spine: '#ddd0ba', mid: '#f5ecd9', bright: '#fbf6e9', edge: '#ece0cb',
      wash1: 'rgba(124, 162, 208, 0.38)', wash2: 'rgba(176, 206, 236, 0.16)',
      frame1: '#c89e4e', frame2: 'rgba(200,158,78,0.62)', accent: '#9bbce0',
    },
    flowers: {
      spine: '#e4cdd0', mid: '#fbf0ef', bright: '#fff7f6', edge: '#f2dfe1',
      wash1: 'rgba(232, 166, 184, 0.36)', wash2: 'rgba(246, 204, 214, 0.18)',
      frame1: '#d28fa0', frame2: 'rgba(216,164,96,0.72)', accent: '#e59fb0',
    },
    march: {
      spine: '#d8c5a4', mid: '#f4e6ca', bright: '#faf1dd', edge: '#e8d5b3',
      wash1: 'rgba(72, 114, 78, 0.24)', wash2: 'rgba(202, 164, 92, 0.16)',
      frame1: '#9c2d2c', frame2: '#3d6b48', accent: '#c9973e',
    },
    trepak: {
      spine: '#d8be9e', mid: '#f6e4c8', bright: '#fcf0db', edge: '#e9cfa9',
      wash1: 'rgba(178, 62, 50, 0.28)', wash2: 'rgba(234, 164, 76, 0.20)',
      frame1: '#b2322d', frame2: '#d5a044', accent: '#3c8882',
    },
  }[trackId] || {};

  const tex = ctex(512, 680, (g, w, h) => {
    const gr = g.createLinearGradient(side === 'left' ? w : 0, 0, side === 'left' ? 0 : w, 0);
    gr.addColorStop(0, palette.spine);
    gr.addColorStop(0.08, palette.mid);
    gr.addColorStop(0.92, palette.bright);
    gr.addColorStop(1, palette.edge);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    // 上半页水彩氛围晕染
    const sky = g.createLinearGradient(0, 0, 0, h * 0.56);
    sky.addColorStop(0, palette.wash1);
    sky.addColorStop(0.55, palette.wash2);
    sky.addColorStop(1, 'rgba(255,250,240,0)');
    g.fillStyle = sky;
    g.fillRect(20, 20, w - 40, h * 0.56);

    // 1. 细腻棉纸颗粒 + 淡淡复古五线谱底纹（印于下页角边缘，绝不抢主舞台！）
    let s = (side === 'left' ? 4129 : 8821) + trackId.length * 131;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 820; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(255,252,244,0.34)' : 'rgba(110,75,40,0.06)';
      g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
    }
    // 极克制的古董淡金五线谱边饰（底部空白边距内）
    g.strokeStyle = 'rgba(155, 118, 68, 0.16)'; g.lineWidth = 1.0;
    const staffY = h - 76;
    const sx0 = side === 'left' ? 68 : 26, sx1 = side === 'left' ? w - 26 : w - 68;
    for (let ln = 0; ln < 5; ln++) {
      g.beginPath(); g.moveTo(sx0, staffY + ln * 4.5); g.lineTo(sx1, staffY + ln * 4.5); g.stroke();
    }
    g.fillStyle = 'rgba(148, 108, 60, 0.22)';
    for (let k = 0; k < 7; k++) {
      const nx = sx0 + 26 + k * ((sx1 - sx0 - 52) / 6);
      const ny = staffY + ((k * 2 + trackId.length) % 5) * 4.5;
      g.beginPath(); g.ellipse(nx, ny, 3.2, 2.2, -0.35, 0, Math.PI * 2); g.fill();
      g.fillRect(nx + 2.4, ny - 12, 1.1, 12);
    }

    // 2. 主题专属古典花边（外侧三边，书脊敞开）
    const drawFrame = (m, lw, col, dash = []) => {
      g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(dash);
      g.beginPath();
      if (side === 'left') {
        g.moveTo(w, m); g.lineTo(m, m); g.lineTo(m, h - m); g.lineTo(w, h - m);
      } else {
        g.moveTo(0, m); g.lineTo(w - m, m); g.lineTo(w - m, h - m); g.lineTo(0, h - m);
      }
      g.stroke();
      g.setLineDash([]);
    };
    drawFrame(20, 3.2, palette.frame1);
    drawFrame(29, 1.5, palette.frame2, trackId === 'march' ? [10, 6] : trackId === 'trepak' ? [6, 4] : []);
    drawFrame(35, 0.8, 'rgba(190, 148, 78, 0.35)');

    // 3. 典藏古书页眉与罗马页码（极雅致小号衬线烫金字）
    const metaMap = {
      sugarplum: { act: 'OP. 71 · ACT I', name: 'SUGAR PLUM FAIRY', pL: 'i', pR: 'ii' },
      flowers:   { act: 'OP. 71 · ACT II', name: 'WALTZ OF THE FLOWERS', pL: 'iii', pR: 'iv' },
      march:     { act: 'OP. 71 · ACT III', name: 'MARCH OF THE SOLDIERS', pL: 'v', pR: 'vi' },
      trepak:    { act: 'OP. 71 · ACT IV', name: 'RUSSIAN DANCE · TREPAK', pL: 'vii', pR: 'viii' },
    }[trackId] || { act: 'OP. 71', name: 'THE NUTCRACKER', pL: 'i', pR: 'ii' };
    g.fillStyle = 'rgba(138, 98, 48, 0.56)';
    g.font = 'italic 600 12px Georgia, serif';
    g.textAlign = side === 'left' ? 'left' : 'right';
    g.fillText(side === 'left' ? metaMap.act : metaMap.name, side === 'left' ? 76 : w - 76, 48);
    g.font = 'italic 600 13px Georgia, serif';
    g.fillText(side === 'left' ? `— ${metaMap.pL} —` : `— ${metaMap.pR} —`, side === 'left' ? 78 : w - 78, h - 38);

    // 4. 维多利亚古典卷草外角花饰
    const cx = side === 'left' ? 50 : w - 50;
    const dirX = side === 'left' ? 1 : -1;
    [50, h - 50].forEach((cy, rowIdx) => {
      const dirY = rowIdx === 0 ? 1 : -1;
      // 精致卷草 L 形角线
      g.strokeStyle = palette.frame1; g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(cx - dirX * 14, cy + dirY * 26);
      g.quadraticCurveTo(cx - dirX * 12, cy - dirY * 12, cx + dirX * 26, cy - dirY * 14);
      g.stroke();
      g.beginPath();
      g.arc(cx + dirX * 16, cy - dirY * 6, 5.5, 0, Math.PI * 1.5);
      g.stroke();

      if (trackId === 'flowers') {
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          g.fillStyle = 'rgba(232,148,168,0.48)';
          g.beginPath(); g.arc(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 5, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = '#d7a855'; g.beginPath(); g.arc(cx, cy, 4, 0, Math.PI * 2); g.fill();
      } else if (trackId === 'march') {
        g.fillStyle = '#3d6b48';
        g.beginPath(); g.ellipse(cx - 8, cy, 9, 4.5, -0.4, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(cx + 8, cy, 9, 4.5, 0.4, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#b4322e';
        g.beginPath(); g.arc(cx, cy + 2, 3.8, 0, Math.PI * 2); g.fill();
      } else if (trackId === 'trepak') {
        g.fillStyle = palette.accent;
        g.beginPath(); g.moveTo(cx, cy - 12); g.lineTo(cx + 12, cy); g.lineTo(cx, cy + 12); g.lineTo(cx - 12, cy); g.closePath(); g.fill();
        g.fillStyle = '#f2c86c'; g.beginPath(); g.arc(cx, cy, 4, 0, Math.PI * 2); g.fill();
      } else {
        g.beginPath(); g.arc(cx, cy, 10, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#d7b060'; g.beginPath(); g.arc(cx, cy, 3.2, 0, Math.PI * 2); g.fill();
      }
    });

    // 5. 书脊装订沟槽柔和暗影（加深精装开页折痕真实感！）
    const spGr = g.createLinearGradient(side === 'left' ? w : 0, 0, side === 'left' ? w - 42 : 42, 0);
    spGr.addColorStop(0, 'rgba(62, 36, 20, 0.34)');
    spGr.addColorStop(0.35, 'rgba(82, 52, 28, 0.12)');
    spGr.addColorStop(1, 'rgba(82, 52, 28, 0)');
    g.fillStyle = spGr;
    g.fillRect(side === 'left' ? w - 42 : 0, 0, 42, h);

    if (trackId === 'flowers') {
      for (let i = 0; i < 14; i++) {
        g.fillStyle = i % 2 ? 'rgba(240,168,186,0.28)' : 'rgba(250,210,185,0.28)';
        g.beginPath(); g.ellipse(60 + rnd() * (w - 120), 60 + rnd() * (h - 120), 8, 4.5, rnd() * 3, 0, Math.PI * 2); g.fill();
      }
    }
  });

  if (side === 'left') {
    tex.wrapS = THREE.RepeatWrapping; tex.repeat.x = -1; tex.offset.x = 1;
  }
  return tex;
}

// ---------------------------------------------------------------------------
// 四幕专属中央舞池（蓝星光冰湖 / 玫瑰大理石圆舞池 / 圣诞红丝绒流苏圆毯 / 红金星芒宫廷舞池）
// ---------------------------------------------------------------------------
function makeFloorTexture(trackId) {
  return ctex(256, 256, (g) => {
    if (trackId === 'sugarplum') {
      // ① 淡冰蓝星光冰湖
      const gr = g.createRadialGradient(128, 128, 10, 128, 128, 126);
      gr.addColorStop(0, '#eff8ff');
      gr.addColorStop(0.58, '#b6daf5');
      gr.addColorStop(0.88, '#87b7dc');
      gr.addColorStop(0.96, 'rgba(246, 238, 220, 0.85)');
      gr.addColorStop(1, 'rgba(246, 238, 220, 0)');
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1.8;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(128 + (i - 2.5) * 12, 128, 34 + i * 12, 0.25, 2.4); g.stroke(); }
      g.fillStyle = 'rgba(255,250,232,0.92)';
      for (let i = 0; i < 24; i++) { const a = i * 2.399, r = 18 + (i * 4.1) % 92; g.fillRect(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 2.5, 2.5); }
    } else if (trackId === 'flowers') {
      // ② 维多利亚玫瑰大理石圆舞池
      const gr = g.createRadialGradient(128, 128, 8, 128, 128, 126);
      gr.addColorStop(0, '#fff9f8');
      gr.addColorStop(0.52, '#f9dce2');
      gr.addColorStop(0.85, '#e8b3c0');
      gr.addColorStop(0.95, 'rgba(218, 174, 106, 0.9)');
      gr.addColorStop(1, 'rgba(246, 230, 230, 0)');
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      // 金色花瓣同心圆雕纹
      g.strokeStyle = 'rgba(208, 160, 86, 0.65)'; g.lineWidth = 2.2;
      g.beginPath(); g.arc(128, 128, 104, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(128, 128, 66, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        g.fillStyle = 'rgba(255, 246, 248, 0.68)';
        g.beginPath(); g.ellipse(128 + Math.cos(a) * 85, 128 + Math.sin(a) * 85, 14, 7, a, 0, Math.PI * 2); g.fill();
      }
    } else if (trackId === 'march') {
      // ③ 圣诞客厅酒红镶金流苏圆毯
      // 外圈暖米流苏锯齿
      g.strokeStyle = 'rgba(235, 212, 168, 0.85)'; g.lineWidth = 2.5;
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        g.beginPath(); g.moveTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112);
        g.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124); g.stroke();
      }
      const gr = g.createRadialGradient(128, 128, 12, 128, 128, 114);
      gr.addColorStop(0, '#b53a36');
      gr.addColorStop(0.68, '#8a2224');
      gr.addColorStop(0.95, '#66171a');
      gr.addColorStop(1, 'rgba(102, 23, 26, 0)');
      g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 114, 0, Math.PI * 2); g.fill();
      // 绿金双环边 + 八角圣诞金星
      g.strokeStyle = '#3f6e49'; g.lineWidth = 7;
      g.beginPath(); g.arc(128, 128, 98, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#ebc46e'; g.lineWidth = 2.4;
      g.beginPath(); g.arc(128, 128, 104, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(128, 128, 91, 0, Math.PI * 2); g.stroke();
      g.fillStyle = 'rgba(244, 206, 116, 0.55)';
      g.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, r = i % 2 === 0 ? 54 : 22;
        const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.closePath(); g.fill();
    } else {
      // ④ 俄罗斯红金太阳花宫廷拼花舞池
      const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
      gr.addColorStop(0, '#fff0c4');
      gr.addColorStop(0.42, '#e8a24a');
      gr.addColorStop(0.78, '#a6332c');
      gr.addColorStop(0.95, '#3b7d78');
      gr.addColorStop(1, 'rgba(59, 125, 120, 0)');
      g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255, 224, 146, 0.72)'; g.lineWidth = 2.2;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        g.beginPath(); g.moveTo(128 + Math.cos(a) * 18, 128 + Math.sin(a) * 18);
        g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke();
      }
      g.strokeStyle = '#f5ce70'; g.lineWidth = 3.5;
      g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(128, 128, 62, 0, Math.PI * 2); g.stroke();
    }
  });
}

function makeDeskTexture() {
  return ctex(512, 512, (g, w, h) => {
    g.fillStyle = '#3b2418';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      const v = Math.sin(y * 0.08) * 8 + Math.cos(y * 0.23) * 5;
      g.fillStyle = `rgba(${56 + v}, ${34 + v * 0.6}, ${22 + v * 0.4}, 0.45)`;
      g.fillRect(0, y, w, 2.6);
    }
    const gr = g.createRadialGradient(w * 0.5, h * 0.52, 30, w * 0.5, h * 0.52, w * 0.58);
    gr.addColorStop(0, 'rgba(255, 206, 134, 0.16)');
    gr.addColorStop(0.55, 'rgba(28, 14, 10, 0.12)');
    gr.addColorStop(1, 'rgba(10, 6, 8, 0.72)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    const mask = g.createLinearGradient(0, 0, 0, h);
    mask.addColorStop(0, 'rgba(255,255,255,0)');
    mask.addColorStop(0.24, 'rgba(255,255,255,0.85)');
    mask.addColorStop(0.40, 'rgba(255,255,255,1)');
    mask.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = mask;
    g.fillRect(0, 0, w, h);
  });
}

// ---------------------------------------------------------------------------
// 构建整座 180° 对称大跨页立体绘本舞台
// ---------------------------------------------------------------------------
export function buildStorybook(scene, { manifest, textures, coverTex }, initTrack, onEvent) {
  const root = new THREE.Group();
  scene.add(root);

  // 预烘焙四幕专属书页与舞池纹理（启动一次生成，换页零卡顿、零额外 Draw Call！）
  const pageTexMap = {};
  const floorTexMap = {};
  TRACKS.forEach((tr) => {
    pageTexMap[tr.id] = { left: makePageTexture('left', tr.id), right: makePageTexture('right', tr.id) };
    floorTexMap[tr.id] = makeFloorTexture(tr.id);
  });

  // 1. 温暖胡桃木书桌桌面（远缘自然羽化融入冬夜散景）
  const desk = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 22),
    new THREE.MeshLambertMaterial({ map: makeDeskTexture(), transparent: true }),
  );
  desk.rotation.x = -Math.PI / 2;
  desk.position.set(0, -0.02, 1.2);
  desk.receiveShadow = true;
  root.add(desk);

  const bookGroup = new THREE.Group();
  root.add(bookGroup);

  const PW = 4.65, PD = 6.2, BT = 0.14, PT = 0.22;
  const art = createStageArt();
  const burgundyMat = new THREE.MeshLambertMaterial({ color: '#5c1820' });
  const goldMat = new THREE.MeshPhongMaterial({ color: '#dfb862', shininess: 95, specular: '#fff0c8' });
  const pageEdgeMat = art.pageEdgeMat; // 古董千层刷金书页切口！
  const coverMat = new THREE.MeshLambertMaterial({ map: coverTex });

  const bookShadow = contactShadow(bookGroup, 11.4, 7.6, 0, 0.002, 0, 0.56);

  // 书脊中轴 + 鎏金护角 + 垂落于胡桃木桌面的酒红镶金丝绸书签带！
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, PD + 0.14, 14, 1, false, 0, Math.PI), burgundyMat);
  spine.rotation.x = Math.PI / 2;
  spine.rotation.z = Math.PI;
  spine.position.set(0, 0.12, 0);
  bookGroup.add(spine);
  for (const z of [-2.4, -1.2, 1.2, 2.4]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.07), goldMat);
    band.position.set(0, 0.02, z);
    bookGroup.add(band);
  }

  // 酒红镶金丝绸书签带（从书脊下端优雅垂落桌面，随音乐微微摆动！）
  const ribSegs = 12;
  const ribGeo = new THREE.PlaneGeometry(0.24, 1.38, 2, ribSegs);
  ribGeo.rotateX(-Math.PI / 2);
  // 将末端剪出优雅燕尾 V 缺口
  const ribPos = ribGeo.attributes.position;
  const ribBase = Float32Array.from(ribPos.array);
  for (let i = 0; i < ribPos.count; i++) {
    const z = ribPos.getZ(i), x = ribPos.getX(i);
    // z 从 -0.69 (书脊) 到 +0.69 (垂尾)
    const u = (z + 0.69) / 1.38;
    if (u > 0.96 && Math.abs(x) < 0.02) {
      ribPos.setZ(i, z - 0.16);
      ribBase[i * 3 + 2] = z - 0.16;
    }
    // 从书脊高处顺滑垂落至桌面
    const yCurve = (1 - Math.min(1, u * 3.2)) * 0.24 + 0.008;
    ribPos.setY(i, yCurve);
    ribBase[i * 3 + 1] = yCurve;
  }
  ribGeo.computeVertexNormals();
  const bookmark = new THREE.Mesh(ribGeo, art.ribbonMat);
  bookmark.position.set(0, 0, PD / 2 + 0.62);
  bookmark.castShadow = true; bookmark.receiveShadow = true;
  bookGroup.add(bookmark);

  // 冬夜书桌边缘微缩静物（复古深古铜烛台暖蜡 + 丰满圣诞冬青红浆果枝，随开合书动态留白构图！）
  const deskProps = new THREE.Group();
  root.add(deskProps);
  const bronzeMat = new THREE.MeshPhongMaterial({ color: '#7a5726', shininess: 65, specular: '#e4be70' });
  const candleGroup = new THREE.Group();
  candleGroup.position.set(-5.95, 0, -1.92);
  deskProps.add(candleGroup);
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.30, 0.065, 18), bronzeMat);
  saucer.position.y = 0.032; saucer.receiveShadow = true; candleGroup.add(saucer);
  const saucerRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.02, 6, 20), goldMat);
  saucerRim.rotation.x = Math.PI / 2; saucerRim.position.y = 0.064; candleGroup.add(saucerRim);
  const dripCup = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.20, 0.09, 14), bronzeMat);
  dripCup.position.y = 0.095; candleGroup.add(dripCup);
  const saucerHandle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 6, 14, Math.PI * 1.45), bronzeMat);
  saucerHandle.position.set(-0.42, 0.12, 0); candleGroup.add(saucerHandle);
  const candleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.86, 16), art.candleWaxMat);
  candleBody.position.y = 0.52; candleBody.castShadow = true; candleGroup.add(candleBody);
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.09, 6), new THREE.MeshBasicMaterial({ color: '#2b1a12' }));
  wick.position.y = 0.98; candleGroup.add(wick);
  const flameMesh = new THREE.Sprite(new THREE.SpriteMaterial({
    map: art.flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  flameMesh.scale.set(0.32, 0.44, 1);
  flameMesh.position.set(0, 1.12, 0); candleGroup.add(flameMesh);
  const candleHalo = glowSprite(candleGroup, 2.15, 0, 1.10, 0, '#ffba58', 0.68);
  const candlePool = new THREE.Mesh(
    new THREE.CircleGeometry(1.85, 24),
    new THREE.MeshBasicMaterial({ map: getGlowTex(), color: '#ffc266', transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  candlePool.rotation.x = -Math.PI / 2; candlePool.position.y = 0.006; candleGroup.add(candlePool);
  contactShadow(candleGroup, 1.05, 1.05, 0, 0.004, 0, 0.52);

  // 书桌远角两枝手绘油画风冬青红浆果冷杉枝（左前随书本开合自动让位，合书也不裁切！）
  const sprigLeft = new THREE.Group();
  sprigLeft.position.set(-5.75, 0.02, 1.95); sprigLeft.rotation.y = 0.36;
  deskProps.add(sprigLeft);
  const slMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.15), art.pineSprigMat);
  slMesh.rotation.x = -Math.PI / 2; slMesh.receiveShadow = true; sprigLeft.add(slMesh);
  contactShadow(sprigLeft, 1.65, 1.05, 0, -0.012, 0, 0.36);

  const sprigRight = new THREE.Group();
  sprigRight.position.set(5.95, 0.02, -1.62); sprigRight.rotation.y = -2.52; sprigRight.scale.setScalar(0.94);
  deskProps.add(sprigRight);
  const srMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.15), art.pineSprigMat);
  srMesh.rotation.x = -Math.PI / 2; srMesh.receiveShadow = true; sprigRight.add(srMesh);
  contactShadow(sprigRight, 1.65, 1.05, 0, -0.012, 0, 0.36);

  // 右半本书（动态可换贴图材质 rPageMat）
  const rightHalf = new THREE.Group();
  bookGroup.add(rightHalf);
  const rCover = new THREE.Mesh(new THREE.BoxGeometry(PW + 0.16, BT, PD + 0.24), burgundyMat);
  rCover.position.set(PW / 2 + 0.04, BT / 2, 0);
  rCover.receiveShadow = true; rCover.castShadow = true;
  rightHalf.add(rCover);
  // 精装书壳外角鎏金包角
  for (const sz of [-1, 1]) {
    const corner = new THREE.Mesh(new THREE.BoxGeometry(0.36, BT + 0.018, 0.36), goldMat);
    corner.position.set(PW + 0.12 - 0.16, BT / 2, sz * (PD / 2 + 0.12 - 0.16));
    rightHalf.add(corner);
  }
  const rPageMat = new THREE.MeshLambertMaterial({ map: pageTexMap[initTrack.id].right });
  const rBlock = new THREE.Mesh(
    new THREE.BoxGeometry(PW, PT, PD),
    [pageEdgeMat, pageEdgeMat, rPageMat, pageEdgeMat, pageEdgeMat, pageEdgeMat],
  );
  rBlock.position.set(PW / 2, BT + PT / 2, 0);
  rBlock.receiveShadow = true;
  rightHalf.add(rBlock);

  // 左半本书（修正 -Y 底面 V 轴翻转，确保左页页眉、天色晕染与右页严格同向！）
  const leftPivot = new THREE.Group();
  leftPivot.position.set(0, BT + PT, 0);
  bookGroup.add(leftPivot);

  const lCover = new THREE.Mesh(
    new THREE.BoxGeometry(PW + 0.16, BT, PD + 0.24),
    [burgundyMat, burgundyMat, coverMat, burgundyMat, burgundyMat, burgundyMat],
  );
  lCover.position.set(PW / 2 + 0.04, PT + BT / 2, 0);
  lCover.castShadow = true; lCover.receiveShadow = true;
  lCover.userData.pickId = 'cover';
  leftPivot.add(lCover);
  for (const sz of [-1, 1]) {
    const corner = new THREE.Mesh(new THREE.BoxGeometry(0.36, BT + 0.018, 0.36), goldMat);
    corner.position.set(PW + 0.12 - 0.16, PT + BT / 2, sz * (PD / 2 + 0.12 - 0.16));
    leftPivot.add(corner);
  }

  const lPageMat = new THREE.MeshLambertMaterial({ map: pageTexMap[initTrack.id].left });
  const lBlockGeo = new THREE.BoxGeometry(PW, PT, PD);
  const lbN = lBlockGeo.attributes.normal, lbUV = lBlockGeo.attributes.uv;
  for (let i = 0; i < lbN.count; i++) {
    if (lbN.getY(i) < -0.5) lbUV.setY(i, 1 - lbUV.getY(i));
  }
  lbUV.needsUpdate = true;
  const lBlock = new THREE.Mesh(
    lBlockGeo,
    [pageEdgeMat, pageEdgeMat, pageEdgeMat, lPageMat, pageEdgeMat, pageEdgeMat],
  );
  lBlock.position.set(PW / 2, PT / 2, 0);
  lBlock.receiveShadow = true;
  leftPivot.add(lBlock);

  // -------------------------------------------------------------------------
  // 跨页舞台容器
  // -------------------------------------------------------------------------
  const PAGE_Y = BT + PT + 0.012;
  const stageRoot = new THREE.Group();
  stageRoot.position.set(0, PAGE_Y, 0);
  bookGroup.add(stageRoot);

  // ① 中央舞池（每幕动态切换纹理、光晕色与位置！）
  const iceMat = new THREE.MeshPhongMaterial({
    map: floorTexMap[initTrack.id], transparent: true, shininess: 95, specular: '#ffffff',
    emissive: new THREE.Color(initTrack.floorEmissive), emissiveIntensity: initTrack.floorEmissiveI, depthWrite: false,
  });
  const icePond = new THREE.Mesh(new THREE.CircleGeometry(1.78, 48), iceMat);
  icePond.rotation.x = -Math.PI / 2;
  icePond.receiveShadow = true;
  stageRoot.add(icePond);

  const rippleMat = new THREE.MeshBasicMaterial({
    color: '#fff0bd', transparent: true, opacity: 0, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.44, 40), rippleMat);
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.set(0, 0.022, 1.12);
  stageRoot.add(ripple);
  let rippleT = 0;

  const spotMat = new THREE.MeshBasicMaterial({
    map: getGlowTex(), color: '#ffe09b', transparent: true, opacity: 0.42,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const spotPool = new THREE.Mesh(new THREE.CircleGeometry(1.35, 28), spotMat);
  spotPool.rotation.x = -Math.PI / 2;
  spotPool.position.set(0, 0.015, 0.8);
  stageRoot.add(spotPool);
  let spotGoalX = 0, spotGoalZ = 0.8;

  // ② 4 套可折平/弹起的无框立体书居中主布景 + 4 套精工水彩雕花 3D 折纸舞台建筑！
  const backdrops = {};
  const bdGlows = [];
  const stageArches = {};
  const archGlows = [];

  // 共享建筑纸艺材质与常用小几何体（大量复用以保持 60 FPS 低内存开销）
  const creamCardMat = new THREE.MeshLambertMaterial({ color: '#f6eedc' });
  const woodPitMat   = new THREE.MeshLambertMaterial({ color: '#5b3326' });
  const velvetRedMat = new THREE.MeshLambertMaterial({ color: '#8a1b22' });
  const curtainMat   = new THREE.MeshPhongMaterial({ color: '#a22127', shininess: 26, specular: '#e47a6c' });
  const hollyGrnMat  = new THREE.MeshLambertMaterial({ color: '#356042' });
  const royalRedMat  = new THREE.MeshLambertMaterial({ color: '#9e2a29' });
  const ironDarkMat  = new THREE.MeshPhongMaterial({ color: '#2b252c', shininess: 48, specular: '#908898' });
  const warmBulbMat  = new THREE.MeshBasicMaterial({ color: '#fff0be' });
  const pinkBulbMat  = new THREE.MeshBasicMaterial({ color: '#ffe4ea' });
  const orangeBulbMat = new THREE.MeshBasicMaterial({ color: '#ffd37a' });
  const warmBulbOn = new THREE.Color('#fff0be'), warmBulbOff = new THREE.Color('#393246');
  const pinkBulbOn = new THREE.Color('#ffe4ea'), pinkBulbOff = new THREE.Color('#3f3042');
  const orangeBulbOn = new THREE.Color('#ffd37a'), orangeBulbOff = new THREE.Color('#3a3140');
  const cardLitColor = new THREE.Color('#ffffff'), cardRestColor = new THREE.Color('#6a6e8e');
  const bandRingGeo = new THREE.RingGeometry(0.40, 0.64, 32);

  const bulbGeo = new THREE.SphereGeometry(0.052, 8, 6);
  const finialGeo = new THREE.SphereGeometry(0.055, 8, 6);

  function addBox(parent, w, h, d, mat, x, y, z, ry = 0, cast = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.y = ry;
    m.castShadow = cast; m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // 精工雕花台座构建器：顶面水彩图案 + 四周雕花立面 + 精致纤细镶金收边（彻底告别厚重纯黄大色块！）
  function addCraftPlatform(parent, w, h, d, topMat, sideMat, x, y, z, ry = 0, trimMat = goldMat) {
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    grp.rotation.y = ry;
    parent.add(grp);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      [sideMat, sideMat, topMat, sideMat, sideMat, sideMat],
    );
    body.position.y = h / 2;
    body.castShadow = true; body.receiveShadow = true;
    grp.add(body);
    // 顶部纤细金边（略低于顶面 0.008，四周仅突出 0.035，只勾金边不盖住顶面水彩花纹！）
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.07, 0.032, d + 0.07), trimMat);
    trim.position.y = h - 0.024;
    trim.receiveShadow = true;
    grp.add(trim);
    return grp;
  }

  // 沿着 3D 贝塞尔曲线生成垂挂彩旗/流苏单面网格（1 个 Draw Call！）
  function makeCurvedBannerGeo(curve, drop = 0.34, segs = 14) {
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const pt = curve.getPoint(u);
      pos.push(pt.x, pt.y, pt.z); uvs.push(u, 1);
      pos.push(pt.x, pt.y - drop, pt.z); uvs.push(u, 0);
      if (i < segs) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, b, c, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  // 共享迷你中景折纸道具构建器（低面数、高精致度，全部绑定台座/铰链随翻页同步折展！）
  const standStemGeo = new THREE.CylinderGeometry(0.012, 0.018, 0.48, 6);
  const standFootGeo = new THREE.CylinderGeometry(0.06, 0.09, 0.04, 8);
  const standDeskGeo = new THREE.PlaneGeometry(0.28, 0.20);
  const urnFootGeo = new THREE.CylinderGeometry(0.08, 0.11, 0.09, 10);
  const urnBowlGeo = new THREE.CylinderGeometry(0.16, 0.075, 0.17, 10);
  const bowOrbGeo = new THREE.SphereGeometry(0.042, 6, 5);
  const crystalGeo = new THREE.OctahedronGeometry(0.042, 0);

  function addMusicStand(parent, x, y, z, ry = 0, withLamp = false) {
    const sg = new THREE.Group();
    sg.position.set(x, y, z); sg.rotation.y = ry;
    parent.add(sg);
    const ft = new THREE.Mesh(standFootGeo, goldMat); ft.position.y = 0.02; sg.add(ft);
    const st = new THREE.Mesh(standStemGeo, goldMat); st.position.y = 0.26; sg.add(st);
    const board = new THREE.Mesh(standDeskGeo, art.sheetMusicMat);
    board.position.set(0, 0.50, 0.02); board.rotation.x = -0.52; sg.add(board);
    if (withLamp) {
      const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 6), goldMat);
      lm.rotation.z = Math.PI / 2; lm.position.set(0, 0.58, -0.02); sg.add(lm);
      archGlows.push(glowSprite(sg, 0.42, 0, 0.56, 0.03, '#ffe092', 0.52));
    }
    return sg;
  }

  function addRoseUrn(parent, x, y, z, s = 1) {
    const ug = new THREE.Group();
    ug.position.set(x, y, z); ug.scale.setScalar(s);
    parent.add(ug);
    const f = new THREE.Mesh(urnFootGeo, goldMat); f.position.y = 0.045; ug.add(f);
    const b = new THREE.Mesh(urnBowlGeo, creamCardMat); b.position.y = 0.16; b.castShadow = true; ug.add(b);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 14), goldMat);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.245; ug.add(rim);
    // 十字交叉水彩玫瑰花簇纸雕，任意角度都饱满丰盈！
    for (const rot of [0, Math.PI / 2]) {
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52), art.roseBouquetMat);
      fl.position.y = 0.36; fl.rotation.y = rot; ug.add(fl);
    }
    return ug;
  }

  function addGiftBox(parent, w, h, d, mat, x, y, z, ry = 0) {
    const gg = new THREE.Group();
    gg.position.set(x, y, z); gg.rotation.y = ry;
    parent.add(gg);
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    box.position.y = h / 2; box.castShadow = true; box.receiveShadow = true; gg.add(box);
    // 顶部缎带蝴蝶结
    for (const side of [-1, 1]) {
      const lp = new THREE.Mesh(bowOrbGeo, goldMat);
      lp.scale.set(1.3, 0.65, 0.8); lp.position.set(side * 0.048, h + 0.022, 0); gg.add(lp);
    }
    return gg;
  }

  // --- 构造 I：糖梅仙子 · 雕花雪霜石阶弧形乐池 + 镂空金晶裙边 + 圣诞松环煤气路灯 + 雪松谱架 ---
  {
    const g = new THREE.Group();
    stageRoot.add(g);
    const baseG = new THREE.Group();
    g.add(baseG);
    contactShadow(baseG, 8.6, 4.4, 0, 0.004, -0.35, 0.30);

    const s = new THREE.Shape();
    const R_OUT = 4.02, R_IN = 2.12, steps = 32;
    for (let i = 0; i <= steps; i++) {
      const a = -0.18 + (i / steps) * (Math.PI + 0.36);
      const px = Math.cos(a) * R_OUT, py = Math.sin(a) * R_OUT * 0.62 - 0.96;
      if (i === 0) s.moveTo(px, py); else s.lineTo(px, py);
    }
    for (let i = steps; i >= 0; i--) {
      const a = -0.18 + (i / steps) * (Math.PI + 0.36);
      const px = Math.cos(a) * R_IN, py = Math.sin(a) * R_IN * 0.68 - 1.18;
      s.lineTo(px, py);
    }
    s.closePath();
    const pitGeo = new THREE.ExtrudeGeometry(s, { depth: 0.48, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 1 });
    pitGeo.rotateX(-Math.PI / 2);
    const pitMesh = new THREE.Mesh(pitGeo, [art.snowDeckMat, art.snowSideMat]);
    pitMesh.castShadow = true; pitMesh.receiveShadow = true;
    baseG.add(pitMesh);

    // 乐池内弧双道细金檐 + 镂空雪花金饰垂边 + 5 颗带黄铜灯托的藏檐暖灯
    const rimArc = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.028, 8, 40, Math.PI + 0.2), goldMat);
    rimArc.rotation.x = -Math.PI / 2; rimArc.rotation.z = -0.1; rimArc.scale.set(1, 0.68, 1);
    rimArc.position.set(0, 0.495, 1.18);
    baseG.add(rimArc);
    const rimLow = new THREE.Mesh(new THREE.TorusGeometry(2.10, 0.016, 6, 40, Math.PI + 0.2), goldMat);
    rimLow.rotation.x = -Math.PI / 2; rimLow.rotation.z = -0.1; rimLow.scale.set(1, 0.68, 1);
    rimLow.position.set(0, 0.04, 1.18);
    baseG.add(rimLow);
    const scallop = new THREE.Mesh(new THREE.CylinderGeometry(2.08, 2.08, 0.16, 36, 1, true, Math.PI * 0.44, Math.PI * 1.12), art.snowScallopMat);
    scallop.scale.set(1, 1, 0.68); scallop.position.set(0, 0.41, 1.18);
    baseG.add(scallop);

    for (let i = 0; i < 5; i++) {
      const a = 0.26 + (i / 4) * (Math.PI - 0.52);
      const lx = Math.cos(a) * 2.04, lz = 1.18 - Math.sin(a) * 2.04 * 0.68;
      const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.025, 0.06, 8), goldMat);
      sconce.position.set(lx, 0.21, lz); baseG.add(sconce);
      const bulb = new THREE.Mesh(bulbGeo, warmBulbMat);
      bulb.position.set(lx, 0.26, lz); baseG.add(bulb);
      archGlows.push(glowSprite(baseG, 0.88, lx, 0.26, lz + 0.05, '#ffcb72', 0.66));
    }

    // Act I 微缩道具：3 座复古黄铜乐谱架 + 2 盏冰湖岸边矮雪灯
    addMusicStand(baseG, -2.28, 0.48,  0.18,  0.46);
    addMusicStand(baseG, -0.84, 0.48, -0.68,  0.14);
    addMusicStand(baseG,  2.22, 0.48,  0.22, -0.46);
    for (const side of [-1, 1]) {
      const bx = side * 2.34, bz = 1.54;
      const bp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.36, 8), ironDarkMat);
      bp.position.set(bx, 0.18, bz); baseG.add(bp);
      const bl = new THREE.Mesh(bulbGeo, warmBulbMat); bl.position.set(bx, 0.40, bz); baseG.add(bl);
      const br = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.08, 6), ironDarkMat); br.position.set(bx, 0.48, bz); baseG.add(br);
      archGlows.push(glowSprite(baseG, 0.72, bx, 0.40, bz, '#ffd78a', 0.60));
      contactShadow(baseG, 0.65, 0.65, side * 3.72, 0.004, 1.55, 0.36);
    }

    // 左右后角两丛水彩积雪迷你雪松纸雕 + 左右前景两盏圣诞花环煤气路灯（全部带纸铰链随翻页折展！）
    const lampPivots = [];
    for (const side of [-1, 1]) {
      const tpv = new THREE.Group();
      tpv.position.set(side * 4.08, 0, -1.24);
      tpv.rotation.y = -side * 0.26;
      g.add(tpv);
      const tree = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.62), art.snowPineMat);
      tree.position.y = 0.80; tree.castShadow = true; tpv.add(tree);
      lampPivots.push(tpv);

      const lx = side * 3.72, lz = 1.55;
      const pv = new THREE.Group();
      pv.position.set(lx, 0, lz);
      g.add(pv);
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.14, 8), ironDarkMat);
      b1.position.y = 0.07; pv.add(b1);
      const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.13, 0.24, 8), ironDarkMat);
      b2.position.y = 0.26; pv.add(b2);
      const colRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.018, 6, 14), goldMat);
      colRing1.rotation.x = Math.PI / 2; colRing1.position.y = 0.38; pv.add(colRing1);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.052, 1.85, 8), ironDarkMat);
      post.position.y = 1.28; post.castShadow = true; pv.add(post);
      const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.42, 6), ironDarkMat);
      crossBar.rotation.z = Math.PI / 2; crossBar.position.y = 1.96; pv.add(crossBar);
      const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.036, 7, 14), hollyGrnMat);
      wreath.position.set(0, 1.72, 0.06); pv.add(wreath);
      const bow = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), velvetRedMat);
      bow.scale.set(1.5, 0.9, 0.7); bow.position.set(0, 1.83, 0.09); pv.add(bow);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.045, 0.10, 6), goldMat);
      neck.position.y = 2.18; pv.add(neck);
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.10, 0.32, 6), warmBulbMat);
      lantern.position.y = 2.38; pv.add(lantern);
      const cageTop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.035, 6), goldMat);
      cageTop.position.y = 2.55; pv.add(cageTop);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.18, 6), ironDarkMat);
      roof.position.y = 2.66; pv.add(roof);
      const fin = new THREE.Mesh(finialGeo, goldMat);
      fin.scale.setScalar(0.8); fin.position.y = 2.77; pv.add(fin);
      archGlows.push(glowSprite(pv, 1.55, 0, 2.38, 0, '#ffd584', 0.72));
      lampPivots.push(pv);
    }

    stageArches.sugarplum = {
      group: g,
      setFold(baseP, structP, pressScale) {
        g.scale.y = pressScale;
        baseG.scale.y = Math.max(0.025, baseP);
        baseG.position.z = -(1 - baseP) * 0.22;
        const lampPhi = (1 - structP) * (Math.PI * 0.48);
        lampPivots.forEach((pv) => {
          pv.rotation.x = -lampPhi;
          pv.position.y = (1 - structP) * 0.05;
        });
      },
    };
  }

  // --- 构造 II：花之圆舞曲 · 精工棉卡纸折艺玫瑰圆亭 + 折痕落点接触影 + 哑光烫金穹顶 + 温室拱廊包厢 ---
  {
    const g = new THREE.Group();
    stageRoot.add(g);
    const baseG = new THREE.Group();
    g.add(baseG);
    const pCard = art.paperCardMat;
    const pGold = art.paperGoldMat;
    const bandCardMat = new THREE.MeshLambertMaterial({ map: pCard.map, side: THREE.DoubleSide });
    contactShadow(baseG, 5.6, 4.6, 0, 0.004, 0.65, 0.48);

    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.08, 2.24, 0.13, 40),
      [art.rosePlinthSideMat, art.rosePlinthMat, art.rosePlinthMat],
    );
    plinth.scale.set(1.15, 1, 0.88); plinth.position.set(0, 0.065, 0.65); plinth.castShadow = true; plinth.receiveShadow = true; baseG.add(plinth);
    const pRim = new THREE.Mesh(new THREE.TorusGeometry(2.10, 0.028, 8, 44), pGold);
    pRim.rotation.x = Math.PI / 2; pRim.scale.set(1.15, 0.88, 1); pRim.position.set(0, 0.13, 0.65); baseG.add(pRim);

    // 平行四连杆精工棉卡纸玫瑰圆亭（六棱折纸棉卡柱 + 平贴粘脚折痕底座零穿插 + 哑光烫金双檐环！）
    const gzZ = 0.65, gzRx = 2.02, gzRz = 1.56, colH = 2.38;
    const colAngles = [-2.58, -1.72, -0.52, 0.52, 1.72, 2.58];
    const colPivots = [];
    const slotGeo = new THREE.PlaneGeometry(0.36, 0.36);
    colAngles.forEach((a) => {
      const cx = Math.sin(a) * gzRx, cz = gzZ + Math.cos(a) * gzRz;
      // 1. 清晰交代纸件落点：平贴粘牢在粉圆台上的模切卡纸粘脚底座 + 折痕压槽 + 接触暗影（柱身倾斜时底座稳贴零穿插！）
      contactShadow(baseG, 0.44, 0.44, cx, 0.131, cz, 0.54);
      const slot = new THREE.Mesh(slotGeo, art.paperSlotMat);
      slot.rotation.x = -Math.PI / 2;
      slot.position.set(cx, 0.133, cz);
      slot.renderOrder = 2;
      baseG.add(slot);
      const footPad = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.026, 0.20), pCard);
      footPad.position.set(cx, 0.143, cz);
      footPad.castShadow = true; footPad.receiveShadow = true;
      baseG.add(footPad);

      // 2. 六棱折纸棉卡立柱（从粘脚折痕处平滑折立，6 面折棱在侧光下显出真实纸板厚度与折痕明暗！）
      const pv = new THREE.Group();
      pv.position.set(cx, 0.155, cz);
      pv.userData.baseZ = cz;
      g.add(pv);
      const bRing = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.076, 0.048, 6), pGold);
      bRing.position.y = 0.024; bRing.castShadow = true; pv.add(bRing);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.056, colH - 0.10, 6), pCard);
      col.position.y = 0.045 + (colH - 0.10) / 2; col.castShadow = true; col.receiveShadow = true; pv.add(col);
      // 柱顶折纸卡箍与哑光金柱头（交代上端联动折点）
      const collarCard = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.055, 0.145), pCard);
      collarCard.position.y = colH - 0.095; collarCard.castShadow = true; pv.add(collarCard);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.054, 0.09, 6), pGold);
      cap.position.y = colH - 0.035; pv.add(cap);
      colPivots.push(pv);
    });

    const roofGroup = new THREE.Group();
    roofGroup.position.set(0, 0.12 + colH, gzZ);
    g.add(roofGroup);
    // 真实双层棉纸裁切圆檐带（有纸板立体厚度感 + 上下哑光烫金细滚边，告别圆香肠管！）
    const ringBand = new THREE.Mesh(
      new THREE.CylinderGeometry(gzRx * 1.016, gzRx * 1.016, 0.11, 44, 1, true),
      bandCardMat,
    );
    ringBand.scale.set(1, 1, gzRz / gzRx); ringBand.position.y = 0.015; ringBand.castShadow = true; roofGroup.add(ringBand);
    const ringInner = new THREE.Mesh(
      new THREE.CylinderGeometry(gzRx * 0.985, gzRx * 0.985, 0.11, 44, 1, true),
      bandCardMat,
    );
    ringInner.scale.set(1, 1, gzRz / gzRx); ringInner.position.y = 0.015; roofGroup.add(ringInner);
    const topGold = new THREE.Mesh(new THREE.TorusGeometry(gzRx * 1.005, 0.022, 6, 44), pGold);
    topGold.rotation.x = Math.PI / 2; topGold.scale.set(1, gzRz / gzRx, 1); topGold.position.y = 0.072; roofGroup.add(topGold);
    const botGold = new THREE.Mesh(new THREE.TorusGeometry(gzRx * 1.005, 0.018, 6, 44), pGold);
    botGold.rotation.x = Math.PI / 2; botGold.scale.set(1, gzRz / gzRx, 1); botGold.position.y = -0.042; roofGroup.add(botGold);
    // 高清 1024x256 无拉伸双层棉纸边玫瑰蕾丝花幔
    const valance = new THREE.Mesh(
      new THREE.CylinderGeometry(gzRx * 1.01, gzRx * 1.028, 0.44, 42, 1, true),
      art.roseValanceMat,
    );
    valance.scale.set(1, 1, gzRz / gzRx);
    valance.position.y = -0.25;
    valance.castShadow = true;
    roofGroup.add(valance);

    const domeGroup = new THREE.Group();
    roofGroup.add(domeGroup);
    const midDomeRing = new THREE.Mesh(new THREE.TorusGeometry(gzRx * 0.56, 0.020, 6, 32), pGold);
    midDomeRing.rotation.x = Math.PI / 2; midDomeRing.scale.set(1, gzRz / gzRx, 1); midDomeRing.position.y = 0.56;
    domeGroup.add(midDomeRing);

    const crystalMat = new THREE.MeshPhongMaterial({ color: '#f7ece0', emissive: '#c89b6c', emissiveIntensity: 0.18, shininess: 28 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.52;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(Math.sin(a) * gzRx, 0.04, Math.cos(a) * gzRz),
        new THREE.Vector3(Math.sin(a) * gzRx * 0.58, 0.74, Math.cos(a) * gzRz * 0.58),
        new THREE.Vector3(0, 0.94, 0),
      );
      const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.025, 6, false), pGold);
      rib.castShadow = true; domeGroup.add(rib);
      // 柔和微暖粉纸灯笼（压低眩光晕团，绝不抢纸雕轮廓！）
      const lx = Math.sin(a) * gzRx * 0.86, lz = Math.cos(a) * gzRz * 0.86;
      const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.055, 6), pGold);
      lCap.position.set(lx, -0.15, lz); domeGroup.add(lCap);
      const lb = new THREE.Mesh(bulbGeo, pinkBulbMat);
      lb.scale.set(1.08, 1.28, 1.08); lb.position.set(lx, -0.22, lz); domeGroup.add(lb);
      const lg = glowSprite(domeGroup, 0.54, lx, -0.22, lz, '#f5c4cf', 0.24);
      lg.userData.softMul = 0.42;
      archGlows.push(lg);
      const cx = Math.sin(a + 0.52) * gzRx * 0.54, cz = Math.cos(a + 0.52) * gzRz * 0.54;
      const drop = new THREE.Mesh(crystalGeo, crystalMat);
      drop.scale.set(0.75, 1.45, 0.75); drop.position.set(cx, 0.44, cz); domeGroup.add(drop);
    }
    const centerDrop = new THREE.Mesh(crystalGeo, crystalMat);
    centerDrop.scale.set(1.35, 2.0, 1.35); centerDrop.position.y = 0.68; domeGroup.add(centerDrop);
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.08, 10), pGold);
    crownBase.position.y = 0.95; domeGroup.add(crownBase);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), pGold);
    finial.position.y = 1.07; domeGroup.add(finial);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.15, 6), pGold);
    spire.position.y = 1.21; domeGroup.add(spire);

    // 左右双层皇家温室花廊包厢（统一换用哑光烫金边 + 棉卡纸柱 + 细密接触阴影！）
    const railPivots = [];
    for (const s of [-1, 1]) {
      contactShadow(baseG, 2.85, 2.45, s * 3.05, 0.004, -0.58, 0.38);
      contactShadow(baseG, 2.05, 1.80, s * 3.28, 0.004,  1.48, 0.34);

      const balG = new THREE.Group();
      balG.position.set(s * 3.05, 0, -0.58);
      balG.rotation.y = -s * 0.18;
      baseG.add(balG);
      addCraftPlatform(balG, 2.26, 0.14, 1.86, art.roseDeckMat, art.roseSideMat, 0, 0.82, 0, 0, pGold);
      addRoseUrn(balG, s * 0.86, 0.96, -0.66, 0.92);

      for (const dx of [-0.96, 0.96]) for (const dz of [-0.76, 0.76]) {
        contactShadow(balG, 0.38, 0.38, dx, 0.006, dz, 0.36);
        const pb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.18), pCard);
        pb.position.set(dx, 0.045, dz); balG.add(pb);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.064, 0.72, 6), pCard);
        col.position.set(dx, 0.44, dz); col.castShadow = true; col.receiveShadow = true; balG.add(col);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.056, 0.07, 6), pGold);
        cap.position.set(dx, 0.80, dz); balG.add(cap);
      }
      const frontArc = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 0.82), art.roseArcadeMat);
      frontArc.position.set(0, 0.41, 0.80); balG.add(frontArc);
      const innerArc = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 0.82), art.roseArcadeMat);
      innerArc.rotation.y = -s * Math.PI / 2;
      innerArc.position.set(-s * 1.00, 0.41, 0); balG.add(innerArc);

      const rpv = new THREE.Group();
      rpv.position.set(s * 2.95, 0.96, 0.30);
      rpv.rotation.y = -s * 0.18;
      g.add(rpv);
      const railPanel = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 0.32), art.roseRailMat);
      railPanel.position.set(0, 0.16, 0); rpv.add(railPanel);
      addBox(rpv, 2.26, 0.036, 0.055, pGold, 0, 0.33, 0, 0, false);
      for (const rx of [-1.08, 1.08]) {
        const fin = new THREE.Mesh(finialGeo, pGold);
        fin.scale.setScalar(0.85); fin.position.set(rx, 0.38, 0); rpv.add(fin);
      }
      railPivots.push(rpv);

      const lowTer = addCraftPlatform(baseG, 1.56, 0.22, 1.32, art.roseDeckMat, art.roseSideMat, s * 3.28, 0, 1.48, -s * 0.26, pGold);
      addRoseUrn(lowTer, -0.52, 0.22, 0.42, 0.94);
    }

    stageArches.flowers = {
      group: g,
      setFold(baseP, structP, pressScale) {
        g.scale.y = pressScale;
        const bY = Math.max(0.025, baseP);
        baseG.scale.y = bY;
        baseG.position.z = -(1 - baseP) * 0.20;
        const phi = (1 - structP) * (Math.PI * 0.492);
        const plinthY = 0.155 * bY;
        const baseShiftZ = -(1 - baseP) * 0.20;
        colPivots.forEach((pv) => {
          pv.position.y = plinthY + (1 - structP) * 0.012;
          pv.position.z = pv.userData.baseZ + baseShiftZ;
          pv.rotation.x = -phi;
        });
        roofGroup.position.set(0, plinthY + (1 - structP) * 0.012 + colH * Math.cos(phi), gzZ + baseShiftZ - colH * Math.sin(phi));
        domeGroup.scale.y = 0.05 + 0.95 * Math.cos(phi);
        railPivots.forEach((rpv) => {
          rpv.position.y = 0.96 * bY + (1 - structP) * 0.015;
          rpv.position.z = 0.30 + baseShiftZ;
          rpv.rotation.x = -(1 - structP) * (Math.PI * 0.48);
        });
      },
    };
  }

  // --- 构造 III：进行曲 · 皇家巴洛克风琴红幕大剧院 + 圣诞礼盒堆 + 乐池带灯谱架 ---
  {
    const g = new THREE.Group();
    stageRoot.add(g);
    const baseG = new THREE.Group();
    g.add(baseG);
    contactShadow(baseG, 8.2, 3.8, 0, 0.004, -0.78, 0.34);

    addCraftPlatform(baseG, 7.66, 0.86, 3.26, art.operaStageTopMat, art.operaApronMat, 0, 0, -0.82);
    // 主舞台圣诞树两侧的精致丝带圣诞礼盒堆（毫不遮挡 3 位舞者，拉满圣诞剧场故事感！）
    addGiftBox(baseG, 0.44, 0.34, 0.42, art.giftRedMat,   -2.18, 0.86, -1.28,  0.22);
    addGiftBox(baseG, 0.32, 0.28, 0.32, art.giftGreenMat, -1.78, 0.86, -1.16, -0.18);
    addGiftBox(baseG, 0.28, 0.24, 0.28, art.giftIvoryMat, -2.14, 1.20, -1.28,  0.52);
    addGiftBox(baseG, 0.46, 0.32, 0.40, art.giftGreenMat,  2.18, 0.86, -1.26, -0.25);
    addGiftBox(baseG, 0.34, 0.26, 0.34, art.giftRedMat,    1.76, 0.86, -1.14,  0.20);
    addGiftBox(baseG, 0.26, 0.22, 0.26, art.giftIvoryMat,  2.16, 1.18, -1.26, -0.45);

    const hoodGeo = new THREE.CylinderGeometry(0.082, 0.095, 0.14, 10, 1, true, 0, Math.PI);
    for (let i = 0; i < 7; i++) {
      const fx = -2.85 + i * 0.95;
      const hood = new THREE.Mesh(hoodGeo, goldMat);
      hood.rotation.z = Math.PI / 2; hood.rotation.y = Math.PI / 2;
      hood.position.set(fx, 0.88, 0.86); baseG.add(hood);
      const fl = new THREE.Mesh(bulbGeo, warmBulbMat);
      fl.position.set(fx, 0.89, 0.82); baseG.add(fl);
      archGlows.push(glowSprite(baseG, 0.74, fx, 0.91, 0.85, '#ffd47e', 0.62));
    }

    const H1 = 2.12, H2 = 2.13, archZ = 0.62;
    const archRoot = new THREE.Group();
    archRoot.position.set(0, 0.86, archZ);
    g.add(archRoot);

    const lowerPivot = new THREE.Group();
    archRoot.add(lowerPivot);
    const upperPivot = new THREE.Group();
    upperPivot.position.set(0, H1, 0);
    lowerPivot.add(upperPivot);

    const pillarMats = [art.operaPillarMat, art.operaPillarMat, velvetRedMat, velvetRedMat, art.operaPillarMat, art.operaPillarMat];
    for (const s of [-1, 1]) {
      addBox(lowerPivot, 0.60, 0.24, 0.44, goldMat, s * 3.72, 0.12, 0, 0, false);
      addBox(lowerPivot, 0.50, H1, 0.36, pillarMats, s * 3.72, H1 / 2, 0);
      addBox(lowerPivot, 0.08, H1, 0.40, goldMat, s * 3.46, H1 / 2, 0, 0, false);
      for (let k = 0; k < 3; k++) {
        const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.18, H1, 10), curtainMat);
        fold.position.set(s * (3.32 - k * 0.22), H1 / 2, -0.04 + (k % 2) * 0.06);
        fold.castShadow = true; lowerPivot.add(fold);
      }
      addBox(lowerPivot, 0.86, 0.08, 0.42, goldMat, s * 3.16, H1 - 0.01, 0.02, 0, false);
      const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 8), goldMat);
      tassel.position.set(s * 2.74, H1 - 0.16, 0.12); lowerPivot.add(tassel);

      addBox(upperPivot, 0.50, H2, 0.36, pillarMats, s * 3.72, H2 / 2, 0);
      addBox(upperPivot, 0.08, H2, 0.40, goldMat, s * 3.46, H2 / 2, 0, 0, false);
      for (let k = 0; k < 3; k++) {
        const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, H2, 10), curtainMat);
        fold.position.set(s * (3.32 - k * 0.22), H2 / 2, -0.04 + (k % 2) * 0.06);
        fold.castShadow = true; upperPivot.add(fold);
      }
      const urnBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.12, 10), goldMat);
      urnBase.position.set(s * 3.72, H2 + 0.40, 0); upperPivot.add(urnBase);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), goldMat);
      orb.position.set(s * 3.72, H2 + 0.56, 0); upperPivot.add(orb);
    }
    const headerMats = [velvetRedMat, velvetRedMat, velvetRedMat, velvetRedMat, art.operaHeaderMat, velvetRedMat];
    addBox(upperPivot, 8.12, 0.62, 0.42, headerMats, 0, H2 + 0.10, 0);
    addBox(upperPivot, 8.24, 0.075, 0.48, goldMat, 0, H2 - 0.21, 0, 0, false);
    addBox(upperPivot, 8.30, 0.09, 0.52, goldMat, 0, H2 + 0.42, 0, 0, false);
    const swag = new THREE.Mesh(new THREE.PlaneGeometry(6.65, 0.68), art.operaValanceMat);
    swag.position.set(0, H2 - 0.52, 0.12);
    upperPivot.add(swag);
    for (let i = 0; i < 9; i++) {
      const bx = -3.2 + i * 0.8;
      const b = new THREE.Mesh(bulbGeo, warmBulbMat);
      b.position.set(bx, H2 - 0.22, 0.24); upperPivot.add(b);
      archGlows.push(glowSprite(upperPivot, 0.65, bx, H2 - 0.22, 0.26, '#ffda88', 0.58));
    }

    // 前排精雕胡桃木拼花下沉乐池 + 3 座带暖黄谱台灯的迷你乐谱架 + 双层金铜栏杆！
    const pitFloor = new THREE.Mesh(new THREE.CircleGeometry(3.96, 44, -Math.PI * 0.91, Math.PI * 0.82), art.operaPitWoodMat);
    pitFloor.rotation.x = -Math.PI / 2; pitFloor.scale.set(1.06, 0.48, 1); pitFloor.position.set(0, 0.008, 0.92);
    pitFloor.receiveShadow = true;
    baseG.add(pitFloor);
    addMusicStand(baseG, -2.58, 0.01, 1.54,  0.22, true);
    addMusicStand(baseG,  0.84, 0.01, 1.96, -0.06, true);
    addMusicStand(baseG,  2.24, 0.01, 1.66, -0.24, true);

    const pitWall = new THREE.Mesh(new THREE.TorusGeometry(3.98, 0.048, 8, 44, Math.PI * 0.82), goldMat);
    pitWall.rotation.x = Math.PI / 2; pitWall.rotation.z = Math.PI * 0.09;
    pitWall.scale.set(1.06, 0.48, 1); pitWall.position.set(0, 0.44, 0.92);
    g.add(pitWall);
    const pitMidRail = new THREE.Mesh(new THREE.TorusGeometry(3.98, 0.022, 6, 44, Math.PI * 0.82), goldMat);
    pitMidRail.rotation.x = Math.PI / 2; pitMidRail.rotation.z = Math.PI * 0.09;
    pitMidRail.scale.set(1.06, 0.48, 1); pitMidRail.position.set(0, 0.22, 0.92);
    g.add(pitMidRail);

    const pitPosts = [];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * 0.09 + (i / 8) * Math.PI * 0.82;
      const px = Math.cos(a) * 3.98 * 1.06, pz = 0.92 + Math.sin(a) * 3.98 * 0.48;
      const ppv = new THREE.Group();
      ppv.position.set(px, 0, pz);
      g.add(ppv);
      const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.064, 0.07, 8), goldMat);
      pBase.position.y = 0.035; ppv.add(pBase);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.40, 8), woodPitMat);
      post.position.y = 0.24; ppv.add(post);
      const fin = new THREE.Mesh(finialGeo, goldMat);
      fin.scale.setScalar(0.9); fin.position.y = 0.47; ppv.add(fin);
      pitPosts.push(ppv);
    }

    stageArches.march = {
      group: g,
      setFold(baseP, structP, pressScale) {
        g.scale.y = pressScale;
        const bY = Math.max(0.025, baseP);
        baseG.scale.y = bY;
        baseG.position.z = -(1 - baseP) * 0.16;
        const phi = (1 - structP) * (Math.PI * 0.472);
        archRoot.position.y = 0.86 * bY + (1 - structP) * 0.06;
        archRoot.position.z = archZ - (1 - baseP) * 0.16;
        lowerPivot.rotation.x = -phi;
        upperPivot.rotation.x = 2 * phi;

        const pitPhi = (1 - structP) * (Math.PI * 0.465);
        pitPosts.forEach((ppv) => { ppv.rotation.x = -pitPhi; });
        pitWall.position.set(0, 0.44 * Math.cos(pitPhi) + (1 - structP) * 0.02, 0.92 - 0.44 * Math.sin(pitPhi));
        pitMidRail.position.set(0, 0.22 * Math.cos(pitPhi) + (1 - structP) * 0.015, 0.92 - 0.22 * Math.sin(pitPhi));
      },
    };
  }

  // --- 构造 IV：俄罗斯舞曲 · 圣瓦西里火焰拱券金字塔 + 红金御阶长毯 + 手绘套娃 + 双翼洋葱头彩旗 ---
  {
    const g = new THREE.Group();
    stageRoot.add(g);
    const baseG = new THREE.Group();
    g.add(baseG);
    contactShadow(baseG, 6.8, 4.4, 0, 0.004, 1.48, 0.32);
    contactShadow(baseG, 4.2, 2.2, 0, 0.004, -1.04, 0.34);

    const oct = new THREE.Mesh(
      new THREE.CylinderGeometry(2.34, 2.48, 0.17, 8),
      [art.russianRedWallMat, art.russianOctMat, royalRedMat],
    );
    oct.scale.set(1.32, 1, 0.78); oct.rotation.y = Math.PI / 8; oct.position.set(0, 0.085, 1.48);
    oct.castShadow = true; oct.receiveShadow = true; baseG.add(oct);
    const octRim = new THREE.Mesh(new THREE.CylinderGeometry(2.38, 2.40, 0.032, 8), goldMat);
    octRim.scale.set(1.32, 1, 0.78); octRim.rotation.y = Math.PI / 8; octRim.position.set(0, 0.148, 1.48); baseG.add(octRim);

    const summit = addCraftPlatform(baseG, 3.36, 1.12, 1.28, art.russianDeckMat, art.russianRedWallMat, 0, 0, -1.04);
    // 顶层王座后角两尊俄式描金小花顶宝瓶
    for (const s of [-1, 1]) {
      const f = new THREE.Mesh(urnFootGeo, goldMat); f.position.set(s * 1.48, 1.16, -0.46); summit.add(f);
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), art.russianTealWallMat); o.position.set(s * 1.48, 1.28, -0.46); summit.add(o);
      const tp = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 8), goldMat); tp.position.set(s * 1.48, 1.44, -0.46); summit.add(tp);
    }
    for (let st = 0; st < 3; st++) {
      addCraftPlatform(
        baseG, 1.56 + st * 0.26, 0.28 * (3 - st), 0.34,
        art.russianDeckMat, st % 2 ? art.russianTealWallMat : art.russianRedWallMat,
        0, 0, -0.24 + st * 0.30,
      );
    }
    // 从顶层王座直垂广场的「红金流苏御阶长毯」（严丝合缝贴合三级台阶斜坡，零穿模！）
    const runner = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.34), art.stairRunnerMat);
    runner.rotation.x = -Math.PI * 0.295;
    runner.position.set(0, 0.725, 0.145);
    baseG.add(runner);
    const runnerTop = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.64), art.stairRunnerMat);
    runnerTop.rotation.x = -Math.PI / 2;
    runnerTop.position.set(0, 1.132, -0.66);
    baseG.add(runnerTop);

    for (const s of [-1, 1]) {
      contactShadow(baseG, 2.4, 1.8, s * 2.68, 0.004, -0.42, 0.30);
      contactShadow(baseG, 2.0, 1.7, s * 3.22, 0.004,  1.12, 0.28);
      addCraftPlatform(baseG, 1.96, 0.64, 1.38, art.russianDeckMat, art.russianTealWallMat, s * 2.68, 0, -0.42, -s * 0.20);
      addCraftPlatform(baseG, 1.66, 0.24, 1.35, art.russianDeckMat, art.russianRedWallMat, s * 3.22, 0, 1.12, -s * 0.32);
    }

    // 阶梯前两侧两只手绘水彩俄式套娃迷你纸偶（略微外展避开小企鹅翅膀，完整出镜！）
    const dollPivots = [];
    for (const s of [-1, 1]) {
      const dpv = new THREE.Group();
      dpv.position.set(s * 1.78, 0.17, 0.72);
      dpv.rotation.y = -s * 0.26;
      g.add(dpv);
      const doll = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.62), art.matryoshkaMat);
      doll.position.y = 0.30; doll.castShadow = true; dpv.add(doll);
      dollPivots.push(dpv);
    }

    const wingPivots = [];
    for (const s of [-1, 1]) {
      const wpv = new THREE.Group();
      wpv.position.set(s * 3.70, 0, 0);
      g.add(wpv);
      const pBack = [s * 0.05, -0.85, 2.45];
      const pFront = [-s * 0.05, 1.98, 2.05];
      [pBack, pFront].forEach(([px, pz, ph]) => {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.24), art.russianRedWallMat);
        ped.position.set(px, 0.08, pz); wpv.add(ped);
        const pedRim = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.035, 0.27), goldMat);
        pedRim.position.set(px, 0.16, pz); wpv.add(pedRim);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.062, ph - 0.16, 10), art.russianPoleMat);
        pole.position.set(px, 0.16 + (ph - 0.16) / 2, pz); pole.castShadow = true; wpv.add(pole);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.08, 8), goldMat);
        collar.position.set(px, ph, pz); wpv.add(collar);
        const topOrb = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), orangeBulbMat);
        topOrb.position.set(px, ph + 0.12, pz); wpv.add(topOrb);
        const onion = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), goldMat);
        onion.scale.set(1, 0.85, 1); onion.position.set(px, ph + 0.25, pz); wpv.add(onion);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.19, 8), goldMat);
        tip.position.set(px, ph + 0.37, pz); wpv.add(tip);
        archGlows.push(glowSprite(wpv, 1.25, px, ph + 0.12, pz, '#ffae52', 0.68));
      });
      const mid = [(pBack[0] + pFront[0]) / 2, Math.min(pBack[2], pFront[2]) - 0.42, (pBack[1] + pFront[1]) / 2];
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(pBack[0], pBack[2], pBack[1]),
        new THREE.Vector3(mid[0], mid[1], mid[2]),
        new THREE.Vector3(pFront[0], pFront[2], pFront[1]),
      );
      wpv.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.016, 5, false), goldMat));
      const banner = new THREE.Mesh(makeCurvedBannerGeo(curve, 0.34, 14), art.russianPennantMat);
      wpv.add(banner);
      for (let k = 1; k <= 4; k++) {
        const pt = curve.getPoint(k / 5);
        const lb = new THREE.Mesh(bulbGeo, k % 2 ? orangeBulbMat : warmBulbMat);
        lb.scale.setScalar(1.15); lb.position.copy(pt); wpv.add(lb);
        archGlows.push(glowSprite(wpv, 0.68, pt.x, pt.y, pt.z, '#ffb862', 0.56));
      }
      wingPivots.push({ pv: wpv, side: s });
    }

    stageArches.trepak = {
      group: g,
      setFold(baseP, structP, pressScale) {
        g.scale.y = pressScale;
        const bY = Math.max(0.025, baseP);
        baseG.scale.y = bY;
        baseG.position.z = -(1 - baseP) * 0.22;
        const wingPhi = (1 - structP) * (Math.PI * 0.475);
        wingPivots.forEach(({ pv, side }) => {
          pv.rotation.z = side * wingPhi;
          pv.position.y = (1 - structP) * 0.06;
        });
        dollPivots.forEach((dpv) => {
          dpv.position.y = 0.17 * bY + (1 - structP) * 0.02;
          dpv.rotation.x = -(1 - structP) * (Math.PI * 0.48);
        });
      },
    };
  }

  // 柔和舞台丁达尔微缩光束锥（纯数学法线柔边 + 上下渐隐，绝无生硬几何硬边，2 个 Draw Call！）
  const beamMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(initTrack.warmGlow) },
      uOpacity: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv; varying vec3 vNormalV; varying vec3 vViewDir;
      void main(){
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalV = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uOpacity;
      varying vec2 vUv; varying vec3 vNormalV; varying vec3 vViewDir;
      void main(){
        float fresnel = pow(abs(dot(normalize(vNormalV), normalize(vViewDir))), 2.1);
        float vertical = smoothstep(0.0, 0.42, vUv.y) * smoothstep(1.0, 0.22, vUv.y);
        float a = fresnel * vertical * uOpacity;
        gl_FragColor = vec4(uColor, a);
      }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const beamGeo = new THREE.CylinderGeometry(0.32, 2.05, 5.2, 24, 1, true);
  const beamL = new THREE.Mesh(beamGeo, beamMat);
  beamL.position.set(-1.35, 2.55, 0.55); beamL.rotation.z = -0.34; beamL.rotation.x = 0.12;
  const beamR = new THREE.Mesh(beamGeo, beamMat);
  beamR.position.set( 1.35, 2.55, 0.55); beamR.rotation.z =  0.34; beamR.rotation.x = 0.12;
  stageRoot.add(beamL, beamR);

  Object.entries(stageArches).forEach(([id, arch]) => {
    arch.group.visible = id === initTrack.id;
    arch.setFold(0, 0, 1);
  });

  TRACKS.forEach((tr) => {
    const pv = new THREE.Group();
    pv.position.set(0, 0, -2.02);
    stageRoot.add(pv);
    const meta = manifest[tr.bgId];
    const h = tr.id === 'march' ? 4.45 : tr.id === 'flowers' ? 4.15 : 4.25;
    const st = buildPaperStandee({
      id: tr.bgId, meta, texture: textures[tr.bgId], height: h, thickness: 0.055,
      backInfo: { no: `Act ${tr.num}`, zh: tr.zh, note: `${tr.styleName}\n1892 · 柴可夫斯基` },
      addTab: true,
    });
    pv.add(st.group);
    const bgLight = glowSprite(pv, 4.8, 0, h * 0.42, -0.18, tr.warmGlow, 0.54);
    bdGlows.push(bgLight);
    pv.rotation.x = Math.PI * 0.48; // 初始向前平折收纳在书页内！
    pv.visible = false;
    backdrops[tr.id] = { pv };
  });

  const stageWarmLight = new THREE.PointLight(initTrack.warmGlow, 14, 11, 1.35);
  stageWarmLight.position.set(0, 2.5, -0.9);
  stageRoot.add(stageWarmLight);

  // ③ 5 位绘本纸偶乐手
  const bandMeta = [
    { id: 'westie',  h: 1.92, delay: 0.08 },
    { id: 'fox',     h: 1.88, delay: 0.14 },
    { id: 'bunny',   h: 1.80, delay: 0.20 },
    { id: 'bear',    h: 2.02, delay: 0.26 },
    { id: 'raccoon', h: 1.84, delay: 0.32 },
  ];
  const band = {};
  bandMeta.forEach((slot) => {
    const info = MUSICIANS.find((m) => m.id === slot.id);
    const holder = new THREE.Group();
    stageRoot.add(holder);

    const hinge = new THREE.Group();
    holder.add(hinge);
    const st = buildPaperStandee({
      id: slot.id, meta: manifest[slot.id], texture: textures[slot.id], height: slot.h,
      thickness: 0.044, backInfo: info, pickId: slot.id, addTab: true,
    });
    hinge.add(st.group);
    const sh = contactShadow(holder, st.width * 0.85, 0.72, 0, 0.006, 0.05, 0.36);

    let candleGlow = null;
    if (slot.id === 'westie') {
      candleGlow = glowSprite(st.group, 0.95, 0.36, slot.h * 0.56, 0.06, '#ffe092', 0.55);
    }
    const zz = new THREE.Sprite(new THREE.SpriteMaterial({ map: getZzTex(), transparent: true, opacity: 0, depthWrite: false }));
    zz.scale.set(0.86, 0.86, 1);
    zz.position.set(0.26, slot.h + 0.24, 0.10);
    holder.add(zz);
    const zz2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: getZzTex(), transparent: true, opacity: 0, depthWrite: false }));
    zz2.scale.set(0.62, 0.62, 1);
    zz2.position.set(-0.22, slot.h + 0.34, 0.11);
    holder.add(zz2);
    const ring = new THREE.Mesh(
      bandRingGeo,
      new THREE.MeshBasicMaterial({ color: '#ffe490', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.025, 0.04);
    holder.add(ring);

    band[slot.id] = {
      id: slot.id, holder, hinge, standee: st.group, shadow: sh, frontMat: st.frontMat,
      zz, zz2, ring, candleGlow,
      height: slot.h, delay: slot.delay, baseRy: 0, targetY: 0,
      energy: 0, wobble: 0, wobbleVel: 0, lean: 0, ringT: 0,
      pulse(vel = 0.8) { this.energy = Math.min(1.2, this.energy + vel * 0.9); },
      poke(str = 1.0) { this.wobbleVel += 6.2 * str; },
      chime(wake = true) {
        this.ringT = 1.0;
        ring.material.color.set(wake ? '#ffe490' : '#96c2ff');
      },
    };
  });

  // ④ 中央舞池 3 位芭蕾纸偶舞者
  const danceGroup = new THREE.Group();
  stageRoot.add(danceGroup);
  const dancerMeta = [
    { id: 'swan',       h: 1.56, delay: 0.38 },
    { id: 'nutcracker', h: 1.50, delay: 0.44 },
    { id: 'penguin',    h: 1.14, delay: 0.49 },
  ];
  const dancers = {};
  dancerMeta.forEach((def) => {
    const holder = new THREE.Group();
    danceGroup.add(holder);
    const hinge = new THREE.Group();
    holder.add(hinge);
    const st = buildPaperStandee({
      id: def.id, meta: manifest[def.id], texture: textures[def.id], height: def.h,
      thickness: 0.040, backInfo: EXTRAS[def.id], pickId: def.id, addTab: true,
    });
    hinge.add(st.group);
    const sh = contactShadow(holder, st.width * 0.85, 0.65, 0, 0.004, 0, 0.34);
    dancers[def.id] = {
      id: def.id, holder, hinge, standee: st.group, shadow: sh,
      delay: def.delay, trick: 0, wobble: 0, wobbleVel: 0,
      triggerTrick() { this.trick = 1.0; this.wobbleVel += 5.5; },
      poke() { this.wobbleVel += 5.0; },
    };
  });

  // ⑤ 猫头鹰指挥家
  const owlHolder = new THREE.Group();
  stageRoot.add(owlHolder);
  const owlHinge = new THREE.Group();
  owlHolder.add(owlHinge);
  const owlSt = buildPaperStandee({
    id: 'owl', meta: manifest.owl, texture: textures.owl, height: 1.34,
    thickness: 0.042, backInfo: EXTRAS.owl, pickId: 'owl', addTab: true,
  });
  owlHinge.add(owlSt.group);
  const owlShadow = contactShadow(owlHolder, 0.9, 0.6, 0, 0.005, 0, 0.35);
  const owl = {
    id: 'owl', holder: owlHolder, hinge: owlHinge, standee: owlSt.group, shadow: owlShadow,
    delay: 0.54, targetY: 0, wobble: 0, wobbleVel: 0,
    poke() { this.wobbleVel += 6.5; },
  };

  // -------------------------------------------------------------------------
  // 立体书 3 个实体机关：微卷折角 + 真弧形翻页纸 / 红金拉舌 / 嵌壳黄铜发条
  // -------------------------------------------------------------------------
  const curlGroup = new THREE.Group();
  curlGroup.position.set(PW - 0.14, 0.025, PD / 2 - 0.14);
  stageRoot.add(curlGroup);
  const curlShape = new THREE.Shape();
  curlShape.moveTo(0, 0); curlShape.lineTo(-0.88, 0); curlShape.quadraticCurveTo(-0.18, -0.18, 0, -0.88); curlShape.closePath();
  const curlGeo = new THREE.ShapeGeometry(curlShape, 8);
  curlGeo.rotateX(-Math.PI / 2);
  const curlPos = curlGeo.attributes.position;
  for (let i = 0; i < curlPos.count; i++) {
    const x = curlPos.getX(i), z = curlPos.getZ(i);
    const lift = Math.max(0, 0.38 - Math.hypot(x, z) * 0.45);
    curlPos.setY(i, lift * lift * 1.45);
  }
  curlGeo.computeVertexNormals();
  const curlMat = new THREE.MeshLambertMaterial({ color: '#f7eedb', side: THREE.DoubleSide });
  const curlMesh = new THREE.Mesh(curlGeo, curlMat);
  curlMesh.castShadow = true;
  curlMesh.userData.pickId = 'page_curl';
  curlGroup.add(curlMesh);
  const curlArrow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 0.45),
    new THREE.MeshBasicMaterial({
      map: ctex(96, 96, (g) => {
        g.fillStyle = '#b47f30'; g.font = '700 26px "Songti SC", serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('翻页', 48, 40); g.font = '22px serif'; g.fillText('↷', 48, 68);
      }),
      transparent: true, depthWrite: false,
    }),
  );
  curlArrow.rotation.x = -Math.PI / 2;
  curlArrow.position.set(-0.34, 0.05, -0.34);
  curlArrow.userData.pickId = 'page_curl';
  curlGroup.add(curlArrow);

  // 真双面印刷弯曲弧形翻页纸张（正面 = 旧幕右页底绘，背面 = 新幕左页底绘，18 段横向柔弯！）
  const turnPagePivot = new THREE.Group();
  turnPagePivot.position.set(0, 0.09, 0);
  stageRoot.add(turnPagePivot);
  const tpW = PW - 0.06, tpD = PD - 0.10;
  const tpGeo = new THREE.PlaneGeometry(tpW, tpD, 18, 1);
  tpGeo.rotateX(-Math.PI / 2);
  tpGeo.translate(tpW / 2, 0, 0);
  const tpBaseX = Float32Array.from(Array.from({ length: tpGeo.attributes.position.count }, (_, i) => tpGeo.attributes.position.getX(i)));
  const tpFrontMat = new THREE.MeshLambertMaterial({ map: pageTexMap[initTrack.id].right, side: THREE.FrontSide });
  const tpBackMat = new THREE.MeshLambertMaterial({ map: pageTexMap[initTrack.id].left, side: THREE.BackSide });
  const turnPageGroup = new THREE.Group();
  const tpFront = new THREE.Mesh(tpGeo, tpFrontMat);
  tpFront.castShadow = true;
  const tpBack = new THREE.Mesh(tpGeo, tpBackMat);
  turnPageGroup.add(tpFront, tpBack);
  turnPageGroup.visible = false;
  turnPagePivot.add(turnPageGroup);

  // 机关 B：右侧红金丝带纸拉舌
  const pullTabGroup = new THREE.Group();
  pullTabGroup.position.set(PW + 0.04, 0.06, 0.35);
  stageRoot.add(pullTabGroup);
  const makePullTex = (label, alignX = 0.54, sz = 22) => ctex(220, 84, (g, w, h) => {
    g.fillStyle = '#9a262a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8c36c'; g.lineWidth = 4; g.strokeRect(5, 6, w - 10, h - 12);
    g.fillStyle = '#fae5b4'; g.font = `700 ${sz}px "Songti SC", serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(label, w * alignX, h * 0.52);
  });
  const pullTexOn = makePullTex('推 · 关灯 ◂', 0.54, 22);
  const pullTexOff = makePullTex('拉·点灯▸', 0.62, 21);
  const pullTopMat = new THREE.MeshLambertMaterial({ map: pullTexOn });
  const pullTab = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.045, 0.56),
    [goldMat, goldMat, pullTopMat, new THREE.MeshLambertMaterial({ color: '#7a1c20' }), goldMat, goldMat],
  );
  pullTab.position.set(0.36, 0, 0);
  pullTab.castShadow = true;
  pullTab.userData.pickId = 'pull_tab';
  pullTabGroup.add(pullTab);
  let pullOut = 1, pullCur = 1;

  // 机关 C：嵌在右页书壳正前侧铜锁孔里的实体「精巧复古黄铜蝴蝶发条钥匙 + 钟表刻度铜铭牌」
  const keyGroup = new THREE.Group();
  keyGroup.position.set(2.45, 0.22, PD / 2 + 0.11);
  rightHalf.add(keyGroup);
  const escutcheon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.17, 0.036, 20),
    [goldMat, art.clockDialMat, goldMat],
  );
  escutcheon.rotation.x = Math.PI / 2; escutcheon.position.set(0, 0, 0.015);
  keyGroup.add(escutcheon);
  const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.046, 12), new THREE.MeshLambertMaterial({ color: '#2b1612' }));
  keyhole.rotation.x = Math.PI / 2; keyhole.position.set(0, 0, 0.018);
  keyGroup.add(keyhole);

  const keySpin = new THREE.Group();
  keyGroup.add(keySpin);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.36, 12), goldMat);
  stem.rotation.x = Math.PI / 2; stem.position.set(0, 0, 0.18); stem.castShadow = true;
  keySpin.add(stem);
  const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.07, 12), goldMat);
  boss.rotation.x = Math.PI / 2; boss.position.set(0, 0, 0.36);
  keySpin.add(boss);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.024, 8, 20), goldMat);
    ear.rotation.x = Math.PI / 2; ear.position.set(s * 0.092, 0, 0.42); ear.castShadow = true;
    keySpin.add(ear);
  }
  const keyHit = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.48, 0.72), new THREE.MeshBasicMaterial({ visible: false }));
  keyHit.position.set(0, 0, 0.28); keyHit.userData.pickId = 'wind_key';
  keyGroup.add(keyHit);
  keySpin.traverse((o) => { if (o.isMesh) o.userData.pickId = 'wind_key'; });
  contactShadow(keyGroup, 0.62, 0.56, 0, -0.22, 0.34, 0.34);
  let keyWindImpulse = 0;

  // -------------------------------------------------------------------------
  // 56 颗柔焦雪花/花瓣/星火/彩屑 Bokeh 粒子（1 个 Draw Call）
  // -------------------------------------------------------------------------
  const PCOUNT = 56;
  const pMat = new THREE.MeshBasicMaterial({
    map: getBokehTex(), color: '#ffffff', transparent: true, opacity: 0.88,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const pMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.16), pMat, PCOUNT);
  pMesh.frustumCulled = false;
  stageRoot.add(pMesh);
  const pData = Array.from({ length: PCOUNT }, (_, i) => ({
    x: (Math.sin(i * 73.1) * 0.5 + Math.cos(i * 19.7) * 0.5) * 4.6,
    y: ((i * 0.31) % 1) * 4.8 + 0.3,
    z: Math.cos(i * 41.3) * 2.7 - 0.1,
    sp: 0.26 + (i % 5) * 0.075,
    sz: 0.55 + (i % 4) * 0.32,
    ph: i * 1.9,
  }));
  const pM4 = new THREE.Matrix4(), pPos = new THREE.Vector3(), pSc = new THREE.Vector3(), pCol = new THREE.Color();

  function setParticleStyle(type) {
    const cols = type === 'snow' ? ['#fffdf5', '#d6ebff', '#ffe8b2'] :
      type === 'petal' ? ['#d48a9e', '#e5b2c0', '#d8ae80'] :
      type === 'confetti' ? ['#ffd678', '#ff9a5c', '#ffd0de', '#fffdf2'] : ['#ffe396', '#fff8e2', '#ffb86e'];
    for (let i = 0; i < PCOUNT; i++) pMesh.setColorAt(i, pCol.set(cols[i % cols.length]));
    pMesh.instanceColor.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // 一键应用某一幕的「舞台书页风格 + 中央舞池 + 9 只角色专属站位」（在翻页折平瞬间无缝切换！）
  // -------------------------------------------------------------------------
  let curTrackId = initTrack.id;
  let curFloorTargetY = 0.008;
  let curBdTargetY = 0;
  let warmGoal = new THREE.Color(initTrack.warmGlow);

  function applyStageLayout(tr, keepLeftPage = false) {
    curTrackId = tr.id;
    const lay = STAGE_LAYOUTS[tr.id] || STAGE_LAYOUTS.sugarplum;
    curFloorTargetY = lay.floor.y || 0.008;
    curBdTargetY = lay.bdY || 0;

    // 1. 切换左右书页、3D 建筑构造与中央舞池风格（翻页中点保留旧左页，等翻页纸落平后再无缝贴合新左页！）
    if (!keepLeftPage) {
      lPageMat.map = pageTexMap[tr.id].left; lPageMat.needsUpdate = true;
    }
    rPageMat.map = pageTexMap[tr.id].right; rPageMat.needsUpdate = true;
    curlMat.color.set(tr.turnPageCol);

    Object.entries(stageArches).forEach(([id, arch]) => { arch.group.visible = id === tr.id; });
    if (backdrops[tr.id]) {
      backdrops[tr.id].pv.scale.setScalar(lay.bdScale || 1);
    }

    iceMat.map = floorTexMap[tr.id];
    iceMat.shininess = tr.id === 'flowers' ? 6 : 95;
    iceMat.specular.set(tr.id === 'flowers' ? '#2c1c20' : '#ffffff');
    iceMat.emissive.set(tr.floorEmissive);
    iceMat.emissiveIntensity = tr.floorEmissiveI;
    iceMat.needsUpdate = true;
    icePond.position.set(lay.floor.x, curFloorTargetY, lay.floor.z);
    icePond.scale.set(lay.floor.sx, lay.floor.sz, 1);

    // 2. 切换 5 位乐手站位、乐池高程、比例与朝向
    Object.entries(lay.band).forEach(([id, pos]) => {
      const b = band[id];
      if (!b) return;
      b.targetY = pos.y || 0;
      b.holder.position.set(pos.x, b.targetY, pos.z);
      b.holder.rotation.y = pos.ry;
      b.holder.scale.setScalar(pos.s || 1);
      b.baseRy = pos.ry;
    });

    // 3. 切换 3 位芭蕾舞者舞池圆心与相对队形
    danceGroup.position.set(lay.floor.x, curFloorTargetY + 0.008, lay.floor.z);
    danceGroup.rotation.y = 0;
    Object.entries(lay.dancers).forEach(([id, pos]) => {
      const d = dancers[id];
      if (!d) return;
      d.holder.position.set(pos.x, 0, pos.z);
      d.holder.rotation.y = 0;
      d.standee.rotation.y = 0;
    });

    // 4. 切换猫头鹰指挥站位、高程与比例
    owl.targetY = lay.owl.y || 0;
    owl.holder.position.set(lay.owl.x, owl.targetY, lay.owl.z);
    owl.holder.rotation.y = lay.owl.ry;
    owl.holder.scale.setScalar(lay.owl.s || 1);

    // 5. 切换暖光色温与粒子样式
    warmGoal.set(tr.warmGlow);
    setParticleStyle(tr.particle);
    if (onEvent) onEvent('shadow');
  }
  applyStageLayout(initTrack);

  // -------------------------------------------------------------------------
  // 真实 3 阶段慢放级立体书翻页状态机（总时长 ~3.9s，完整看清「如何折平 → 双面翻页 → 五层折纸展开」！）
  // -------------------------------------------------------------------------
  const FOLD_DUR = 1.35;  // 阶段 1：逐层清晰折平（舞者/指挥 → 5 乐手波浪折倒 → 建筑铰链/风琴/四连杆折平 → 主布景前折盖合）
  const SWEEP_DUR = 1.18; // 阶段 2：双面印刷厚卡纸弧形 180° 翻页，揭开底下新书页
  const POP_DUR = 1.92;   // 阶段 3：五层递进折纸展开（主布景掀开 → 台座箱式升起 → 大建筑真铰链展开 → 5 乐手波浪弹立 → 舞者/指挥弹立）
  const OPEN_DUR = 3.05;  // 初次开书：1.22s 沉稳掀开精装封面 + 1.95s 五层立体折纸依次展开

  const turn = {
    phase: 'idle', // 'idle' | 'fold' | 'sweep' | 'pop'
    t: 0,
    swapped: false,
    pendingTrack: null,
  };

  let openT = 0, bookTarget = 0, openUnfoldFired = false;
  let curlHover = false;
  let scrubPopU = null; // 仅用于精确截帧/样片定格，正常交互始终为 null

  const bandIds = ['westie', 'fox', 'bunny', 'bear', 'raccoon'];
  const dancerIds = ['swan', 'nutcracker', 'penguin'];

  return {
    root, bookGroup, stageRoot, icePond, band, dancers, owl,
    getState() { return { openT, phase: turn.phase, turnT: turn.t, curTrackId }; },
    setScrub(u) { scrubPopU = u; },
    setOpened(open01, instant = false) {
      bookTarget = open01;
      if (instant) {
        openT = open01;
        openUnfoldFired = open01 > 0.5;
        turn.phase = 'idle';
        turn.t = 0;
      } else if (open01 > 0.5 && openT < 0.05) {
        openUnfoldFired = false;
      }
    },
    setTrack(tr, withPageTurn = true) {
      if (!withPageTurn || openT < 0.6) {
        applyStageLayout(tr);
        turn.phase = 'idle';
        turn.t = 0;
        return;
      }
      turn.pendingTrack = tr;
      if (turn.phase === 'idle' || turn.phase === 'pop') {
        turn.phase = 'fold';
        turn.t = 0;
        turn.swapped = false;
        if (onEvent) onEvent('fold');
      } else if (turn.phase === 'sweep' && turn.swapped) {
        // 已过中点又点切曲，让本页展平后再顺滑切过去
        turn.pendingTrack = tr;
      }
    },
    togglePullTab() {
      pullOut = pullOut > 0.5 ? 0 : 1;
      pullTopMat.map = pullOut > 0.5 ? pullTexOn : pullTexOff;
      pullTopMat.needsUpdate = true;
      return pullOut > 0.5;
    },
    isLit() { return pullOut > 0.5; },
    windKey() { keyWindImpulse = 1.0; },
    setCurlHover(h) { curlHover = h; },
    aimSpotlight(x, z) {
      spotGoalX = THREE.MathUtils.clamp(x, -4.1, 4.1);
      spotGoalZ = THREE.MathUtils.clamp(z, -2.2, 2.5);
    },
    triggerRipple(x = 0, z = 1.12) {
      ripple.position.set(x, 0.024, z);
      rippleT = 1.0;
    },
    update(dt, t, camera, { running, allMuted, activeMap, beatEnergy, speedMult }) {
      // 1. 线控沉稳开书动效（不再指数瞬间甩开，完整展现精装封面掀开 → 书页内折平纸偶逐层撑立！）
      if (bookTarget > openT) {
        openT = Math.min(bookTarget, openT + dt / OPEN_DUR);
      } else if (bookTarget < openT) {
        openT = Math.max(bookTarget, openT - dt / 1.4);
      }
      const coverU = seg(openT, 0.0, 0.40);
      const bo = easeInOutCubic(coverU);
      leftPivot.rotation.z = bo * Math.PI;
      bookGroup.position.x = -(1 - bo) * (PW / 2);
      bookShadow.scale.set(0.55 + bo * 0.45, 1, 1);
      bookShadow.position.x = (1 - bo) * (PW / 2);
      // 封面落至 160° 以上时露出静卧在双页上的折平纸雕，杜绝悬空穿模！
      stageRoot.visible = coverU > 0.78;

      const openPopU = seg(openT, 0.36, 1.0);
      if (openPopU > 0.02 && !openUnfoldFired && bookTarget > 0.5) {
        openUnfoldFired = true;
        if (onEvent) onEvent('open_unfold');
      }

      // 2. 3 阶段真翻页状态机（fold 1.18s → sweep 1.12s → pop 1.65s）
      if (turn.phase === 'fold') {
        turn.t += dt / FOLD_DUR;
        turnPageGroup.visible = false;
        if (turn.t >= 1) {
          turn.phase = 'sweep';
          turn.t = 0;
          turn.swapped = false;
          // 翻页起手：翻页正面贴旧幕右页，翻页背面贴新幕左页；右底页立即揭露新幕右页！
          const nextTr = turn.pendingTrack || TRACKS.find((x) => x.id === curTrackId);
          tpFrontMat.map = pageTexMap[curTrackId].right; tpFrontMat.needsUpdate = true;
          tpBackMat.map = pageTexMap[nextTr.id].left; tpBackMat.needsUpdate = true;
          rPageMat.map = pageTexMap[nextTr.id].right; rPageMat.needsUpdate = true;
          if (onEvent) onEvent('sweep');
        }
      } else if (turn.phase === 'sweep') {
        turn.t += dt / SWEEP_DUR;
        const u = clamp01(turn.t);
        const su = easeInOutCubic(u);
        turnPageGroup.visible = true;
        turnPagePivot.rotation.z = su * Math.PI;
        turnPagePivot.position.y = 0.055 + Math.sin(su * Math.PI) * 0.10;
        // 300g 棉纸柔软拱弯 + 外缘微滞后波浪 + 实时重算法线让烛光随弧面游走！
        const bend = Math.sin(su * Math.PI) * 0.86;
        const pos = tpGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const xNorm = tpBaseX[i] / tpW;
          pos.setY(i, Math.sin(xNorm * Math.PI) * bend + Math.sin(su * Math.PI) * xNorm * xNorm * 0.14);
        }
        pos.needsUpdate = true;
        tpGeo.computeVertexNormals();

        // 翻页竖直过书脊（u >= 0.48）时无缝置换为「折平状态」的新一幕立体纸雕（旧左页继续保留至翻页落下！）
        if (!turn.swapped && u >= 0.48) {
          turn.swapped = true;
          if (turn.pendingTrack) {
            applyStageLayout(turn.pendingTrack, true);
            turn.pendingTrack = null;
          }
          if (onEvent) onEvent('swap');
        }
        if (turn.t >= 1) {
          // 翻页稳稳落平在左侧：左底页无缝切至新幕左页，隐藏翻页纸，立刻进入五层折纸展开！
          lPageMat.map = pageTexMap[curTrackId].left; lPageMat.needsUpdate = true;
          turnPageGroup.visible = false;
          turn.phase = 'pop';
          turn.t = 0;
          if (onEvent) onEvent('pop');
        }
      } else if (turn.phase === 'pop') {
        turn.t += dt / POP_DUR;
        turnPageGroup.visible = false;
        if (turn.t >= 1) {
          if (turn.pendingTrack) {
            // 展开中途又点了一次切曲：顺畅接下一轮折叠翻页
            turn.phase = 'fold';
            turn.t = 0;
            turn.swapped = false;
            if (onEvent) onEvent('fold');
          } else {
            turn.phase = 'idle';
            turn.t = 0;
            if (onEvent) onEvent('shadow');
          }
        }
      } else {
        turnPageGroup.visible = false;
      }

      // 3. 统一解算「五层折纸驱动参数」（让每一步怎么折平、怎么展开都肉眼清清楚楚！）
      const isFolding = turn.phase === 'fold';
      const isSweeping = turn.phase === 'sweep';
      let dioramaVisible = stageRoot.visible;
      let pressScale = 1.0; // 仅在完全折平后最后 0.15s 压成纸薄，方便翻页纸从正上方丝滑扫过
      let bdRaw = 1, bdEased = 1;
      let baseRaw = 1, baseEased = 1;
      let structRaw = 1, structEased = 1;
      let lightMul = 1;
      const bandRawMap = {};
      const dancerRawMap = {};
      let owlRaw = 1;

      if (isFolding) {
        const fu = clamp01(turn.t);
        // 阶段 1 折平顺序（前 → 后）：① 舞者与指挥倒伏 → ② 5 乐手波浪倒伏 → ③ 大建筑铰链/风琴/四连杆折平 → ④ 台座压平 → ⑤ 主布景向前折平盖合！
        owlRaw = 1 - easeInOutCubic(seg(fu, 0.00, 0.24));
        dancerIds.forEach((id, idx) => {
          dancerRawMap[id] = 1 - easeInOutCubic(seg(fu, 0.04 + idx * 0.05, 0.28 + idx * 0.05));
        });
        bandIds.forEach((id, idx) => {
          const rev = bandIds.length - 1 - idx; // 从右到左顺着翻页方向波浪倒伏！
          bandRawMap[id] = 1 - easeInOutCubic(seg(fu, 0.16 + rev * 0.055, 0.42 + rev * 0.055));
        });
        structRaw = 1 - easeInOutCubic(seg(fu, 0.34, 0.72));
        structEased = structRaw;
        baseRaw = 1 - easeInOutCubic(seg(fu, 0.44, 0.78));
        baseEased = baseRaw;
        bdRaw = 1 - easeInOutCubic(seg(fu, 0.54, 0.86));
        bdEased = bdRaw;
        pressScale = 1 - easeInCubic(seg(fu, 0.86, 1.0)) * 0.82; // 压平贴页
        lightMul = Math.max(0, 1 - seg(fu, 0.15, 0.75));
      } else if (isSweeping) {
        const su = clamp01(turn.t);
        // 翻页前段旧折页迅速被翻走，翻页过中点后新折平纸雕静卧于新页等待展开！
        dioramaVisible = stageRoot.visible && (su < 0.10 || su > 0.56);
        pressScale = su < 0.10 ? 0.18 * (1 - su / 0.10) : 0.18;
        bdRaw = bdEased = 0;
        baseRaw = baseEased = 0;
        structRaw = structEased = 0;
        bandIds.forEach((id) => { bandRawMap[id] = 0; });
        dancerIds.forEach((id) => { dancerRawMap[id] = 0; });
        owlRaw = 0;
        lightMul = 0;
      } else {
        // 开书展开（openPopU）或翻页展开（turn.phase === 'pop'）或定格检查（scrubPopU）或稳态（u = 1）
        const u = scrubPopU !== null ? clamp01(scrubPopU) : (turn.phase === 'pop' ? clamp01(turn.t) : openPopU);
        pressScale = u >= 0.999 ? 1.0 : (0.18 + 0.82 * easeOutCubic(seg(u, 0.00, 0.12)));

        // 五层递进展开顺序（后 → 前）：
        // 层 1 (0.00→0.38)：巨幅水彩主布景从前折态缓缓掀开弹立
        bdRaw = seg(u, 0.00, 0.38);
        bdEased = bdRaw >= 1 ? 1 : easeOutBack(bdRaw, 1.15);

        // 层 2 (0.12→0.48)：箱式台座、三层金字塔、弧形雪阶乐池平稳撑起
        baseRaw = seg(u, 0.12, 0.48);
        baseEased = easeOutCubic(baseRaw);

        // 层 3 (0.24→0.72)：大尺度 3D 立体建筑真铰链展开（沉稳 S 曲线，完整看清风琴/四连杆/双翼如何缓缓撑立！）
        structRaw = seg(u, 0.24, 0.72);
        structEased = easeInOutCubic(structRaw);

        // 层 4 (0.48→0.88)：5 位小动物乐手从左到右接力波浪弹性站立！
        bandIds.forEach((id, idx) => {
          bandRawMap[id] = seg(u, 0.48 + idx * 0.055, 0.66 + idx * 0.055);
        });

        // 层 5 (0.70→1.00)：3 位芭蕾舞者与猫头鹰指挥压轴弹立！
        dancerIds.forEach((id, idx) => {
          dancerRawMap[id] = seg(u, 0.70 + idx * 0.05, 0.87 + idx * 0.05);
        });
        owlRaw = seg(u, 0.83, 1.00);
        lightMul = easeOutCubic(seg(u, 0.10, 0.72));
      }

      const fullyOpen = openT >= 0.999 && turn.phase === 'idle' && (scrubPopU === null || scrubPopU >= 0.999);
      const popDriver = fullyOpen ? 1.0 : lightMul;

      // 4. 右下角折角呼吸微抬（仅稳态显示）
      const curlLift = (curlHover ? 0.22 : 0.04 * Math.sin(t * 2.2)) * bo;
      curlGroup.rotation.z = curlLift;
      curlGroup.rotation.x = -curlLift * 0.7;
      curlGroup.visible = fullyOpen;

      // 5. 红金纸拉舌平滑滑动（同时直接控制所有舞台灯泡亮灭与全幕星芒氛围）
      pullCur += (pullOut - pullCur) * Math.min(1, dt * 7);
      pullTab.position.x = -0.10 + pullCur * 0.52;
      const festive = pullCur;
      warmBulbMat.color.lerpColors(warmBulbOff, warmBulbOn, festive);
      pinkBulbMat.color.lerpColors(pinkBulbOff, pinkBulbOn, festive);
      orangeBulbMat.color.lerpColors(orangeBulbOff, orangeBulbOn, festive);

      // 6. 嵌在书壳里的黄铜发条绕自身轴心随音乐轻转 + 上弦疾转
      keyWindImpulse = Math.max(0, keyWindImpulse - dt * 2.2);
      if (running || keyWindImpulse > 0.01) {
        keySpin.rotation.z -= dt * ((running ? 1.15 * speedMult : 0) + keyWindImpulse * 14);
      }

      // 7. 驱动当前幕 3D 折纸舞台建筑（箱式台座 baseEased + 铰链/连杆/风琴/双翼结构 structEased！）
      const baseYScale = Math.max(0.025, baseEased);
      Object.entries(stageArches).forEach(([id, arch]) => {
        const isCur = id === curTrackId && dioramaVisible;
        arch.group.visible = isCur;
        if (isCur) arch.setFold(baseEased, structEased, pressScale);
      });
      icePond.visible = dioramaVisible;
      icePond.position.y = (0.008 + Math.max(0, curFloorTargetY - 0.008) * baseYScale) * pressScale;
      danceGroup.position.y = icePond.position.y + 0.008;
      archGlows.forEach((gl) => {
        const sm = gl.userData.softMul ?? 1.0;
        gl.material.opacity = (0.48 + beatEnergy * 0.16) * festive * Math.max(0, structRaw) * lightMul * sm;
      });

      // 8. 驱动巨幅水彩主布景（向前折平贴书页 +87° ↔ 弹立 0°，稳稳盖在折平建筑最上方，零穿插！）
      Object.entries(backdrops).forEach(([id, bd]) => {
        const isCur = id === curTrackId && dioramaVisible;
        bd.pv.visible = isCur;
        if (!isCur) return;
        bd.pv.position.y = (curBdTargetY * baseYScale + (1 - bdRaw) * 0.15) * pressScale;
        bd.pv.rotation.x = (1 - bdEased) * (Math.PI * 0.485);
      });
      stageWarmLight.color.lerp(warmGoal, Math.min(1, dt * 5));
      const flSoft = curTrackId === 'flowers' ? 0.52 : 1.0;
      stageWarmLight.intensity = (12 + beatEnergy * 5) * festive * lightMul * (curTrackId === 'flowers' ? 0.68 : 1.0);
      bdGlows.forEach((gl) => { gl.material.opacity = (0.38 + beatEnergy * 0.16) * festive * bdRaw * flSoft; });

      // 8b. 丝绸书签微风轻摆 + 桌面圣诞蜡烛摇曳 + 舞台柔和丁达尔聚光光束
      const swayAmp = (running ? 0.095 : 0.032) * (0.5 + 0.5 * bo);
      for (let i = 0; i < ribPos.count; i++) {
        const z0 = ribBase[i * 3 + 2];
        const u = clamp01((z0 + 0.69) / 1.38);
        ribPos.setX(i, ribBase[i * 3] + Math.sin(t * 2.1 - u * 2.8) * swayAmp * u * u);
      }
      ribPos.needsUpdate = true;

      const flick = 0.92 + Math.sin(t * 8.4) * 0.05 + Math.sin(t * 15.2) * 0.035;
      candleGroup.position.x = -3.85 - bo * 2.15;
      sprigLeft.position.x = -3.55 - bo * 2.25;
      sprigRight.position.x = 3.95 + bo * 2.05;
      flameMesh.scale.set(0.32 * (0.94 + Math.sin(t * 11) * 0.06), 0.44 * flick, 1);
      candleHalo.material.opacity = (0.14 + 0.56 * festive) * flick;
      candlePool.material.opacity = (0.04 + 0.22 * festive) * flick;

      beamMat.uniforms.uColor.value.lerp(warmGoal, Math.min(1, dt * 4));
      beamMat.uniforms.uOpacity.value = (0.068 + beatEnergy * 0.022) * festive * lightMul * (dioramaVisible ? 1 : 0) * (curTrackId === 'flowers' ? 0.42 : 1.0);
      beamL.visible = beamR.visible = dioramaVisible && lightMul > 0.05;

      // 9. 5 位乐手纸偶（稳稳锁在台面高度上；折平后依然可见地平贴在纸面上，绝不凭空消失！）
      Object.values(band).forEach((b) => {
        b.energy = Math.max(0, b.energy - dt * 3.8);
        b.wobbleVel += -b.wobble * 95 * dt;
        b.wobbleVel *= Math.pow(0.015, dt);
        b.wobble += b.wobbleVel * dt;

        const popRaw = bandRawMap[b.id] ?? 1;
        b.holder.visible = dioramaVisible;
        b.holder.position.y = (b.targetY * baseYScale + (1 - popRaw) * 0.032) * pressScale;
        const pop = isFolding ? popRaw : (popRaw >= 1 ? 1 : easeOutBack(popRaw, 1.35));
        const isAct = !!activeMap[b.id];
        const leanGoal = (!isAct && fullyOpen) ? 1 : 0;
        b.lean += (leanGoal - b.lean) * Math.min(1, dt * 6.5);

        const foldX = -(1 - pop) * (Math.PI * 0.485);
        const sleepBreath = b.lean > 0.2 ? Math.sin(t * 1.55 + b.delay * 7) * 0.035 * b.lean : 0;
        const slackX = -b.lean * 0.98 * popRaw + sleepBreath;
        const playNod = (running && isAct && popRaw > 0.92 && fullyOpen) ? (Math.sin(t * 4.5 + b.delay * 9) * 0.035 + b.energy * 0.095) : 0;
        b.hinge.rotation.x = foldX + slackX + playNod + b.wobble * 0.08;
        b.hinge.rotation.z = (running && isAct && popRaw > 0.92 && fullyOpen) ? Math.sin(t * 2.4 + b.delay * 11) * (0.04 + b.energy * 0.05) : b.lean * 0.16;
        b.standee.position.y = (running && isAct && popRaw > 0.92 && fullyOpen) ? b.energy * 0.09 : 0;
        b.shadow.visible = popRaw > 0.22;
        b.frontMat.color.lerpColors(cardLitColor, cardRestColor, b.lean * 0.92);

        if (b.ringT > 0) {
          b.ringT = Math.max(0, b.ringT - dt * 0.95);
          const pr = 1 - b.ringT;
          b.ring.scale.setScalar(0.75 + pr * 1.85);
          b.ring.material.opacity = b.ringT * 0.95;
        } else {
          b.ring.material.opacity = 0;
        }

        if (b.candleGlow) {
          b.candleGlow.material.opacity = (0.45 + Math.sin(t * 7) * 0.08 + beatEnergy * 0.18) * (0.14 + 0.86 * festive) * (1 - b.lean * 0.72) * popRaw;
        }
        if (b.lean > 0.18 && fullyOpen) {
          const ph = (t * 0.55 + b.delay * 5) % 1;
          const ph2 = (ph + 0.5) % 1;
          const baseH = b.height * (1 - b.lean * 0.34);
          b.zz.material.opacity = Math.sin(ph * Math.PI) * 0.98 * b.lean;
          b.zz.position.set(0.24 + Math.sin(ph * 4.5) * 0.10, baseH + 0.26 + ph * 0.62, 0.10);
          b.zz2.material.opacity = Math.sin(ph2 * Math.PI) * 0.88 * b.lean;
          b.zz2.position.set(-0.22 + Math.cos(ph2 * 4.2) * 0.09, baseH + 0.22 + ph2 * 0.56, 0.11);
        } else {
          b.zz.material.opacity = 0;
          b.zz2.material.opacity = 0;
        }
      });

      // 10. 中央舞池 3 位芭蕾纸偶舞者（折叠时优雅归位并平卧于舞池面，展开后压轴弹起公转！）
      if (running && !allMuted && fullyOpen) {
        const rotSpd = curTrackId === 'flowers' ? 0.48 : curTrackId === 'trepak' ? 0.74 : curTrackId === 'march' ? 0.26 : 0.30;
        danceGroup.rotation.y += dt * rotSpd * speedMult;
      }
      Object.values(dancers).forEach((d, idx) => {
        d.trick = Math.max(0, d.trick - dt * 1.05);
        d.wobbleVel += -d.wobble * 90 * dt;
        d.wobbleVel *= Math.pow(0.02, dt);
        d.wobble += d.wobbleVel * dt;

        d.holder.rotation.y = -danceGroup.rotation.y + Math.sin(t * 1.4 + idx * 1.8) * 0.14 * popDriver;

        const popRaw = dancerRawMap[d.id] ?? 1;
        d.holder.visible = dioramaVisible;
        d.holder.position.y = ((1 - popRaw) * 0.032) * pressScale;
        const pop = isFolding ? popRaw : (popRaw >= 1 ? 1 : easeOutBack(popRaw, 1.35));
        d.hinge.rotation.x = -(1 - pop) * (Math.PI * 0.485) + d.wobble * 0.07;
        d.shadow.visible = popRaw > 0.22;

        if (allMuted && running && fullyOpen) {
          d.standee.rotation.z = THREE.MathUtils.lerp(d.standee.rotation.z, idx === 0 ? 0.22 : -0.14, 0.1);
          d.standee.position.y = THREE.MathUtils.lerp(d.standee.position.y, 0, 0.12);
        } else if (running && fullyOpen) {
          const hop = Math.abs(Math.sin(t * 3.2 * speedMult + idx * 1.1)) * 0.09 + Math.sin(d.trick * Math.PI) * 0.42;
          d.standee.position.y = hop;
          d.standee.rotation.z = Math.sin(t * 2.2 * speedMult + idx) * (d.id === 'penguin' ? 0.13 : 0.06);
          if (d.trick > 0.01) d.standee.rotation.y += dt * (d.id === 'swan' ? 14 : 10);
          else d.standee.rotation.y += (0 - d.standee.rotation.y % (Math.PI * 2)) * Math.min(1, dt * 6);
        } else {
          d.standee.position.y = THREE.MathUtils.lerp(d.standee.position.y, 0, 0.18);
          d.standee.rotation.z = THREE.MathUtils.lerp(d.standee.rotation.z, 0, 0.18);
        }
      });

      // 11. 猫头鹰指挥家（跟随高程同步升降，折平贴页清晰可见）
      {
        owl.wobbleVel += -owl.wobble * 95 * dt;
        owl.wobbleVel *= Math.pow(0.02, dt);
        owl.wobble += owl.wobbleVel * dt;
        owl.holder.visible = dioramaVisible;
        owl.holder.position.y = (owl.targetY * baseYScale + (1 - owlRaw) * 0.032) * pressScale;
        const pop = isFolding ? owlRaw : (owlRaw >= 1 ? 1 : easeOutBack(owlRaw, 1.35));
        owl.hinge.rotation.x = -(1 - pop) * (Math.PI * 0.485) + owl.wobble * 0.08;
        owl.shadow.visible = owlRaw > 0.22;
        if (running && allMuted && fullyOpen) {
          owl.standee.rotation.z = Math.sin(t * 14) * 0.14;
          owl.standee.position.y = Math.abs(Math.sin(t * 14)) * 0.05;
        } else if (running && fullyOpen) {
          owl.standee.rotation.z = Math.sin(t * 4.2 * speedMult) * 0.07;
          owl.standee.position.y = Math.abs(Math.sin(t * 4.2 * speedMult)) * 0.03;
        } else {
          owl.standee.rotation.z = THREE.MathUtils.lerp(owl.standee.rotation.z, 0, 0.18);
          owl.standee.position.y = THREE.MathUtils.lerp(owl.standee.position.y, 0, 0.18);
        }
      }

      // 12. 舞池涟漪与追光池
      if (rippleT > 0) {
        rippleT = Math.max(0, rippleT - dt * 1.15);
        ripple.scale.setScalar(0.5 + (1 - rippleT) * 2.8);
        rippleMat.opacity = rippleT * 0.85;
      } else {
        rippleMat.opacity = 0;
      }
      spotPool.position.x += (spotGoalX - spotPool.position.x) * Math.min(1, dt * 6);
      spotPool.position.z += (spotGoalZ - spotPool.position.z) * Math.min(1, dt * 6);
      spotMat.opacity = (0.30 + beatEnergy * 0.14) * festive * lightMul * (curTrackId === 'flowers' ? 0.22 : 1.0);

      // 13. 56 颗柔焦粒子（第二幕极轻柔玫瑰微尘，绝不在粉圆台上形成抢眼白点）
      const pVis = fullyOpen && pullCur > 0.15 ? pullCur : (lightMul > 0.6 ? (lightMul - 0.6) * 2.5 * pullCur : 0);
      pMat.opacity = (curTrackId === 'flowers' ? 0.13 : 0.85) * pVis;
      const pSzMul = curTrackId === 'flowers' ? 0.68 : 1.0;
      for (let i = 0; i < PCOUNT; i++) {
        const p = pData[i];
        p.y -= dt * p.sp;
        if (p.y < 0.08) p.y = 4.9;
        pPos.set(p.x + Math.sin(t * 0.9 + p.ph) * 0.32, p.y, p.z + Math.cos(t * 0.75 + p.ph) * 0.24);
        pSc.setScalar(pVis > 0.01 ? p.sz * pSzMul : 0.0001);
        pM4.compose(pPos, camera.quaternion, pSc);
        pMesh.setMatrixAt(i, pM4);
      }
      pMesh.instanceMatrix.needsUpdate = true;
    },
  };
}
