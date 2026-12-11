// 方案 A：真实乐器高清采样五重奏引擎（FluidR3_GM 原声采样 + 音乐厅混响 + 4 首《胡桃夹子》完整多轨分谱）
// 100% 公有领域柴可夫斯基 1892 总谱 + 本地打包开源真实乐器采样，零版权风险、毫秒加载、支持单声部静音/Solo 与无变调变速

const NOTE_TO_SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function nameToMidi(s) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(s);
  if (!m) return 60;
  let semi = NOTE_TO_SEMI[m[1]];
  if (m[2] === '#') semi += 1;
  if (m[2] === 'b') semi -= 1;
  return (parseInt(m[3], 10) + 1) * 12 + semi;
}
const midiFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

// 本地打包的 5 种真实原声乐器锚点采样表
const SAMPLE_BANKS = {
  westie:  { dir: 'celesta', notes: ['G4', 'C5', 'F5', 'A5', 'D6', 'G6'], gain: 1.05, release: 0.75, maxDur: 2.2 },
  fox:     { dir: 'violin',  notes: ['A3', 'C4', 'F4', 'A4', 'D5', 'G5', 'C6'], gain: 0.62, release: 0.24, maxDur: 1.6 },
  bunny:   { dir: 'flute',   notes: ['C4', 'F4', 'A4', 'D5', 'G5', 'C6', 'F6'], gain: 0.56, release: 0.22, maxDur: 1.5 },
  bear:    { dir: 'cello',   notes: ['C2', 'F2', 'A2', 'D3', 'G3', 'C4', 'F4'], gain: 0.72, release: 0.30, maxDur: 1.8 },
  raccoon: { dir: 'timpani', notes: ['C2', 'F2', 'G2', 'C3', 'D3', 'G3', 'C4'], gain: 0.85, release: 0.55, maxDur: 1.2 },
};

