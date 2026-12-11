// 圣诞立体绘本 · 主交互与镜头总控（180° 开书 / 翻页换幕 / 9 动物物理互动 / 背面手写彩蛋 / 3:4 明信片留念）
import { THREE, TRACKS, MUSICIANS, EXTRAS, trackById, createStage } from './engine.js';
import { buildStorybook } from './book.js';
import { StorybookAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const qs = new URLSearchParams(location.search);

let curTrack = trackById(qs.get('track') || 'sugarplum');
let opened = qs.get('open') === '1';
let camMode = qs.get('cam') || (opened ? 'far' : 'closed');
let flippedBack = qs.get('back') === '1';
let paused = false;
let soloId = null;
const active = Object.fromEntries(MUSICIANS.map((m) => [m.id, true]));
const speeds = [0.85, 1.0, 1.18];
const speedLabels = ['0.85× 慵懒八音盒', '1.0× 标准合奏', '1.18× 欢快加速'];
let speedIdx = 1;

// ---------------------------------------------------------------------------
// 并行预加载 manifest.json 与 14 张高清手绘水彩纹理
// ---------------------------------------------------------------------------
async function loadAssets() {
  const manifest = await fetch('./assets/manifest.json').then((r) => r.json());
  const loader = new THREE.TextureLoader();
  const loadTex = (url) => new Promise((res, rej) => {
    loader.load(url, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      res(t);
    }, undefined, rej);
  });
  const ids = Object.keys(manifest);
  const [coverTex, ...texList] = await Promise.all([
    loadTex('./assets/cover.jpg'),
    ...ids.map((id) => loadTex(`./assets/cutouts/${id}.webp`)),
  ]);
  const textures = {};
  ids.forEach((id, i) => { textures[id] = texList[i]; });
  return { manifest, textures, coverTex };
}

const stage = createStage($('c'), curTrack);
const assets = await loadAssets();

let beatEnergy = 0;
const avNodes = {};
const audio = new StorybookAudio((id, vel) => {
  book.band[id]?.pulse(vel);
  beatEnergy = Math.min(1, beatEnergy + vel * 0.32);
  const el = avNodes[id];
  if (el) {
    el.classList.add('hit');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('hit'), 130);
  }
});
audio.setTrack(curTrack.id);

const book = buildStorybook(stage.scene, assets, curTrack, (ev) => {
  if (ev === 'shadow') stage.dirtyShadow();
  else if (ev === 'fold') {
    if (opened) audio.playPaperFold(false);
    stage.dirtyShadow(4200);
  } else if (ev === 'sweep') {
    if (opened) audio.playPageTurn();
  } else if (ev === 'swap') {
    stage.setTrackTheme(curTrack);
    audio.setTrack(curTrack.id);
    plaqueSwapPending = false;
    updateSongPlaque(curTrack, true);
    if (opened) setCam('far');
    stage.dirtyShadow(2600);
  } else if (ev === 'pop' || ev === 'open_unfold') {
    if (opened) audio.playPaperFold(true);
    stage.dirtyShadow(2200);
  }
});

book.setOpened(opened ? 1 : 0, true);
book.setTrack(curTrack, false);
stage.setTrackTheme(curTrack, true);

// ---------------------------------------------------------------------------
// 镜头系统（3:4 竖屏小红书与桌面横屏自适应 + Solo 正/背面手写彩蛋切换！）
// ---------------------------------------------------------------------------
const portrait = () => innerWidth / innerHeight < 0.96;
const vTmp = new THREE.Vector3();

