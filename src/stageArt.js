// 四幕专属「复古英伦水彩 + 烫金浮雕 + 镂空蕾丝纸雕」建筑纹理工厂（启动一次性预烘焙，零运行时开销！）
import { THREE, ctex } from './engine.js';

// 通用手工水彩纸纹叠加（让每个 3D 建筑表面都与手绘小动物同一套棉纸笔触质感！）
function paintPaperGrain(g, w, h, seed = 101, count = 420, alpha = 0.08) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < count; i++) {
    g.fillStyle = rnd() > 0.5 ? `rgba(255,252,242,${alpha * 1.4})` : `rgba(65,38,24,${alpha})`;
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.2, 1 + rnd() * 1.6);
  }
}

function setTile(tex, rx = 1, ry = 1) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  return tex;
}

// 绘制手绘水彩小玫瑰簇（花之圆舞曲专用）
function drawRose(g, x, y, r, col1 = '#e898ab', col2 = '#f7ccd6', leaf = '#6c916d') {
  g.save();
  g.translate(x, y);
  // 叶子
  g.fillStyle = leaf;
  for (const ang of [-2.4, -0.7, 0.9, 2.3]) {
    g.beginPath();
    g.ellipse(Math.cos(ang) * r * 1.15, Math.sin(ang) * r * 1.15, r * 0.65, r * 0.30, ang, 0, Math.PI * 2);
    g.fill();
  }
  // 外层花瓣
  g.fillStyle = col1;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g.beginPath();
    g.arc(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.56, 0, Math.PI * 2);
    g.fill();
  }
  // 内层亮瓣 + 金蕊
  g.fillStyle = col2;
  g.beginPath(); g.arc(0, 0, r * 0.48, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(182,78,104,0.45)'; g.lineWidth = 1.2;
  g.beginPath(); g.arc(0, 0, r * 0.30, 0.3, 4.9); g.stroke();
  g.fillStyle = '#f2cc74';
  g.beginPath(); g.arc(0, 0, r * 0.14, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function createStageArt() {
  // =========================================================================
  // ACT I · 糖梅仙子：奶油雪霜石阶 + 维多利亚金拱立面 + 镂空冰晶花边
  // =========================================================================
  const snowDeck = setTile(ctex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#faf4e6');
    gr.addColorStop(0.5, '#f2e8d4');
    gr.addColorStop(1, '#e8eef5');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // 柔和水彩冰蓝雪晕
    for (let i = 0; i < 7; i++) {
      const cx = (i * 53) % w, cy = (i * 89) % h;
      const rg = g.createRadialGradient(cx, cy, 4, cx, cy, 52);
      rg.addColorStop(0, 'rgba(176, 208, 238, 0.22)');
      rg.addColorStop(1, 'rgba(176, 208, 238, 0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
    }
    // 细腻菱形仿石板淡金嵌线
    g.strokeStyle = 'rgba(196, 162, 102, 0.26)'; g.lineWidth = 1.2;
    for (let x = -h; x < w + h; x += 48) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke();
      g.beginPath(); g.moveTo(x + h, 0); g.lineTo(x, h); g.stroke();
    }
    paintPaperGrain(g, w, h, 101, 460, 0.06);
  }), 0.42, 0.42);

  const snowSide = setTile(ctex(512, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#f7f0df');
    gr.addColorStop(0.22, '#eadec8');
    gr.addColorStop(0.88, '#d5c6ae');
    gr.addColorStop(1, '#bfa98d');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // 顶部与底部金线
    g.fillStyle = '#d9b15f'; g.fillRect(0, 6, w, 4); g.fillRect(0, h - 10, w, 4);
    // 连续维多利亚古典金拱窗纹 + 小雪星
    const n = 8, sw = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * sw;
      g.strokeStyle = '#c89e4e'; g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(x + 8, h - 14); g.lineTo(x + 8, 44);
      g.arc(x + sw / 2, 44, sw / 2 - 8, Math.PI, 0);
      g.lineTo(x + sw - 8, h - 14);
      g.stroke();
      // 拱内淡蓝星夜底晕 + 四角金星
      g.fillStyle = 'rgba(130, 166, 206, 0.24)';
      g.fill();
      g.fillStyle = '#e5be6b';
      const sx = x + sw / 2, sy = 56;
      g.beginPath();
      g.moveTo(sx, sy - 9); g.lineTo(sx + 3, sy - 3); g.lineTo(sx + 9, sy);
      g.lineTo(sx + 3, sy + 3); g.lineTo(sx, sy + 9); g.lineTo(sx - 3, sy + 3);
      g.lineTo(sx - 9, sy); g.lineTo(sx - 3, sy - 3); g.closePath(); g.fill();
    }
    paintPaperGrain(g, w, h, 102, 320, 0.07);
  }), 0.28, 2.08);

  // 糖梅乐池外沿镂空雪花金饰裙边（透明 alphaTest）
  const snowScallop = setTile(ctex(512, 96, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const n = 10, sw = w / n;
    for (let i = 0; i < n; i++) {
      const cx = i * sw + sw / 2;
      g.fillStyle = '#fbf6ea';
      g.beginPath();
      g.moveTo(i * sw, 0); g.lineTo((i + 1) * sw, 0);
      g.lineTo((i + 1) * sw, 36);
      g.quadraticCurveTo(cx, 88, i * sw, 36);
      g.closePath(); g.fill();
      g.strokeStyle = '#d4ab58'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(i * sw, 34); g.quadraticCurveTo(cx, 82, (i + 1) * sw, 34); g.stroke();
      g.fillStyle = '#e5c170';
      g.beginPath(); g.arc(cx, 54, 4, 0, Math.PI * 2); g.fill();
    }
  }), 2, 1);

  // =========================================================================
  // ACT II · 花之圆舞曲：玫瑰大理石花砖 + 拱廊雕花包厢 + 镂空玫瑰蕾丝亭檐 + 金藤栏杆
  // =========================================================================
  const roseDeck = ctex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 16, w / 2, h / 2, w * 0.72);
    gr.addColorStop(0, '#fffaf8');
    gr.addColorStop(0.55, '#fbe8ec');
    gr.addColorStop(1, '#efd0d8');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // 复古玫瑰金线边框与四季花卉角纹
    g.strokeStyle = '#d4a657'; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, h - 20);
    g.strokeStyle = 'rgba(210,140,158,0.65)'; g.lineWidth = 2; g.strokeRect(19, 19, w - 38, h - 38);
    // 淡雅水彩蔓藤菱纹
    g.strokeStyle = 'rgba(216,158,172,0.34)'; g.lineWidth = 1.5;
    for (let x = 32; x < w; x += 48) for (let y = 32; y < h; y += 48) {
      g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.stroke();
    }
    drawRose(g, 34, 34, 10); drawRose(g, w - 34, 34, 10);
    drawRose(g, 34, h - 34, 10); drawRose(g, w - 34, h - 34, 10);
    paintPaperGrain(g, w, h, 201, 420, 0.06);
  });

  const rosePlinthTop = ctex(512, 512, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 24, w / 2, h / 2, w * 0.5);
    gr.addColorStop(0, '#fcf4f2'); gr.addColorStop(0.65, '#f4dfe3'); gr.addColorStop(0.90, '#e5c2cc'); gr.addColorStop(1, '#d3a8b5');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // 淡淡哑光压痕圆线（手工模切棉纸质感）
    g.strokeStyle = 'rgba(186,144,96,0.42)'; g.lineWidth = 3;
    g.beginPath(); g.arc(w / 2, h / 2, w * 0.455, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(176,120,136,0.28)'; g.lineWidth = 1.8;
    g.beginPath(); g.arc(w / 2, h / 2, w * 0.41, 0, Math.PI * 2); g.stroke();
    paintPaperGrain(g, w, h, 205, 820, 0.065);
  });

  // 350g 手工象牙棉卡纸柱面纹理（带细微棉纤维与竖向折纸折痕线，特写镜头拒绝塑料白棍！）
  const paperCardTex = setTile(ctex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#ebe0ce'); gr.addColorStop(0.28, '#f8f1e4'); gr.addColorStop(0.72, '#f5ecdd'); gr.addColorStop(1, '#e6dac5');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // 纸张竖向轻折痕与边缘压痕
    g.strokeStyle = 'rgba(148, 118, 92, 0.20)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(w * 0.5, 0); g.lineTo(w * 0.5, h); g.stroke();
    g.strokeStyle = 'rgba(255, 252, 244, 0.45)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(w * 0.5 + 2, 0); g.lineTo(w * 0.5 + 2, h); g.stroke();
    paintPaperGrain(g, w, h, 207, 620, 0.075);
  }), 1, 1);

  // 哑光古董烫金纸纹理（克制低反光，带细腻纸纹与暗香槟金层次，告别刺眼塑料亮金！）
  const paperGoldTex = setTile(ctex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#c8a65f'); gr.addColorStop(0.45, '#d8bc78'); gr.addColorStop(1, '#b8944f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    paintPaperGrain(g, w, h, 208, 520, 0.08);
  }), 1, 1);

  // 纸艺柱脚折痕插槽贴片（清晰交代六根柱子从书页圆座折立的真实纸件落点与压痕缝！）
  const paperSlotTex = ctex(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // 柔和底层粘胶影晕
    const sh = g.createRadialGradient(64, 64, 14, 64, 64, 62);
    sh.addColorStop(0, 'rgba(66, 34, 44, 0.44)'); sh.addColorStop(0.62, 'rgba(66, 34, 44, 0.18)'); sh.addColorStop(1, 'rgba(66, 34, 44, 0)');
    g.fillStyle = sh; g.fillRect(0, 0, w, h);
    // 模切小卡纸粘脚舌片（带纸板侧厚阴影与中央压痕折缝！）
    g.fillStyle = 'rgba(78, 44, 52, 0.26)';
    g.beginPath(); g.roundRect(19, 30, 92, 72, 7); g.fill();
    g.fillStyle = '#f5ebdb';
    g.beginPath(); g.roundRect(16, 26, 92, 72, 7); g.fill();
    g.strokeStyle = 'rgba(148, 112, 96, 0.62)'; g.lineWidth = 2.6; g.stroke();
    // 中央折纸压痕深褐细缝（柱脚铰链折线）
    g.fillStyle = 'rgba(72, 38, 44, 0.72)';
    g.fillRect(22, 59, 80, 6);
    g.fillStyle = 'rgba(255, 252, 245, 0.72)';
    g.fillRect(22, 65, 80, 2);
    paintPaperGrain(g, w, h, 209, 140, 0.065);
  });

  const roseSide = ctex(256, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#f9e3e8'); gr.addColorStop(0.5, '#e8bec9'); gr.addColorStop(1, '#d39dae');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d3b268'; g.fillRect(0, 4, w, 6); g.fillRect(0, h - 10, w, 6);
    for (let i = 0; i < 4; i++) {
      const cx = i * 64 + 32;
      g.strokeStyle = '#fff5f7'; g.lineWidth = 2;
      g.strokeRect(i * 64 + 8, 20, 48, h - 40);
      drawRose(g, cx, h / 2, 11);
    }
    paintPaperGrain(g, w, h, 202, 260, 0.06);
  });

  // 圆亭底座专用环形裱纸侧边（6× 平铺不拉伸，哑光粉棉纸压棱 + 古董金细边 + 小玫瑰浮纹！）
  const rosePlinthSide = setTile(ctex(256, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#edd0d8'); gr.addColorStop(0.28, '#f6e1e6'); gr.addColorStop(0.76, '#e2b9c4'); gr.addColorStop(1, '#c997a5');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // 顶部轻微卡纸折边暗影 + 底部哑光金滚边
    g.fillStyle = 'rgba(108, 66, 78, 0.24)'; g.fillRect(0, 0, w, 7);
    g.fillStyle = '#c8a35a'; g.fillRect(0, h - 7, w, 5);
    // 均匀细密的竖向压痕棱纹与小花点缀（无拉伸白条！）
    for (let i = 0; i < 4; i++) {
      const x = i * 64;
      g.strokeStyle = 'rgba(148, 104, 116, 0.28)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x + 1, 6); g.lineTo(x + 1, h - 7); g.stroke();
      g.strokeStyle = 'rgba(255, 248, 244, 0.36)'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(x + 3, 6); g.lineTo(x + 3, h - 7); g.stroke();
      drawRose(g, x + 32, h * 0.5, 9, '#d67e94', '#f8d0da', '#648968');
    }
    paintPaperGrain(g, w, h, 212, 240, 0.065);
  }), 6, 1);

  // 高空包厢拱廊镂空立面（真维多利亚玫瑰温室拱门 + 爬藤玫瑰！）
  const roseArcade = ctex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // 顶部雕花横梁
    const topGr = g.createLinearGradient(0, 0, 0, 56);
    topGr.addColorStop(0, '#fff7f8'); topGr.addColorStop(1, '#f0d4dc');
    g.fillStyle = topGr; g.fillRect(0, 0, w, 46);
    g.fillStyle = '#ddb660'; g.fillRect(0, 0, w, 7); g.fillRect(0, 42, w, 5);
    // 3 扇优雅法式半圆花窗拱洞（左右实体奶油石柱 + 拱肩）
    const n = 3, sw = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * sw, cx = x + sw / 2;
      g.fillStyle = '#faf0ee';
      g.beginPath();
      g.moveTo(x, 42); g.lineTo(x + sw, 42); g.lineTo(x + sw, h);
      g.lineTo(x + sw - 18, h); g.lineTo(x + sw - 18, 128);
      g.arc(cx, 128, sw / 2 - 18, 0, Math.PI, true);
      g.lineTo(x + 18, h); g.lineTo(x, h);
      g.closePath(); g.fill();
      // 拱圈描金边 + 拱顶玫瑰花结
      g.strokeStyle = '#d7ad57'; g.lineWidth = 3.5;
      g.beginPath(); g.arc(cx, 128, sw / 2 - 17, Math.PI, 0); g.stroke();
      drawRose(g, cx, 56, 13);
      drawRose(g, x + 10, 92, 9);
      drawRose(g, x + sw - 10, 92, 9);
    }
    paintPaperGrain(g, w, h, 203, 300, 0.05);
  });

  // 玫瑰圆亭高清环形纸雕蕾丝花幔（1024x256 正确比例不拉伸 + 双层模切棉纸白边 + 顶部折痕阴影 + 精致水彩玫瑰！）
  const roseValance = setTile(ctex(1024, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const n = 4, sw = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * sw, cx = x + sw / 2;
      // 1. 外层 2mm 模切暖白棉纸厚边底衬
      g.fillStyle = '#faf3e6';
      g.beginPath();
      g.moveTo(x, 0); g.lineTo(x + sw, 0); g.lineTo(x + sw, 90);
      g.quadraticCurveTo(cx, 232, x, 90);
      g.closePath(); g.fill();
      // 2. 内层柔粉水彩花瓣垂幔
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#f0dbe0'); gr.addColorStop(0.18, '#fbf0f2'); gr.addColorStop(0.74, '#f0ccd6'); gr.addColorStop(1, '#dfb1bf');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x + 4, 0); g.lineTo(x + sw - 4, 0); g.lineTo(x + sw - 4, 84);
      g.quadraticCurveTo(cx, 214, x + 4, 84);
      g.closePath(); g.fill();
      // 3. 顶部与圆环相接的折痕压影 + 扇间竖向折痕线
      const topSh = g.createLinearGradient(0, 0, 0, 26);
      topSh.addColorStop(0, 'rgba(95, 58, 68, 0.28)'); topSh.addColorStop(1, 'rgba(95, 58, 68, 0)');
      g.fillStyle = topSh; g.fillRect(x, 0, sw, 26);
      g.strokeStyle = 'rgba(150, 108, 114, 0.28)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x + 2, 0); g.lineTo(x + 2, 86); g.stroke();
      // 4. 哑光古董金滚边细线
      g.strokeStyle = '#caa55c'; g.lineWidth = 4.5;
      g.beginPath(); g.moveTo(x + 4, 82); g.quadraticCurveTo(cx, 208, x + sw - 4, 82); g.stroke();
      // 5. 比例舒展的 Beatrix Potter 水彩玫瑰花簇与藤蔓（不再被横拉变形！）
      g.strokeStyle = '#6c8d6e'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x + 28, 48); g.quadraticCurveTo(cx, 128, x + sw - 28, 48); g.stroke();
      drawRose(g, cx, 84, 24, '#df889d', '#fad4de', '#5b8260');
      drawRose(g, cx - 58, 56, 15, '#e89eb0', '#fce2e8', '#688f6b');
      drawRose(g, cx + 58, 56, 15, '#e89eb0', '#fce2e8', '#688f6b');
      // 垂尖哑光金小圆珠
      g.fillStyle = '#d3b268';
      g.beginPath(); g.arc(cx, 160, 7, 0, Math.PI * 2); g.fill();
    }
    paintPaperGrain(g, w, h, 211, 680, 0.06);
  }), 3, 1);

  // 包厢前缘镂空金藤雕花栏杆贴图
  const roseRail = ctex(512, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#e2bc68'; g.fillRect(0, 8, w, 12); g.fillRect(0, h - 16, w, 12);
    g.strokeStyle = '#d9b15b'; g.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const x = i * 64 + 32;
      g.beginPath(); g.moveTo(x - 28, 16); g.lineTo(x - 28, h - 14); g.stroke();
      g.beginPath(); g.arc(x, h / 2, 20, 0, Math.PI * 2); g.stroke();
      drawRose(g, x, h / 2, 8);
    }
    g.beginPath(); g.moveTo(w - 4, 16); g.lineTo(w - 4, h - 14); g.stroke();
  });

  // =========================================================================
  // ACT III · 进行曲：皇家歌剧院巴洛克烫金门楣 + 丝绒垂幔流苏 + 雕花舞台裙边 + 人字拼木乐池
  // =========================================================================
  const operaHeader = ctex(1024, 160, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#6e1319'); gr.addColorStop(0.45, '#9b1f27'); gr.addColorStop(1, '#5d1015');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // 丝绒暗纹压花
    g.strokeStyle = 'rgba(232,190,104,0.22)'; g.lineWidth = 2;
    for (let x = 36; x < w - 36; x += 56) {
      g.beginPath(); g.arc(x, h / 2, 22, 0, Math.PI * 2); g.stroke();
    }
    // 双层巴洛克烫金画框
    g.strokeStyle = '#e7c16c'; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24);
    g.strokeStyle = '#c89b42'; g.lineWidth = 2.5; g.strokeRect(24, 24, w - 48, h - 48);
    // 左右舒展卷草金纹
    g.strokeStyle = '#f0cc7a'; g.lineWidth = 4;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const bx = w / 2 + s * (165 + k * 96);
        g.beginPath();
        g.arc(bx, h / 2 - 8, 22, 0.2, Math.PI * 1.45);
        g.stroke();
        g.fillStyle = '#f4d588';
        g.beginPath(); g.arc(bx, h / 2 - 8, 5, 0, Math.PI * 2); g.fill();
      }
    }
    // 中央皇家徽章铭牌
    g.fillStyle = '#5c1116';
    g.beginPath(); g.ellipse(w / 2, h / 2, 138, 46, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f1ce7a'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = '#c6953b'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(w / 2, h / 2, 126, 36, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#fae19e'; g.font = '700 24px Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('✦ THE NUTCRACKER ✦', w / 2, h / 2 - 8);
    g.font = '600 15px "Songti SC", Georgia, serif'; g.fillStyle = '#e5be6a';
    g.fillText('ROYAL THEATRE · 1892', w / 2, h / 2 + 18);
    paintPaperGrain(g, w, h, 301, 480, 0.06);
  });

  // 歌剧院顶部垂挂酒红丝绒波浪帷幔（带金穗流苏，alphaTest 镂空底边！）
  const operaValance = ctex(1024, 160, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const n = 5, sw = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * sw, cx = x + sw / 2;
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#6a1218'); gr.addColorStop(0.55, '#a8232a'); gr.addColorStop(1, '#7a161c');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x, 0); g.lineTo(x + sw, 0); g.lineTo(x + sw, 46);
      g.quadraticCurveTo(cx, 148, x, 46);
      g.closePath(); g.fill();
      // 丝绒垂褶高光弧线
      g.strokeStyle = 'rgba(240,120,115,0.28)'; g.lineWidth = 4;
      for (let f = 1; f <= 3; f++) {
        g.beginPath(); g.moveTo(x + f * 16, 12); g.quadraticCurveTo(cx, 40 + f * 26, x + sw - f * 16, 12); g.stroke();
      }
      // 金线流苏滚边
      g.strokeStyle = '#ebd07e'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(x, 44); g.quadraticCurveTo(cx, 142, x + sw, 44); g.stroke();
      // 两侧金流苏穗
      g.fillStyle = '#f2d382';
      g.beginPath(); g.ellipse(x + 4, 62, 7, 16, 0, 0, Math.PI * 2); g.fill();
    }
  });

  // 歌剧院雕花红柱贴图
  const operaPillar = ctex(128, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#5a1116'); gr.addColorStop(0.5, '#9b2028'); gr.addColorStop(1, '#5a1116');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e5be68'; g.lineWidth = 5; g.strokeRect(14, 18, w - 28, h - 36);
    g.strokeStyle = 'rgba(242,208,125,0.55)'; g.lineWidth = 2; g.strokeRect(24, 30, w - 48, h - 60);
    // 柱身巴洛克菱形浮雕
    for (let y = 78; y < h - 50; y += 84) {
      g.fillStyle = 'rgba(236,198,108,0.34)';
      g.beginPath();
      g.moveTo(w / 2, y - 22); g.lineTo(w / 2 + 18, y); g.lineTo(w / 2, y + 22); g.lineTo(w / 2 - 18, y);
      g.closePath(); g.fill();
      g.fillStyle = '#f0cd78';
      g.beginPath(); g.arc(w / 2, y, 5, 0, Math.PI * 2); g.fill();
    }
    paintPaperGrain(g, w, h, 302, 280, 0.06);
  });

  // 歌剧院舞台正面雕花木金裙板
  const operaApron = ctex(512, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#6a2620'); gr.addColorStop(0.2, '#53251e'); gr.addColorStop(1, '#361712');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#deb761'; g.fillRect(0, 4, w, 6); g.fillRect(0, h - 10, w, 6);
    const n = 6, sw = w / n;
    for (let i = 0; i < n; i++) {
      g.strokeStyle = '#c89e4b'; g.lineWidth = 2.5;
      g.strokeRect(i * sw + 9, 18, sw - 18, h - 36);
      g.strokeStyle = 'rgba(235,198,112,0.45)'; g.lineWidth = 1.5;
      g.strokeRect(i * sw + 15, 24, sw - 30, h - 48);
      g.fillStyle = '#e6c06a';
      g.beginPath(); g.arc(i * sw + sw / 2, h / 2, 5, 0, Math.PI * 2); g.fill();
    }
    paintPaperGrain(g, w, h, 303, 280, 0.07);
  });

  // 歌剧院胡桃木镶金弧线乐池地板
  const operaPitWood = ctex(512, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.15, 20, w / 2, h * 0.4, w * 0.65);
    gr.addColorStop(0, '#7c4832'); gr.addColorStop(0.55, '#5d3323'); gr.addColorStop(1, '#3e2016');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // 细腻木地板拼缝与木纹
    g.strokeStyle = 'rgba(28, 12, 8, 0.35)'; g.lineWidth = 1.5;
    for (let y = 0; y < h; y += 16) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      for (let x = ((y / 16) % 2) * 32; x < w; x += 64) {
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 16); g.stroke();
      }
    }
    // 嵌金乐池同心弧线
    g.strokeStyle = 'rgba(226,184,96,0.48)'; g.lineWidth = 3;
    g.beginPath(); g.arc(w / 2, h * 0.05, w * 0.36, 0.15, Math.PI - 0.15); g.stroke();
    paintPaperGrain(g, w, h, 304, 380, 0.06);
  });

  // 歌剧院主舞台丝绒红毯木板台面
  const operaStageTop = ctex(512, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.52, 24, w / 2, h * 0.52, w * 0.58);
    gr.addColorStop(0, '#b92c30'); gr.addColorStop(0.65, '#8d1d22'); gr.addColorStop(1, '#611216');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e5be67'; g.lineWidth = 5; g.strokeRect(12, 12, w - 24, h - 24);
    g.strokeStyle = 'rgba(238,200,115,0.45)'; g.lineWidth = 2; g.strokeRect(22, 22, w - 44, h - 44);
    paintPaperGrain(g, w, h, 305, 420, 0.06);
  });

  // =========================================================================
  // ACT IV · 俄罗斯舞曲：沙俄火焰拱券彩釉立面 + 霍赫洛马描金宫廷台面 + 红金节日三角彩旗
  // =========================================================================
  const russianDeck = ctex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, w * 0.72);
    gr.addColorStop(0, '#fcf1d8'); gr.addColorStop(0.58, '#f0d29c'); gr.addColorStop(1, '#d9a462');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // 俄式绯红与松石绿镶边地毯纹
    g.strokeStyle = '#a22926'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24);
    g.strokeStyle = '#e9c36a'; g.lineWidth = 3; g.strokeRect(22, 22, w - 44, h - 44);
    g.strokeStyle = '#2d756f'; g.lineWidth = 4; g.strokeRect(30, 30, w - 60, h - 60);
    // 中央八芒星宫廷拼花
    g.fillStyle = 'rgba(176, 52, 42, 0.20)';
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, r = i % 2 === 0 ? 74 : 34;
      const x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(202, 146, 52, 0.55)'; g.lineWidth = 2; g.stroke();
    paintPaperGrain(g, w, h, 401, 420, 0.06);
  });

  const russianOctTop = ctex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.5);
    gr.addColorStop(0, '#c83a30'); gr.addColorStop(0.68, '#9e2625'); gr.addColorStop(0.88, '#2b6f69'); gr.addColorStop(0.95, '#eab95c'); gr.addColorStop(1, '#8c201e');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(244,208,122,0.52)'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(w / 2, h / 2, w * 0.43, 0, Math.PI * 2); g.stroke();
    paintPaperGrain(g, w, h, 405, 340, 0.06);
  });

  function makeRussianWall(bgTop, bgBot, accent, seed) {
    return ctex(512, 192, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, bgTop); gr.addColorStop(1, bgBot);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ebc46a'; g.fillRect(0, 5, w, 7); g.fillRect(0, h - 12, w, 7);
      // 俄式圣瓦西里洋葱头火焰拱券（Kokoshnik Arches）
      const n = 5, sw = w / n;
      for (let i = 0; i < n; i++) {
        const x = i * sw, cx = x + sw / 2;
        g.fillStyle = accent;
        g.beginPath();
        g.moveTo(x + 10, h - 16); g.lineTo(x + 10, 74);
        g.quadraticCurveTo(x + 14, 34, cx, 22);
        g.quadraticCurveTo(x + sw - 14, 34, x + sw - 10, 74);
        g.lineTo(x + sw - 10, h - 16);
        g.closePath(); g.fill();
        g.strokeStyle = '#f2cf7c'; g.lineWidth = 4; g.stroke();
        // 拱内描金花卉菱心
        g.fillStyle = '#f5d484';
        g.beginPath();
        g.moveTo(cx, 64); g.lineTo(cx + 16, 98); g.lineTo(cx, 132); g.lineTo(cx - 16, 98);
        g.closePath(); g.fill();
        g.fillStyle = bgTop;
        g.beginPath(); g.arc(cx, 98, 6, 0, Math.PI * 2); g.fill();
      }
      paintPaperGrain(g, w, h, seed, 340, 0.06);
    });
  }

  const russianRedWall = makeRussianWall('#a92d29', '#731918', '#2a6f6a', 402);
  const russianTealWall = makeRussianWall('#2c7670', '#1c504d', '#9e2a27', 403);

  // 俄式红金彩条灯柱贴图
  const russianPole = setTile(ctex(64, 256, (g, w, h) => {
    g.fillStyle = '#9e2625'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ecc56a'; g.lineWidth = 10;
    for (let y = -w; y < h + w; y += 36) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + w); g.stroke();
    }
    paintPaperGrain(g, w, h, 404, 120, 0.05);
  }), 1, 2);

  // 俄式灯串下方垂挂的红金松石绿三角节庆彩旗（单面 alphaTest）
  const russianPennants = ctex(512, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cols = ['#b8302b', '#2e7c75', '#e4b759'];
    const n = 7, sw = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * sw, cx = x + sw / 2;
      g.fillStyle = cols[i % 3];
      g.beginPath(); g.moveTo(x + 4, 4); g.lineTo(x + sw - 4, 4); g.lineTo(cx, h - 18); g.closePath(); g.fill();
      g.strokeStyle = '#f5d482'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#fae09e'; g.beginPath(); g.arc(cx, h - 14, 5, 0, Math.PI * 2); g.fill();
    }
  });

  // =========================================================================
  // 典藏书本实体工艺纹理 + 四幕微缩水彩折纸道具纹理（丝绸书签 / 烫金千层书边 / 乐谱 / 雪松 / 玫瑰束 / 礼盒 / 俄式套娃）
  // =========================================================================
  // 1. 古董烫金千层书页切口（精细纸层水平暗纹 + 暖金刷边光泽！）
  const pageEdgeTex = setTile(ctex(256, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#f3e5c5'); gr.addColorStop(0.5, '#e8d4ab'); gr.addColorStop(1, '#d6bc8b');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      g.fillStyle = y % 6 === 0 ? 'rgba(135, 92, 42, 0.24)' : 'rgba(255, 248, 224, 0.34)';
      g.fillRect(0, y, w, 1.4);
    }
    // 中段古典刷金切口柔光带
    const gilt = g.createLinearGradient(0, 0, w, 0);
    gilt.addColorStop(0, 'rgba(220,175,78,0.16)');
    gilt.addColorStop(0.5, 'rgba(246,214,126,0.34)');
    gilt.addColorStop(1, 'rgba(220,175,78,0.16)');
    g.fillStyle = gilt; g.fillRect(0, 0, w, h);
  }), 2, 1);

  // 2. 酒红镶金丝绸书签带
  const ribbonTex = ctex(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#6a151e'); gr.addColorStop(0.5, '#9d2330'); gr.addColorStop(1, '#6a151e');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e7c16c'; g.fillRect(6, 0, 4, h); g.fillRect(w - 10, 0, 4, h);
    g.strokeStyle = 'rgba(250,224,154,0.45)'; g.lineWidth = 1.5; g.setLineDash([5, 5]);
    g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    g.setLineDash([]);
  });

  // 3. 复古钟表刻度铜铭牌（围绕黄铜发条锁孔）
  const clockDialTex = ctex(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(64, 64, 14, 64, 64, 62);
    gr.addColorStop(0, '#b58438'); gr.addColorStop(0.65, '#e8c46d'); gr.addColorStop(1, '#9d6e29');
    g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#5c3816'; g.lineWidth = 3;
    g.beginPath(); g.arc(64, 64, 54, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.beginPath();
      g.moveTo(64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40);
      g.lineTo(64 + Math.cos(a) * 51, 64 + Math.sin(a) * 51);
      g.stroke();
    }
  });

  // 4. 迷你古典五线谱乐谱页（乐谱架用）
  const sheetMusicTex = ctex(128, 96, (g, w, h) => {
    g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c8a66e'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
    g.strokeStyle = 'rgba(92,62,38,0.45)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w / 2, h - 6); g.stroke();
    for (const side of [10, w / 2 + 6]) {
      for (let st = 0; st < 3; st++) {
        const y0 = 16 + st * 24;
        for (let ln = 0; ln < 5; ln++) {
          g.beginPath(); g.moveTo(side, y0 + ln * 3); g.lineTo(side + 46, y0 + ln * 3); g.stroke();
        }
        g.fillStyle = '#4e3120';
        for (let k = 0; k < 5; k++) {
          const nx = side + 6 + k * 9, ny = y0 + ((k * 3 + st * 2) % 5) * 3;
          g.beginPath(); g.ellipse(nx, ny, 2.2, 1.5, -0.3, 0, Math.PI * 2); g.fill();
          g.fillRect(nx + 1.5, ny - 8, 0.9, 8);
        }
      }
    }
  });

  // 5. Act I 糖梅仙子：手绘水彩积雪迷你雪松丛（带棉纸暖白模切外缘，alphaTest！）
  const snowPineTex = ctex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const drawTree = (cx, botY, scale, col1, col2) => {
      // 暖白棉纸外廓底边
      g.fillStyle = '#faf3e4';
      for (let t = 0; t < 3; t++) {
        const tw = (48 - t * 10) * scale, th = 50 * scale, y = botY - t * 34 * scale;
        g.beginPath(); g.moveTo(cx, y - th - 8); g.lineTo(cx + tw + 7, y + 5); g.lineTo(cx - tw - 7, y + 5); g.closePath(); g.fill();
      }
      // 树干
      g.fillStyle = '#6c452e'; g.fillRect(cx - 7 * scale, botY - 8 * scale, 14 * scale, 18 * scale);
      // 三层水彩松针与奶油积雪尖
      for (let t = 0; t < 3; t++) {
        const tw = (46 - t * 10) * scale, th = 48 * scale, y = botY - t * 34 * scale;
        const gr = g.createLinearGradient(cx, y - th, cx, y);
        gr.addColorStop(0, col2); gr.addColorStop(1, col1);
        g.fillStyle = gr;
        g.beginPath(); g.moveTo(cx, y - th); g.lineTo(cx + tw, y); g.lineTo(cx - tw, y); g.closePath(); g.fill();
        // 顶部柔和白雪帽
        g.fillStyle = '#f8f5ec';
        g.beginPath(); g.moveTo(cx, y - th); g.lineTo(cx + tw * 0.45, y - th * 0.48);
        g.quadraticCurveTo(cx, y - th * 0.34, cx - tw * 0.45, y - th * 0.48); g.closePath(); g.fill();
      }
      // 小金珠圣诞挂饰
      g.fillStyle = '#f2c96c';
      [[0, -0.78], [-0.26, -0.45], [0.24, -0.38], [-0.18, -0.15], [0.28, -0.12]].forEach(([dx, dy]) => {
        g.beginPath(); g.arc(cx + dx * 60 * scale, botY + dy * 110 * scale, 4.5 * scale, 0, Math.PI * 2); g.fill();
      });
    };
    drawTree(84, 232, 0.85, '#3b6456', '#5c8c78');
    drawTree(166, 236, 0.72, '#32584c', '#53806e');
    drawTree(128, 240, 1.05, '#3f6e5d', '#6b9d86');
    paintPaperGrain(g, w, h, 501, 220, 0.04);
  });

  // 6. Act II 花之圆舞曲：溢满白瓷花钵的手绘水彩玫瑰花簇（alphaTest）
  const roseBouquetTex = ctex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // 暖白棉纸微边框
    g.fillStyle = '#faf2e6';
    g.beginPath(); g.arc(128, 148, 86, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#537b58';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI * 0.1 + (i / 9) * (-Math.PI * 0.8);
      g.beginPath();
      g.ellipse(128 + Math.cos(a) * 62, 165 + Math.sin(a) * 58, 34, 15, a, 0, Math.PI * 2);
      g.fill();
    }
    drawRose(g, 88, 154, 26, '#e27f98', '#fbd2dc', '#58825e');
    drawRose(g, 168, 154, 26, '#e68da3', '#fde0e6', '#58825e');
    drawRose(g, 128, 114, 30, '#e993a8', '#fff0f3', '#618d67');
    drawRose(g, 108, 178, 22, '#f0b6a6', '#fff2ea', '#5c8762');
    drawRose(g, 150, 178, 22, '#dc7892', '#f9cdd8', '#5c8762');
    paintPaperGrain(g, w, h, 502, 200, 0.04);
  });

  // 7. Act III 进行曲：丝带圣诞礼盒包装贴图
  function makeGiftMat(baseCol, ribCol) {
    const t = ctex(128, 128, (g, w, h) => {
      g.fillStyle = baseCol; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,0.10)';
      for (let i = 0; i < w; i += 16) g.fillRect(i, 0, 5, h);
      g.fillStyle = ribCol;
      g.fillRect(w / 2 - 11, 0, 22, h); g.fillRect(0, h / 2 - 11, w, 22);
      g.strokeStyle = 'rgba(255,244,210,0.6)'; g.lineWidth = 2;
      g.strokeRect(w / 2 - 9, 0, 18, h); g.strokeRect(0, h / 2 - 9, w, 18);
      paintPaperGrain(g, w, h, 503, 140, 0.05);
    });
    return new THREE.MeshLambertMaterial({ map: t });
  }

  // 8. Act IV 俄罗斯舞曲：红金流苏宫廷阶梯长毯
  const stairRunnerTex = ctex(128, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#78181a'); gr.addColorStop(0.5, '#b62b2c'); gr.addColorStop(1, '#78181a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#eec86b'; g.fillRect(10, 0, 7, h); g.fillRect(w - 17, 0, 7, h);
    g.fillStyle = '#2d756f'; g.fillRect(20, 0, 5, h); g.fillRect(w - 25, 0, 5, h);
    g.strokeStyle = 'rgba(248,214,126,0.58)'; g.lineWidth = 2.5;
    for (let y = 24; y < h; y += 44) {
      g.beginPath(); g.moveTo(w / 2, y - 14); g.lineTo(w / 2 + 18, y); g.lineTo(w / 2, y + 14); g.lineTo(w / 2 - 18, y); g.closePath(); g.stroke();
    }
    paintPaperGrain(g, w, h, 504, 180, 0.05);
  });

  // 9. Act IV 俄罗斯舞曲：手绘水彩俄式套娃迷你纸偶（alphaTest！）
  const matryoshkaTex = ctex(192, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = 96;
    // 暖白棉纸外廓
    g.fillStyle = '#fbf3e4';
    g.beginPath(); g.ellipse(cx, 168, 62, 74, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx, 88, 46, 0, Math.PI * 2); g.fill();
    // 绯红头巾与裙身
    g.fillStyle = '#b42b29';
    g.beginPath(); g.ellipse(cx, 170, 54, 66, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx, 88, 39, 0, Math.PI * 2); g.fill();
    // 金色描边围裙 + 俄式蓝绿小花
    g.fillStyle = '#2d7872';
    g.beginPath(); g.ellipse(cx, 176, 36, 46, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f2cc70'; g.lineWidth = 4; g.stroke();
    drawRose(g, cx, 176, 15, '#e85b52', '#f7cf78', '#4d9876');
    // 奶油圆脸 + 红晕微笑
    g.fillStyle = '#fce5cc'; g.beginPath(); g.arc(cx, 88, 24, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5a2d1c';
    g.beginPath(); g.arc(cx - 8, 86, 2.8, 0, Math.PI * 2); g.arc(cx + 8, 86, 2.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(224,104,104,0.48)';
    g.beginPath(); g.arc(cx - 14, 92, 4.5, 0, Math.PI * 2); g.arc(cx + 14, 92, 4.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#b43d3d'; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, 93, 5.5, 0.2, Math.PI - 0.2); g.stroke();
    // 顶部金饰花纹
    g.fillStyle = '#f2cc70'; g.beginPath(); g.arc(cx, 57, 6, 0, Math.PI * 2); g.fill();
    paintPaperGrain(g, w, h, 505, 160, 0.04);
  });

  // 10. 书桌冬夜油画水彩冬青冷杉枝束（柔和叠层冬青叶 + 丰盈松针 + 釉光红浆果，告别生硬鱼骨！）
  const pineSprigTex = ctex(256, 160, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // 底层柔焦丰盈松针簇
    let s = 617;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 64; i++) {
      const t = i / 63;
      const bx = 26 + t * 204, by = 84 + Math.sin(t * 4) * 8;
      const side = i % 2 ? 1 : -1;
      const ang = side * (0.55 + rnd() * 0.65);
      const len = 26 + rnd() * 26;
      g.strokeStyle = i % 3 === 0 ? '#1d3c2b' : i % 3 === 1 ? '#2d553d' : '#427051';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(bx, by);
      g.quadraticCurveTo(bx + Math.cos(ang) * len * 0.5, by + Math.sin(ang) * len * 0.5 - 3, bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
      g.stroke();
    }
    // 4 片水彩丰满圣诞冬青叶（深绿渐变 + 浅绿叶脉）
    const drawHolly = (x, y, ang, sc) => {
      g.save(); g.translate(x, y); g.rotate(ang); g.scale(sc, sc);
      const gr = g.createLinearGradient(-28, 0, 28, 0);
      gr.addColorStop(0, '#1f4931'); gr.addColorStop(0.55, '#336a48'); gr.addColorStop(1, '#4c845b');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(-28, 0);
      g.quadraticCurveTo(-14, -18, 0, -14); g.quadraticCurveTo(16, -20, 30, 0);
      g.quadraticCurveTo(16, 20, 0, 14); g.quadraticCurveTo(-14, 18, -28, 0);
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(210, 232, 185, 0.36)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(-24, 0); g.lineTo(24, 0); g.stroke();
      g.restore();
    };
    drawHolly(92, 64, -0.55, 1.05);
    drawHolly(152, 96, 0.42, 0.96);
    drawHolly(168, 62, -0.28, 0.92);
    drawHolly(104, 100, 0.65, 0.85);
    // 中心丰润红浆果簇（带暖白高光点）
    [[122, 76, 8], [134, 84, 7.5], [116, 88, 7], [132, 70, 6.5], [142, 78, 6]].forEach(([bx, by, br]) => {
      const gr = g.createRadialGradient(bx - 2, by - 2, 1, bx, by, br);
      gr.addColorStop(0, '#ee5852'); gr.addColorStop(0.55, '#b62024'); gr.addColorStop(1, '#681014');
      g.fillStyle = gr; g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,245,235,0.72)'; g.beginPath(); g.arc(bx - br * 0.32, by - br * 0.32, br * 0.24, 0, Math.PI * 2); g.fill();
    });
  });

  // 11. 复古暖蜡柱体（带自然融蜡垂滴与烛芯处暖橘透光渐变，彻底告别素白塑料感！）
  const candleWaxTex = ctex(128, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#ffdf9e');
    gr.addColorStop(0.24, '#f5c782');
    gr.addColorStop(0.55, '#e8cfa6');
    gr.addColorStop(1, '#c8a87e');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // 几道柔和乳白融蜡垂滴
    g.fillStyle = 'rgba(255, 246, 224, 0.46)';
    [[22, 54], [52, 82], [84, 44], [108, 68]].forEach(([x, len]) => {
      g.beginPath(); g.roundRect(x, 0, 12, len, 6); g.fill();
    });
    paintPaperGrain(g, w, h, 506, 160, 0.05);
  });

  // 12. 真实暖橘烛火泪滴贴图（外橘红 + 中明黄 + 芯暖白，柔和发光！）
  const flameTex = ctex(128, 192, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const out = g.createRadialGradient(64, 124, 6, 64, 108, 62);
    out.addColorStop(0, 'rgba(255, 248, 200, 1)');
    out.addColorStop(0.35, 'rgba(255, 192, 82, 0.92)');
    out.addColorStop(0.7, 'rgba(232, 108, 34, 0.42)');
    out.addColorStop(1, 'rgba(210, 80, 20, 0)');
    g.fillStyle = out;
    g.beginPath();
    g.moveTo(64, 16);
    g.bezierCurveTo(108, 86, 104, 168, 64, 174);
    g.bezierCurveTo(24, 168, 20, 86, 64, 16);
    g.closePath(); g.fill();
  });

  // =========================================================================
  // 导出共享材质库（全部 MeshLambert / MeshPhong，极低 GPU 负担！）
  // =========================================================================
  return {
    // Book & Desk Craft
    pageEdgeMat: new THREE.MeshLambertMaterial({ map: pageEdgeTex }),
    ribbonMat: new THREE.MeshPhongMaterial({ map: ribbonTex, shininess: 35, specular: '#e59a8c', side: THREE.DoubleSide }),
    clockDialMat: new THREE.MeshPhongMaterial({ map: clockDialTex, shininess: 85, specular: '#fff0c8' }),
    sheetMusicMat: new THREE.MeshLambertMaterial({ map: sheetMusicTex, side: THREE.DoubleSide }),
    pineSprigMat: new THREE.MeshLambertMaterial({ map: pineSprigTex, alphaTest: 0.38, side: THREE.DoubleSide }),
    candleWaxMat: new THREE.MeshLambertMaterial({ map: candleWaxTex, emissive: '#6e3b10', emissiveIntensity: 0.35 }),
    flameTex,
    // Act I
    snowDeckMat: new THREE.MeshLambertMaterial({ map: snowDeck }),
    snowSideMat: new THREE.MeshLambertMaterial({ map: snowSide }),
    snowScallopMat: new THREE.MeshLambertMaterial({ map: snowScallop, alphaTest: 0.4, side: THREE.DoubleSide }),
    snowPineMat: new THREE.MeshLambertMaterial({ map: snowPineTex, alphaTest: 0.42, side: THREE.DoubleSide }),
    // Act II
    roseDeckMat: new THREE.MeshLambertMaterial({ map: roseDeck }),
    rosePlinthMat: new THREE.MeshLambertMaterial({ map: rosePlinthTop }),
    rosePlinthSideMat: new THREE.MeshLambertMaterial({ map: rosePlinthSide }),
    roseSideMat: new THREE.MeshLambertMaterial({ map: roseSide }),
    roseArcadeMat: new THREE.MeshLambertMaterial({ map: roseArcade, alphaTest: 0.42, side: THREE.DoubleSide }),
    roseValanceMat: new THREE.MeshLambertMaterial({ map: roseValance, alphaTest: 0.4, side: THREE.DoubleSide }),
    roseRailMat: new THREE.MeshLambertMaterial({ map: roseRail, alphaTest: 0.42, side: THREE.DoubleSide }),
    roseBouquetMat: new THREE.MeshLambertMaterial({ map: roseBouquetTex, alphaTest: 0.42, side: THREE.DoubleSide }),
    paperCardMat: new THREE.MeshLambertMaterial({ map: paperCardTex }),
    paperGoldMat: new THREE.MeshPhongMaterial({ map: paperGoldTex, shininess: 6, specular: '#8e7a52' }),
    paperSlotMat: new THREE.MeshLambertMaterial({ map: paperSlotTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    // Act III
    operaHeaderMat: new THREE.MeshLambertMaterial({ map: operaHeader }),
    operaValanceMat: new THREE.MeshLambertMaterial({ map: operaValance, alphaTest: 0.4, side: THREE.DoubleSide }),
    operaPillarMat: new THREE.MeshLambertMaterial({ map: operaPillar }),
    operaApronMat: new THREE.MeshLambertMaterial({ map: operaApron }),
    operaPitWoodMat: new THREE.MeshLambertMaterial({ map: operaPitWood }),
    operaStageTopMat: new THREE.MeshLambertMaterial({ map: operaStageTop }),
    giftRedMat: makeGiftMat('#a82528', '#e9c468'),
    giftGreenMat: makeGiftMat('#2f6448', '#d43a36'),
    giftIvoryMat: makeGiftMat('#f6ebd4', '#b0282c'),
    // Act IV
    russianDeckMat: new THREE.MeshLambertMaterial({ map: russianDeck }),
    russianOctMat: new THREE.MeshLambertMaterial({ map: russianOctTop }),
    russianRedWallMat: new THREE.MeshLambertMaterial({ map: russianRedWall }),
    russianTealWallMat: new THREE.MeshLambertMaterial({ map: russianTealWall }),
    russianPoleMat: new THREE.MeshLambertMaterial({ map: russianPole }),
    russianPennantMat: new THREE.MeshLambertMaterial({ map: russianPennants, alphaTest: 0.4, side: THREE.DoubleSide }),
    stairRunnerMat: new THREE.MeshLambertMaterial({ map: stairRunnerTex }),
    matryoshkaMat: new THREE.MeshLambertMaterial({ map: matryoshkaTex, alphaTest: 0.42, side: THREE.DoubleSide }),
  };
}