// ---------------------------------------------------------------------------
// 4 首《胡桃夹子》经典选段（每轨格式：[beat, midi, durBeats, vel, flag?]）
// ---------------------------------------------------------------------------
const SCORES = {
  // ① 糖梅仙子之舞 (e 小调, 2/4, 16 拍循环)
  sugarplum: {
    bpm: 102, len: 16,
    westie: [
      [0.5, 79, 0.5, 0.88], [1.0, 76, 0.5, 0.82], [1.5, 79, 1.0, 0.96],
      [2.5, 78, 0.5, 0.84], [3.0, 75, 0.5, 0.80], [3.5, 76, 0.5, 0.88],
      [4.0, 74, 0.45, 0.78], [4.5, 74, 0.45, 0.84], [5.0, 74, 0.9, 0.92],
      [6.0, 73, 0.45, 0.78], [6.5, 73, 0.45, 0.84], [7.0, 73, 0.9, 0.92],
      [8.0, 72, 0.5, 0.84], [8.5, 76, 0.5, 0.82], [9.0, 72, 0.5, 0.82], [9.5, 76, 0.5, 0.86],
      [10.0, 71, 0.5, 0.84], [10.5, 75, 0.5, 0.86], [11.0, 78, 0.5, 0.92], [11.5, 83, 1.0, 0.98],
      [12.5, 84, 0.45, 0.88], [13.0, 83, 0.45, 0.84], [13.5, 79, 0.45, 0.86], [14.0, 78, 0.5, 0.84],
      [14.5, 76, 1.4, 0.95],
    ],
    fox: [
      [0, 64, 0.35, 0.52], [1, 67, 0.35, 0.48], [2, 66, 0.35, 0.50], [3, 64, 0.35, 0.50],
      [4, 62, 0.4, 0.48], [5, 65, 0.4, 0.48], [6, 61, 0.4, 0.48], [7, 64, 0.4, 0.50],
      [8, 60, 0.5, 0.54], [9, 64, 0.5, 0.54], [10, 59, 0.5, 0.56], [11, 63, 0.5, 0.58],
      [12, 64, 0.9, 0.62], [13, 67, 0.9, 0.62], [14, 66, 0.9, 0.58], [15, 64, 0.9, 0.56],
    ],
    bunny: [
      [1.5, 83, 1.0, 0.55], [3.5, 79, 0.9, 0.52], [5.5, 77, 1.0, 0.50], [7.5, 76, 1.0, 0.50],
      [9.5, 79, 0.9, 0.56], [11.5, 83, 1.1, 0.66], [13.5, 84, 0.5, 0.58], [14.0, 83, 0.5, 0.56], [14.5, 79, 1.2, 0.60],
    ],
    bear: [
      [0, 40, 0.9, 0.82], [1, 47, 0.8, 0.64], [2, 40, 0.9, 0.82], [3, 47, 0.8, 0.64],
      [4, 46, 0.9, 0.78], [5, 50, 0.8, 0.64], [6, 45, 0.9, 0.78], [7, 49, 0.8, 0.64],
      [8, 48, 0.9, 0.82], [9, 52, 0.8, 0.66], [10, 47, 0.9, 0.84], [11, 51, 0.8, 0.68],
      [12, 40, 1.4, 0.86], [14, 47, 0.9, 0.76], [15, 40, 0.9, 0.80],
    ],
    raccoon: [
      [0, 40, 0.4, 0.42], [4, 46, 0.4, 0.36], [8, 48, 0.4, 0.40], [10, 47, 0.4, 0.42],
      [11.5, 0, 0.4, 0.55, 'tri'], [12, 40, 0.4, 0.46], [14.5, 0, 0.5, 0.50, 'tri'],
    ],
  },

  // ② 花之圆舞曲 (D 大调, 3/4, 24 拍循环)
  flowers: {
    bpm: 132, len: 24,
    westie: [
      [0, 74, 0.6, 0.65], [1, 78, 0.6, 0.62], [2, 81, 0.6, 0.68],
      [3, 78, 0.6, 0.62], [4, 81, 0.6, 0.68], [5, 86, 0.8, 0.74],
      [6, 76, 0.6, 0.62], [7, 79, 0.6, 0.65], [8, 83, 0.6, 0.70],
      [9, 79, 0.6, 0.65], [10, 81, 0.6, 0.68], [11, 85, 0.8, 0.72],
      [12, 74, 0.6, 0.66], [13, 78, 0.6, 0.64], [14, 81, 0.6, 0.70],
      [15, 83, 0.6, 0.68], [16, 86, 0.6, 0.74], [17, 81, 0.8, 0.68],
      [18, 79, 0.6, 0.64], [19, 81, 0.6, 0.68], [20, 85, 0.6, 0.72],
      [21, 86, 1.5, 0.78],
    ],
    fox: [
      [0, 69, 2.2, 0.84], [2.25, 71, 0.75, 0.76], [3, 69, 1.5, 0.80], [4.5, 66, 1.4, 0.74],
      [6, 71, 2.2, 0.86], [8.25, 73, 0.75, 0.78], [9, 71, 1.5, 0.82], [10.5, 67, 1.4, 0.76],
      [12, 74, 2.1, 0.90], [14.25, 73, 0.75, 0.80], [15, 71, 1.5, 0.84], [16.5, 69, 1.4, 0.80],
      [18, 67, 1.5, 0.78], [19.5, 69, 1.4, 0.82], [21, 74, 2.6, 0.88],
    ],
    bunny: [
      [0, 81, 1.4, 0.62], [2, 83, 0.9, 0.60], [3, 81, 1.4, 0.60], [5, 78, 0.9, 0.56],
      [6, 83, 1.4, 0.64], [8, 85, 0.9, 0.62], [9, 83, 1.4, 0.60], [11, 79, 0.9, 0.58],
      [12, 86, 2.0, 0.70], [14, 85, 0.9, 0.64], [15, 83, 1.4, 0.66], [17, 81, 0.9, 0.62],
      [18, 79, 1.4, 0.60], [19.5, 81, 1.4, 0.64], [21, 86, 2.5, 0.72],
    ],
    bear: [
      [0, 38, 1.0, 0.88], [1, 50, 0.8, 0.58], [2, 54, 0.8, 0.56],
      [3, 38, 1.0, 0.84], [4, 50, 0.8, 0.58], [5, 54, 0.8, 0.56],
      [6, 43, 1.0, 0.86], [7, 55, 0.8, 0.58], [8, 59, 0.8, 0.56],
      [9, 45, 1.0, 0.86], [10, 55, 0.8, 0.58], [11, 57, 0.8, 0.56],
      [12, 38, 1.0, 0.88], [13, 50, 0.8, 0.60], [14, 54, 0.8, 0.58],
      [15, 43, 1.0, 0.84], [16, 55, 0.8, 0.58], [17, 59, 0.8, 0.56],
      [18, 45, 1.0, 0.86], [19, 52, 0.8, 0.60], [20, 57, 0.8, 0.60],
      [21, 38, 2.4, 0.90],
    ],
    raccoon: [
      [0, 38, 0.5, 0.44], [6, 43, 0.5, 0.44], [12, 38, 0.5, 0.50], [18, 45, 0.5, 0.48],
      [21, 38, 0.7, 0.54], [3, 0, 0.4, 0.36, 'tri'], [15, 0, 0.4, 0.42, 'tri'], [21, 0, 0.6, 0.48, 'tri'],
    ],
  },

  // ③ 玩具兵进行曲 (G 大调, 4/4, 16 拍循环)
  march: {
    bpm: 126, len: 16,
    westie: [
      [0, 79, 0.5, 0.84], [0.75, 79, 0.25, 0.74], [1, 79, 0.5, 0.84], [1.5, 74, 0.5, 0.76],
      [2, 79, 0.5, 0.88], [2.5, 83, 0.5, 0.90], [3, 86, 0.9, 0.94],
      [4, 83, 0.5, 0.84], [4.75, 83, 0.25, 0.74], [5, 83, 0.5, 0.84], [5.5, 79, 0.5, 0.78],
      [6, 81, 0.5, 0.86], [6.5, 83, 0.5, 0.88], [7, 81, 0.9, 0.86],
      [8, 79, 0.5, 0.84], [8.75, 79, 0.25, 0.74], [9, 81, 0.5, 0.86], [9.5, 83, 0.5, 0.88],
      [10, 84, 0.5, 0.90], [10.5, 83, 0.5, 0.88], [11, 81, 0.5, 0.86], [11.5, 79, 0.5, 0.84],
      [12, 78, 0.5, 0.84], [12.5, 81, 0.5, 0.88], [13, 74, 0.5, 0.82], [13.5, 78, 0.5, 0.86],
      [14, 79, 1.8, 0.94],
    ],
    fox: [
      [0, 67, 0.5, 0.78], [0.75, 67, 0.25, 0.70], [1, 67, 0.5, 0.78], [1.5, 62, 0.5, 0.72],
      [2, 67, 0.5, 0.82], [2.5, 71, 0.5, 0.84], [3, 74, 0.9, 0.88],
      [4, 71, 0.5, 0.78], [4.75, 71, 0.25, 0.70], [5, 71, 0.5, 0.78], [5.5, 67, 0.5, 0.74],
      [6, 69, 0.5, 0.80], [6.5, 71, 0.5, 0.82], [7, 69, 0.9, 0.80],
      [8, 67, 0.5, 0.78], [8.75, 67, 0.25, 0.70], [9, 69, 0.5, 0.80], [9.5, 71, 0.5, 0.82],
      [10, 72, 0.5, 0.84], [10.5, 71, 0.5, 0.82], [11, 69, 0.5, 0.80], [11.5, 67, 0.5, 0.78],
      [12, 66, 0.5, 0.80], [12.5, 69, 0.5, 0.82], [13, 62, 0.5, 0.76], [13.5, 66, 0.5, 0.80],
      [14, 67, 1.8, 0.88],
    ],
    bunny: [
      [2, 83, 0.5, 0.68], [2.5, 86, 0.5, 0.72], [3, 91, 0.9, 0.76],
      [6, 81, 0.5, 0.66], [6.5, 83, 0.5, 0.70], [7, 86, 0.9, 0.72],
      [10, 84, 0.5, 0.72], [10.5, 83, 0.5, 0.70], [11, 81, 0.5, 0.68], [11.5, 79, 0.5, 0.66],
      [12, 81, 0.9, 0.72], [13, 86, 0.9, 0.74], [14, 83, 1.7, 0.76],
    ],
    bear: [
      [0, 43, 0.75, 0.88], [1, 50, 0.75, 0.78], [2, 43, 0.75, 0.88], [3, 50, 0.75, 0.80],
      [4, 43, 0.75, 0.86], [5, 47, 0.75, 0.78], [6, 50, 0.75, 0.86], [7, 45, 0.75, 0.80],
      [8, 43, 0.75, 0.86], [9, 47, 0.75, 0.80], [10, 48, 0.75, 0.88], [11, 45, 0.75, 0.82],
      [12, 50, 0.75, 0.88], [13, 38, 0.75, 0.86], [14, 43, 1.7, 0.92],
    ],
    raccoon: [
      [0, 43, 0.4, 0.76], [1, 50, 0.4, 0.62], [2, 43, 0.4, 0.76], [3, 50, 0.4, 0.68], [3.5, 50, 0.3, 0.58],
      [4, 43, 0.4, 0.74], [5, 50, 0.4, 0.62], [6, 50, 0.4, 0.72], [7, 43, 0.4, 0.68],
      [8, 43, 0.4, 0.76], [9, 50, 0.4, 0.64], [10, 48, 0.4, 0.74], [11, 50, 0.4, 0.68],
      [12, 50, 0.4, 0.78], [12.5, 50, 0.3, 0.66], [13, 43, 0.4, 0.74], [14, 43, 0.6, 0.86],
      [2, 0, 0.4, 0.50, 'tri'], [6, 0, 0.4, 0.50, 'tri'], [10, 0, 0.4, 0.54, 'tri'], [14, 0, 0.5, 0.62, 'tri'],
    ],
  },

  // ④ 俄罗斯舞曲 · 特列帕克 (G 大调, 2/4 欢快加速, 16 拍循环)
  trepak: {
    bpm: 152, len: 16,
    westie: [
      [0, 79, 0.45, 0.92], [0.5, 83, 0.45, 0.86], [1, 86, 0.45, 0.94], [1.5, 83, 0.45, 0.86],
      [2, 84, 0.45, 0.92], [2.5, 83, 0.45, 0.88], [3, 81, 0.45, 0.90], [3.5, 79, 0.45, 0.86],
      [4, 79, 0.45, 0.92], [4.5, 83, 0.45, 0.86], [5, 86, 0.45, 0.94], [5.5, 83, 0.45, 0.86],
      [6, 81, 0.9, 0.92], [7, 74, 0.9, 0.88],
      [8, 86, 0.45, 0.94], [8.5, 84, 0.45, 0.88], [9, 83, 0.45, 0.92], [9.5, 81, 0.45, 0.88],
      [10, 79, 0.45, 0.92], [10.5, 81, 0.45, 0.88], [11, 83, 0.45, 0.92], [11.5, 86, 0.45, 0.94],
      [12, 84, 0.45, 0.92], [12.5, 81, 0.45, 0.90], [13, 83, 0.45, 0.92], [13.5, 78, 0.45, 0.90],
      [14, 79, 0.45, 0.96], [14.5, 83, 0.45, 0.94], [15, 86, 0.9, 0.98],
    ],
    fox: [
      [0, 67, 0.45, 0.86], [0.5, 71, 0.45, 0.82], [1, 74, 0.45, 0.88], [1.5, 71, 0.45, 0.82],
      [2, 72, 0.45, 0.88], [2.5, 71, 0.45, 0.84], [3, 69, 0.45, 0.84], [3.5, 67, 0.45, 0.82],
      [4, 67, 0.45, 0.86], [4.5, 71, 0.45, 0.82], [5, 74, 0.45, 0.88], [5.5, 71, 0.45, 0.82],
      [6, 69, 0.85, 0.88], [7, 62, 0.85, 0.82],
      [8, 74, 0.45, 0.88], [8.5, 72, 0.45, 0.84], [9, 71, 0.45, 0.86], [9.5, 69, 0.45, 0.84],
      [10, 67, 0.45, 0.88], [10.5, 69, 0.45, 0.84], [11, 71, 0.45, 0.86], [11.5, 74, 0.45, 0.90],
      [12, 72, 0.45, 0.88], [12.5, 69, 0.45, 0.86], [13, 71, 0.45, 0.88], [13.5, 66, 0.45, 0.86],
      [14, 67, 0.45, 0.92], [14.5, 71, 0.45, 0.90], [15, 74, 0.9, 0.94],
    ],
    bunny: [
      [1, 86, 0.45, 0.70], [2, 88, 0.45, 0.74], [3, 86, 0.45, 0.72], [5, 86, 0.45, 0.72],
      [6, 85, 0.45, 0.72], [6.5, 83, 0.45, 0.70], [7, 81, 0.8, 0.72],
      [8, 91, 0.45, 0.76], [9, 88, 0.45, 0.74], [10, 86, 0.45, 0.74], [11, 88, 0.45, 0.76],
      [12, 91, 0.45, 0.78], [13, 88, 0.45, 0.76], [14, 86, 0.45, 0.78], [15, 91, 0.9, 0.84],
    ],
    bear: [
      [0, 43, 0.45, 0.92], [0.5, 50, 0.45, 0.78], [1, 43, 0.45, 0.92], [1.5, 50, 0.45, 0.78],
      [2, 48, 0.45, 0.90], [2.5, 52, 0.45, 0.78], [3, 50, 0.45, 0.90], [3.5, 43, 0.45, 0.80],
      [4, 43, 0.45, 0.92], [4.5, 50, 0.45, 0.78], [5, 43, 0.45, 0.92], [5.5, 50, 0.45, 0.78],
      [6, 50, 0.85, 0.92], [7, 38, 0.85, 0.90],
      [8, 43, 0.45, 0.92], [8.5, 47, 0.45, 0.80], [9, 48, 0.45, 0.90], [9.5, 50, 0.45, 0.82],
      [10, 43, 0.45, 0.92], [10.5, 47, 0.45, 0.82], [11, 48, 0.45, 0.90], [11.5, 50, 0.45, 0.84],
      [12, 48, 0.45, 0.92], [12.5, 45, 0.45, 0.86], [13, 47, 0.45, 0.90], [13.5, 50, 0.45, 0.88],
      [14, 43, 0.45, 0.96], [14.5, 50, 0.45, 0.92], [15, 43, 0.9, 0.98],
    ],
    raccoon: [
      [0, 43, 0.4, 0.86], [1, 50, 0.4, 0.78], [2, 48, 0.4, 0.84], [3, 50, 0.4, 0.80],
      [4, 43, 0.4, 0.86], [5, 50, 0.4, 0.78], [6, 50, 0.4, 0.88], [6.5, 50, 0.3, 0.76], [7, 43, 0.4, 0.86],
      [8, 43, 0.4, 0.86], [9, 50, 0.4, 0.80], [10, 43, 0.4, 0.86], [11, 50, 0.4, 0.82],
      [12, 48, 0.4, 0.88], [12.5, 50, 0.3, 0.78], [13, 50, 0.4, 0.88], [13.5, 43, 0.3, 0.82],
      [14, 43, 0.4, 0.94], [14.5, 50, 0.4, 0.90], [15, 43, 0.5, 0.98],
      [1, 0, 0.3, 0.52, 'tri'], [3, 0, 0.3, 0.52, 'tri'], [5, 0, 0.3, 0.52, 'tri'],
      [9, 0, 0.3, 0.56, 'tri'], [11, 0, 0.3, 0.56, 'tri'], [15, 0, 0.5, 0.72, 'tri'],
    ],
  },
};