function getCam(mode) {
  if (!opened || mode === 'closed') {
    return portrait()
      ? { dist: 15.6, az: -6, el: 50, tx: 0, ty: 0.2, tz: 0.25 }
      : { dist: 12.6, az: -8, el: 44, tx: 0, ty: 0.2, tz: 0.15 };
  }
  if (mode === 'far') {
    const camByTrack = {
      sugarplum: { az:  0, el: 27, tyP: 1.48, tyD: 1.56, dD: 14.8 },
      flowers:   { az: -5, el: 24, tyP: 1.72, tyD: 1.78, dD: 14.8 },
      march:     { az:  0, el: 21, tyP: 1.98, tyD: 2.08, dD: 16.0 }, // 完整揽尽前排乐池、皇家红幕门楣与顶金球！
      trepak:    { az:  5, el: 26, tyP: 1.70, tyD: 1.76, dD: 14.8 },
    }[curTrack.id] || { az: 0, el: 26, tyP: 1.50, tyD: 1.56, dD: 14.8 };
    if (portrait()) {
      const asp = Math.max(0.56, innerWidth / innerHeight);
      const distP = Math.max(25.2, 22.0 / asp);
      return { dist: distP, az: camByTrack.az, el: camByTrack.el, tx: 0.38, ty: camByTrack.tyP, tz: 0.20 };
    }
    return { dist: camByTrack.dD, az: camByTrack.az, el: camByTrack.el, tx: 0.10, ty: camByTrack.tyD, tz: 0.18 };
  }
  if (mode === 'dance') {
    return portrait()
      ? { dist: 8.6, az: 6, el: 26, tx: 0, ty: 0.95, tz: 1.05 }
      : { dist: 7.2, az: 8, el: 24, tx: 0, ty: 0.95, tz: 1.05 };
  }
  if (book.band[mode]) {
    const b = book.band[mode];
    b.holder.getWorldPosition(vTmp);
    const baseAz = THREE.MathUtils.radToDeg(b.baseRy);
    const az = flippedBack ? baseAz + 180 : baseAz;
    return {
      dist: portrait() ? 6.6 : 5.6,
      az,
      el: flippedBack ? 18 : 20,
      tx: vTmp.x,
      ty: vTmp.y + b.height * 0.50,
      tz: vTmp.z,
    };
  }
  return getCam('far');
}

function setCam(mode, instant = false) {
  camMode = mode;
  soloId = book.band[mode] ? mode : null;
  if (!soloId) flippedBack = false;
  audio.setSolo(soloId);
  stage.go(getCam(mode), instant);
  syncUI();
}
addEventListener('resize', () => stage.go(getCam(camMode), true));

// ---------------------------------------------------------------------------
// 极简提示与界面状态同步
// ---------------------------------------------------------------------------
let whisperTimer = null;
function whisper(msg, sticky = false) {
  const el = $('whisper');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(whisperTimer);
  if (!sticky) {
    whisperTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }
}

let lightsOn = true;
let plaqueSwapPending = false;
let plaqueTimer = null;

function setPlaqueTrack(tr) {
  const el = $('songPlaque');
  if (!el || !tr) return;
  el.dataset.track = tr.id;
  $('spEyebrow').textContent = `ACT ${tr.num} · 柴可夫斯基《胡桃夹子》`;
  $('spZh').textContent = tr.zh;
  $('spSub').textContent = tr.en;
}

function updateSongPlaque(tr, animate = false) {
  const el = $('songPlaque');
  if (!el || !tr) return;
  if (plaqueTimer) { clearTimeout(plaqueTimer); plaqueTimer = null; }
  if (!animate || el.dataset.track === tr.id) {
    el.classList.remove('switching');
    setPlaqueTrack(tr);
    return;
  }
  el.classList.add('switching');
  plaqueTimer = setTimeout(() => {
    setPlaqueTrack(tr);
    el.classList.remove('switching');
    plaqueTimer = null;
  }, 210);
}

function syncLightBtn() {
  const btn = $('lightBtn');
  if (!btn) return;
  btn.textContent = lightsOn ? '关灯' : '开灯';
  btn.classList.toggle('is-off', !lightsOn);
  btn.title = lightsOn ? '推回纸拉舌 · 切换静谧冬夜微光 (L)' : '拉出纸拉舌 · 点亮暖金满灯 (L)';
}

function toggleLights() {
  lightsOn = book.togglePullTab();
  stage.setFestiveBoost(lightsOn ? 1.0 : 0.0);
  audio.playPullTab();
  syncLightBtn();
  whisper(lightsOn ? '纸拉舌已拉出 · 暖金满灯与冬夜雪花亮起' : '纸拉舌已推回 · 切换静谧冬夜月光');
  return lightsOn;
}

function setAboutOpen(show) {
  $('about').classList.toggle('show', show);
  document.body.classList.toggle('about-open', show);
}

function setPostcardOpen(show) {
  $('postcard').classList.toggle('show', show);
  document.body.classList.toggle('postcard-open', show);
}

function syncUI() {
  document.body.classList.toggle('closed', !opened);
  document.body.classList.toggle('solo-mode', !!soloId);

  $('chapLabel').textContent = `${curTrack.num} · ${curTrack.zh}`;
  if (!plaqueSwapPending) updateSongPlaque(curTrack, false);
  syncLightBtn();
  document.querySelectorAll('#chapDots button').forEach((b) => {
    b.classList.toggle('on', b.dataset.id === curTrack.id);
  });

  MUSICIANS.forEach((m) => {
    const el = avNodes[m.id];
    el.classList.toggle('off', !active[m.id]);
    el.classList.toggle('solo', soloId === m.id);
  });

  $('flipBtn').textContent = flippedBack ? '↺ 翻回正面' : '↺ 翻看背面彩蛋';

  const allMuted = !Object.values(active).some(Boolean);
  if (opened && allMuted) whisper('小动物们全在摸鱼 · 点猫头鹰指挥叫醒大家', true);
  else if (opened && paused) whisper('已暂停 · 点猫头鹰指挥或按空格继续', true);
}

// ---------------------------------------------------------------------------
// 核心动作：翻开绘本 / 翻页换曲 / 乐手开关 / 翻看背面 / 圣诞明信片留念
// ---------------------------------------------------------------------------
function openBook() {
  if (opened) return;
  opened = true;
  paused = false;
  audio.ensure();
  audio.playPageTurn();
  stage.dirtyShadow(3400);
  book.setOpened(1);
  setCam('far');
  setTimeout(() => {
    if (!paused) audio.start();
    stage.dirtyShadow(1800);
  }, 1180);
  whisper('轻戳小动物开关声部 · 双击看特写与背面彩蛋 · 点右下折角翻页');
  syncUI();
}

function selectTrack(tr, withPageTurn = true) {
  if (tr === curTrack && opened) return;
  curTrack = tr;
  if (withPageTurn && opened) {
    plaqueSwapPending = true;
    stage.dirtyShadow(4400);
    book.setTrack(tr, true);
  } else {
    plaqueSwapPending = false;
    stage.setTrackTheme(tr);
    book.setTrack(tr, false);
    audio.setTrack(tr.id);
    stage.dirtyShadow();
  }
  syncUI();
  if (opened) whisper(`第 ${tr.num} 幕 · ${tr.zh}（${tr.styleName}）`);
}

function nextTrack() {
  const idx = TRACKS.findIndex((t) => t.id === curTrack.id);
  selectTrack(TRACKS[(idx + 1) % TRACKS.length], true);
}

function toggleMusician(id) {
  active[id] = !active[id];
  audio.setMute(id, !active[id]);
  book.band[id]?.poke(active[id] ? 1.2 : -0.8);
  book.band[id]?.chime(active[id]);
  if (active[id]) {
    audio.playWakeNote(id);
    const m = MUSICIANS.find((x) => x.id === id);
    whisper(`${m.zh}归队 · ${m.inst}响起`);
  } else {
    const m = MUSICIANS.find((x) => x.id === id);
    whisper(`${m.zh}靠着书页摸鱼休息啦`);
  }
  syncUI();
}

function enterSolo(id) {
  if (!active[id]) { active[id] = true; audio.setMute(id, false); }
  flippedBack = false;
  setCam(camMode === id ? 'far' : id);
  if (soloId) {
    const m = MUSICIANS.find((x) => x.id === id);
    whisper(`Solo 特写：${m.zh} · 拖动或点「翻看背面彩蛋」`);
  }
}