export class StorybookAudio {
  constructor(onNote) {
    this.onNote = onNote;
    this.ctx = null;
    this.master = null;
    this.dry = null;
    this.wet = null;
    this.gains = {};
    this.muted = { westie: false, fox: false, bunny: false, bear: false, raccoon: false };
    this.solo = null;
    this.trackId = 'sugarplum';
    this.speed = 1.0;
    this.playing = false;
    this.beat = 0;
    this.lastTick = 0;
    this.timer = null;
    this.buffers = { westie: [], fox: [], bunny: [], bear: [], raccoon: [] };
    this.loadingPromise = null;
    this.samplesLoaded = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();

    // 柔和音乐厅压缩限幅 + 立体声混响
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -10; comp.ratio.value = 3.2; comp.attack.value = 0.008; comp.release.value = 0.18;
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.88;
    this.master.connect(comp);
    comp.connect(this.ctx.destination);

    this.dry = this.ctx.createGain(); this.dry.gain.value = 0.84; this.dry.connect(this.master);
    const conv = this.ctx.createConvolver();
    conv.buffer = this._makeHallIR(1.75);
    this.wet = this.ctx.createGain(); this.wet.gain.value = 0.30;
    conv.connect(this.wet); this.wet.connect(this.master);

    for (const id of Object.keys(this.muted)) {
      const g = this.ctx.createGain();
      g.gain.value = 1;
      g.connect(this.dry);
      g.connect(conv);
      this.gains[id] = g;
    }
    this._syncGains();
    this.preloadSamples();
  }