// ---------------------------------------------------------------------------
// 构建极简 UI（章节圆点 + 5 枚真实水彩小圆章 + 明信片留念）
// ---------------------------------------------------------------------------
TRACKS.forEach((tr) => {
  const b = document.createElement('button');
  b.dataset.id = tr.id;
  b.title = tr.zh;
  b.textContent = tr.num;
  b.onclick = () => { if (!opened) openBook(); selectTrack(tr, true); };
  $('chapDots').appendChild(b);
});

MUSICIANS.forEach((m) => {
  const b = document.createElement('button');
  b.className = 'med';
  b.style.setProperty('--c', m.acc);
  b.innerHTML = `<span class="ring"><img src="./assets/avatars/${m.id}.jpg" alt="${m.zh}"><i class="zz">zZ</i></span><b>${m.zh}</b><small>${m.inst}</small>`;
  let clickT = null;
  b.onclick = () => {
    if (!opened) { openBook(); return; }
    if (clickT) {
      clearTimeout(clickT); clickT = null;
      enterSolo(m.id);
    } else {
      clickT = setTimeout(() => { clickT = null; toggleMusician(m.id); }, 215);
    }
  };
  $('medallions').appendChild(b);
  avNodes[m.id] = b;
});

$('openBtn').onclick = openBook;
$('flipBtn').onclick = () => {
  if (!soloId) return;
  flippedBack = !flippedBack;
  audio.playPageTurn();
  stage.go(getCam(soloId));
  syncUI();
};
$('backBtn').onclick = () => setCam('far');

$('aboutBtn').onclick = () => setAboutOpen(true);
$('about').onclick = (e) => { if (e.target === $('about')) setAboutOpen(false); };

// 一键生成 3:4 复古圣诞明信片（含现场 3D 渲染画幅 + 邮票花框 + 手写曲名日期）
function makePostcard() {
  stage.renderNow();
  const src = $('c');
  const cw = 900, ch = 1200;
  const cv = document.createElement('canvas');
  cv.width = cw; cv.height = ch;
  const g = cv.getContext('2d');

  // 复古奶油厚棉卡纸底
  g.fillStyle = '#f8f0df';
  g.fillRect(0, 0, cw, ch);
  g.strokeStyle = '#cda355'; g.lineWidth = 4; g.strokeRect(26, 26, cw - 52, ch - 52);
  g.strokeStyle = 'rgba(205,163,85,0.45)'; g.lineWidth = 1.5; g.strokeRect(36, 36, cw - 72, ch - 72);

  // 居中裁切 3D 实时画幅到上 78% 明信片窗口
  const pw = cw - 104, ph = 856;
  const sAsp = src.width / src.height, dAsp = pw / ph;
  let sx = 0, sy = 0, sw = src.width, sh = src.height;
  if (sAsp > dAsp) { sw = sh * dAsp; sx = (src.width - sw) / 2; }
  else { sh = sw / dAsp; sy = (src.height - sh) / 2; }
  g.drawImage(src, sx, sy, sw, sh, 52, 54, pw, ph);
  g.strokeStyle = '#d3b270'; g.lineWidth = 2; g.strokeRect(52, 54, pw, ph);

  // 左下复古曲目手写落款
  g.fillStyle = '#4a2822';
  g.font = '700 40px "Songti SC", "Noto Serif SC", serif';
  g.fillText(`胡桃夹子 · ${curTrack.zh}`, 60, 985);
  g.fillStyle = '#8b6852';
  g.font = 'italic 22px Georgia, serif';
  g.fillText(`${curTrack.en}  —  P. I. Tchaikovsky`, 60, 1028);
  const d = new Date();
  const dateStr = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  g.fillStyle = '#a07d60';
  g.font = '19px "Songti SC", serif';
  g.fillText(`圣诞立体绘本留念  ·  ${dateStr}`, 60, 1090);

  // 右下复古锯齿圣诞小邮票
  const stX = cw - 186, stY = 955, stW = 122, stH = 148;
  g.fillStyle = '#8e2428';
  g.fillRect(stX, stY, stW, stH);
  g.strokeStyle = '#f8f0df'; g.lineWidth = 4; g.setLineDash([6, 6]);
  g.strokeRect(stX, stY, stW, stH);
  g.setLineDash([]);
  g.strokeStyle = '#edd089'; g.lineWidth = 1.6;
  g.strokeRect(stX + 10, stY + 10, stW - 20, stH - 20);
  g.fillStyle = '#fae5b2'; g.textAlign = 'center';
  g.font = '700 15px Georgia, serif'; g.fillText('CHRISTMAS', stX + stW / 2, stY + 56);
  g.font = '28px serif'; g.fillText('✦', stX + stW / 2, stY + 92);
  g.font = '600 18px "Songti SC", serif'; g.fillText('圣诞乐团', stX + stW / 2, stY + 124);

  const url = cv.toDataURL('image/png');
  $('cardImg').src = url;
  $('cardDl').href = url;
  $('cardDl').download = `nutcracker-storybook-${curTrack.id}.png`;
  setPostcardOpen(true);
}
$('lightBtn').onclick = () => toggleLights();
$('cardBtn').onclick = makePostcard;
$('postcard').onclick = (e) => { if (e.target === $('postcard')) setPostcardOpen(false); };
$('cardClose').onclick = () => setPostcardOpen(false);

// ---------------------------------------------------------------------------
// 3D 场景直接交互（点封面开书 / 戳纸偶轻晃与开关 / 双击 Solo / 翻页折角 / 拉舌 / 铜发条）
// ---------------------------------------------------------------------------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
const pickMeshes = [];
book.root.traverse((o) => { if (o.isMesh && o.userData.pickId) pickMeshes.push(o); });

let downAt = null, lastPick = null, lastPickTime = 0, lastHoverId = null;

function rayPick(e) {
  ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, stage.camera);
  const hit = ray.intersectObjects(pickMeshes, false)[0];
  return hit ? hit.object.userData.pickId : null;
}

$('c').addEventListener('pointermove', (e) => {
  ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, stage.camera);

  if (opened) {
    // 追光温柔跟随鼠标掠过书页
    const pHit = ray.intersectObject(book.icePond, false)[0];
    if (pHit) book.aimSpotlight(pHit.point.x, pHit.point.z);
  }
  const hit = ray.intersectObjects(pickMeshes, false)[0];
  const id = hit ? hit.object.userData.pickId : null;
  $('c').style.cursor = id ? 'pointer' : '';
  book.setCurlHover(id === 'page_curl');

  // 划过纸偶时轻轻一晃逗它！
  if (opened && id && id !== lastHoverId) {
    if (book.band[id]) book.band[id].poke(0.42);
    else if (book.dancers[id]) book.dancers[id].poke();
    else if (id === 'owl') book.owl.poke();
  }
  lastHoverId = id;
});