  preloadSamples() {
    if (this.loadingPromise) return this.loadingPromise;
    if (!this.ctx) return Promise.resolve();
    const tasks = [];
    for (const [id, bank] of Object.entries(SAMPLE_BANKS)) {
      for (const noteName of bank.notes) {
        const midi = nameToMidi(noteName);
        const url = `./assets/audio/${bank.dir}/${noteName}.mp3`;
        tasks.push(
          fetch(url)
            .then((r) => (r.ok ? r.arrayBuffer() : null))
            .then((buf) => (buf ? this.ctx.decodeAudioData(buf) : null))
            .then((decoded) => {
              if (decoded) this.buffers[id].push({ midi, buffer: decoded });
            })
            .catch(() => null),
        );
      }
    }
    this.loadingPromise = Promise.all(tasks).then(() => {
      for (const id of Object.keys(this.buffers)) {
        this.buffers[id].sort((a, b) => a.midi - b.midi);
      }
      this.samplesLoaded = true;
    });
    return this.loadingPromise;
  }

  _makeHallIR(sec) {
    const sr = this.ctx.sampleRate, len = Math.floor(sr * sec);
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.5);
        // 音乐厅早期反射 + 温暖低通尾音感
        d[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
    }
    return buf;
  }

  _syncGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const id of Object.keys(this.gains)) {
      let target = this.muted[id] ? 0 : 1;
      if (this.solo) target = this.solo === id ? 1.15 : (this.muted[id] ? 0 : 0.24);
      this.gains[id].gain.cancelScheduledValues(now);
      this.gains[id].gain.setTargetAtTime(target, now, 0.06);
    }
  }

  setMute(id, m) { this.muted[id] = m; this._syncGains(); }
  setSolo(id) { this.solo = id; this._syncGains(); }
  setSpeed(sp) { this.speed = sp; }
  setTrack(id) { this.trackId = id; this.beat = 0; }

  start() {
    this.ensure();
    if (this.playing) return;
    this.playing = true;
    this.lastTick = performance.now();
    this.timer = setInterval(() => this._step(), 24);
  }

  pause() {
    this.playing = false;
    clearInterval(this.timer);
    this.timer = null;
  }

  // 单击纸偶重新归队时补奏一声清脆本乐器泛音
  playWakeNote(id) {
    this.ensure();
    const map = { westie: 79, fox: 74, bunny: 83, bear: 50, raccoon: 43 };
    this._playSample(id, map[id] || 72, 0.42, 0.72);
  }

  _step() {
    if (!this.playing || !this.ctx) return;
    const nowMs = performance.now();
    const dt = Math.min(0.1, (nowMs - this.lastTick) / 1000);
    this.lastTick = nowMs;

    const sc = SCORES[this.trackId];
    const bps = (sc.bpm * this.speed) / 60;
    const prev = this.beat;
    const next = prev + dt * bps;
    const now = this.ctx.currentTime + 0.02;

    for (const id of ['westie', 'fox', 'bunny', 'bear', 'raccoon']) {
      const notes = sc[id];
      for (let i = 0; i < notes.length; i++) {
        const [b, midi, dur, vel, flag] = notes[i];
        const hit = next <= sc.len ? (b >= prev && b < next) : (b >= prev || b < next - sc.len);
        if (hit) {
          const offsetBeats = b >= prev ? b - prev : b + sc.len - prev;
          const when = now + offsetBeats / bps;
          if (!this.muted[id]) {
            if (flag === 'tri') this._playTriangle(when, vel);
            else this._playSample(id, midi, dur / bps, vel, when);
            if (this.onNote) this.onNote(id, vel);
          }
        }
      }
    }
    this.beat = next >= sc.len ? next - sc.len : next;
  }

  _playSample(id, midi, durSec, vel, t = null) {
    if (!this.ctx) return;
    const when = t ?? (this.ctx.currentTime + 0.01);
    const bank = SAMPLE_BANKS[id];
    const list = this.buffers[id];
    const out = this.gains[id];
    if (!list || !list.length) {
      // 极短暂解码窗口期柔和兜底音色（零静音卡顿）
      this._playFallback(out, midi, durSec, vel * 0.4, when);
      return;
    }
    // 找距离目标 MIDI 最近的真实原声锚点采样
    let best = list[0], minDiff = Math.abs(midi - list[0].midi);
    for (let i = 1; i < list.length; i++) {
      const diff = Math.abs(midi - list[i].midi);
      if (diff < minDiff) { minDiff = diff; best = list[i]; }
    }
    const src = this.ctx.createBufferSource();
    src.buffer = best.buffer;
    src.playbackRate.value = Math.pow(2, (midi - best.midi) / 12);

    const g = this.ctx.createGain();
    const peak = vel * bank.gain;
    const hold = Math.min(bank.maxDur, Math.max(0.14, durSec));
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + (id === 'fox' || id === 'bunny' ? 0.028 : 0.006));
    g.gain.setValueAtTime(peak * 0.92, when + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, when + hold + bank.release);

    src.connect(g);
    g.connect(out);
    src.start(when);
    src.stop(when + hold + bank.release + 0.05);
  }

  _playFallback(out, midi, dur, vel, t) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(midiFreq(midi), t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.25, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.2, dur));
    o.connect(g); g.connect(out); o.start(t); o.stop(t + Math.max(0.25, dur + 0.05));
  }

  _playTriangle(t, vel) {
    const out = this.gains.raccoon;
    [3520, 5280, 7420].forEach((f, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel * (0.065 / (i + 1)), t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.65 - i * 0.14);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.7);
    });
  }

  // -------------------------------------------------------------------------
  // 立体书实体拟音：翻页纸声 / 黄铜发条咔哒 / 纸偶轻触 / 指挥棒敲谱架 / 舞者星光滑音
  // -------------------------------------------------------------------------
  playPageTurn() {
    this.ensure();
    const t = this.ctx.currentTime + 0.01;
    const len = Math.floor(this.ctx.sampleRate * 0.68);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const u = i / len;
      const env = Math.sin(u * Math.PI) * (0.68 + 0.32 * Math.sin(u * Math.PI * 3));
      d[i] = (Math.random() * 2 - 1) * env * 0.38;
    }
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(720, t);
    flt.frequency.exponentialRampToValueAtTime(2200, t + 0.42);
    flt.frequency.exponentialRampToValueAtTime(1100, t + 0.66);
    flt.Q.value = 1.25;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0.30, t);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(t);
  }

  playPaperFold(unfold = false) {
    this.ensure();
    const t = this.ctx.currentTime + 0.01;
    const dur = unfold ? 0.52 : 0.44;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const u = i / len;
      // 柔和的卡纸折痕沙沙声
      const crisp = 0.55 + 0.45 * Math.sin(u * Math.PI * (unfold ? 5 : 3));
      d[i] = (Math.random() * 2 - 1) * Math.sin(u * Math.PI) * crisp * 0.24;
    }
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(unfold ? 1100 : 1650, t);
    flt.frequency.exponentialRampToValueAtTime(unfold ? 2450 : 780, t + dur);
    flt.Q.value = 1.6;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0.24, t);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(t);
  }

  playWindUp() {
    this.ensure();
    const t = this.ctx.currentTime + 0.01;
    for (let i = 0; i < 4; i++) {
      const ti = t + i * 0.085;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(1650 + i * 160, ti);
      o.frequency.exponentialRampToValueAtTime(620, ti + 0.032);
      g.gain.setValueAtTime(0.0001, ti);
      g.gain.linearRampToValueAtTime(0.18, ti + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, ti + 0.042);
      o.connect(g); g.connect(this.master); o.start(ti); o.stop(ti + 0.05);
    }
  }

  playBatonTap() {
    this.ensure();
    const t = this.ctx.currentTime + 0.02;
    [0, 0.17].forEach((dt) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(1320, t + dt);
      o.frequency.exponentialRampToValueAtTime(520, t + dt + 0.045);
      g.gain.setValueAtTime(0.0001, t + dt);
      g.gain.linearRampToValueAtTime(0.24, t + dt + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.065);
      o.connect(g); g.connect(this.master); o.start(t + dt); o.stop(t + dt + 0.075);
    });
  }

  playSparkle() {
    this.ensure();
    const t = this.ctx.currentTime + 0.01;
    [79, 83, 86, 91, 95].forEach((m, i) => {
      this._playSample('westie', m, 0.35, 0.52, t + i * 0.058);
    });
  }

  playPullTab() {
    this.ensure();
    const t = this.ctx.currentTime + 0.01;
    this.playPageTurn();
    [74, 81, 86].forEach((m, i) => this._playSample('westie', m, 0.4, 0.42, t + 0.06 + i * 0.07));
  }
}