$('c').addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
$('c').addEventListener('pointerup', (e) => {
  if (!downAt) return;
  const dx = e.clientX - downAt[0], dy = e.clientY - downAt[1];
  const dist = Math.hypot(dx, dy);
  downAt = null;

  // 闭书状态下向右滑或轻点即可翻开立体绘本！
  if (!opened) {
    if (dist < 10 || (dx < -45 && Math.abs(dy) < 60) || (dx > 45 && Math.abs(dy) < 60)) openBook();
    return;
  }
  if (dist > 8) return;

  const id = rayPick(e);
  if (!id) {
    if (soloId) setCam('far');
    return;
  }

  const now = performance.now();
  if (id === 'page_curl') {
    nextTrack();
  } else if (id === 'pull_tab') {
    toggleLights();
  } else if (id === 'wind_key') {
    speedIdx = (speedIdx + 1) % speeds.length;
    audio.setSpeed(speeds[speedIdx]);
    audio.playWindUp();
    book.windKey();
    whisper(`黄铜发条已上弦 · ${speedLabels[speedIdx]}`);
  } else if (book.band[id]) {
    if (lastPick === id && now - lastPickTime < 340) {
      enterSolo(id);
      lastPick = null;
    } else {
      toggleMusician(id);
      lastPick = id; lastPickTime = now;
    }
  } else if (book.dancers[id]) {
    book.dancers[id].triggerTrick();
    book.dancers[id].holder.getWorldPosition(vTmp);
    book.triggerRipple(vTmp.x, vTmp.z);
    audio.playSparkle();
    const nm = EXTRAS[id]?.zh || '芭蕾舞者';
    whisper(`${nm}触发芭蕾炫技 ✦`);
  } else if (id === 'owl') {
    book.owl.poke();
    audio.playBatonTap();
    const allMuted = !Object.values(active).some(Boolean);
    if (allMuted) {
      // 全员摸鱼时点猫头鹰：一键叫醒全团！
      MUSICIANS.forEach((m) => { active[m.id] = true; audio.setMute(m.id, false); book.band[m.id].poke(1.2); book.band[m.id].chime(true); });
      if (paused) { paused = false; audio.start(); }
      whisper('猫头鹰连敲谱架 · 全团小动物立刻归队合奏！');
    } else {
      paused = !paused;
      if (paused) audio.pause(); else audio.start();
      if (!paused) whisper('指挥棒起 · 继续演奏');
    }
    syncUI();
  }
});

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();

  if (e.key === 'Escape') {
    if ($('postcard').classList.contains('show')) setPostcardOpen(false);
    else if ($('about').classList.contains('show')) setAboutOpen(false);
    else if (document.body.classList.contains('clean')) document.body.classList.remove('clean');
    else if (camMode !== 'far' && opened) setCam('far');
    return;
  }
  if (k === 'h') {
    const clean = document.body.classList.toggle('clean');
    if (!clean) whisper('已恢复界面（按 H 再次进入净屏录屏）');
    return;
  }
  if (k === 'o' || e.key === 'Enter') {
    if (!opened) openBook();
    return;
  }
  if (e.key === ' ') {
    e.preventDefault();
    if (!opened) openBook();
    else {
      audio.playBatonTap();
      paused = !paused;
      if (paused) audio.pause(); else audio.start();
      syncUI();
    }
    return;
  }
  if (/^[1-4]$/.test(e.key)) {
    if (!opened) openBook();
    selectTrack(TRACKS[+e.key - 1], true);
    return;
  }
  if (e.key === 'ArrowRight' || k === 'n') {
    if (!opened) openBook(); else nextTrack();
    return;
  }
  if (k === 'w') {
    if (!opened) openBook();
    enterSolo('westie');
    return;
  }
  if (k === 'd') {
    if (!opened) openBook();
    setCam(camMode === 'dance' ? 'far' : 'dance');
    return;
  }
  if (k === 'f') {
    if (!opened) openBook();
    if (!soloId) enterSolo('westie');
    flippedBack = !flippedBack;
    audio.playPageTurn();
    stage.go(getCam(soloId));
    syncUI();
    return;
  }
  if (k === 'l' && opened) {
    toggleLights();
    return;
  }
  if (k === 'k') {
    speedIdx = (speedIdx + 1) % speeds.length;
    audio.setSpeed(speeds[speedIdx]);
    audio.playWindUp();
    book.windKey();
    whisper(`黄铜发条已上弦 · ${speedLabels[speedIdx]}`);
    return;
  }
  if (k === 'p') {
    if ($('postcard').classList.contains('show')) setPostcardOpen(false);
    else makePostcard();
  }
});

// ---------------------------------------------------------------------------
// 初始相机 & 60fps 主循环
// ---------------------------------------------------------------------------
setCam(camMode, true);
syncUI();

stage.onTick((dt, t) => {
  beatEnergy = Math.max(0, beatEnergy - dt * 2.8);
  const allMuted = !Object.values(active).some(Boolean);
  const running = opened && !paused;
  book.update(dt, t, stage.camera, {
    running,
    allMuted,
    activeMap: active,
    beatEnergy,
    speedMult: speeds[speedIdx],
  });
});

window.__dbg = { stage, book, audio, setCam, selectTrack, openBook, makePostcard, toggleMusician, enterSolo, toggleLights };
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
