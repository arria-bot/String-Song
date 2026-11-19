// ============================================
// String Lab — 主逻辑与渲染
// ============================================

import {
  Vec2,
  World,
  StringCloth,
  DEFAULT_CONFIG,
} from './physics.js';

// ============================================
// 乐器预设
// ============================================
const PRESETS = {
  guqin: {
    name: '古琴 Guqin',
    strings: [
      { start: [100, 100], end: [400, 350], text: '山有木兮木有枝' },
      { start: [120, 120], end: [420, 360], text: '心悦君兮君不知' },
      { start: [140, 140], end: [440, 370], text: '今夕何夕兮搴洲中' },
      { start: [160, 160], end: [460, 380], text: '今日何日兮得与王子同舟' },
      { start: [180, 180], end: [480, 390], text: '蒙羞被好兮不訾诟耻' },
      { start: [200, 200], end: [500, 400], text: '心几烦而不绝兮知得王子' },
      { start: [220, 220], end: [520, 410], text: '山有木兮木有枝心悦君兮君不知' },
    ],
    config: {
      gravity: 0.12,
      damping: 0.985,
      iterations: 6,
      mouseRadius: 70,
      mouseStrength: 2.5,
      breakStretchRatio: 2.2,
      breakRecoveryDelay: 100,
      scatterForce: 6,
      scatterCount: 3,
      charRotationMax: 30,
      rotationDamping: 0.96,
      recoverySpeed: 0.12,
      stringInteraction: true,
      interactionRadius: 50,
      interactionStrength: 0.2,
    },
    font: '24px "Songti SC", "STSong", "Noto Serif SC", serif',
    color: '#d4c5a9',
  },
  ukulele: {
    name: '尤克里里 Ukulele',
    strings: [
      { start: [150, 80], end: [450, 80], text: 'Aloha ke akua' },
      { start: [150, 110], end: [450, 110], text: 'O ka makani' },
      { start: [150, 140], end: [450, 140], text: 'Apo mai la' },
      { start: [150, 170], end: [450, 170], text: 'E ka la e hiamoe' },
    ],
    config: {
      gravity: 0.08,
      damping: 0.97,
      iterations: 5,
      mouseRadius: 60,
      mouseStrength: 4,
      breakStretchRatio: 1.8,
      breakRecoveryDelay: 70,
      scatterForce: 12,
      scatterCount: 4,
      charRotationMax: 60,
      rotationDamping: 0.94,
      recoverySpeed: 0.2,
      stringInteraction: false,
      interactionRadius: 40,
      interactionStrength: 0.1,
    },
    font: '22px "Helvetica Neue", Arial, sans-serif',
    color: '#a8d8ea',
  },
  bass: {
    name: '贝斯 Bass',
    strings: [
      { start: [100, 150], end: [500, 150], text: 'BASSLINE' },
      { start: [100, 190], end: [500, 190], text: 'GROOVE' },
      { start: [100, 230], end: [500, 230], text: 'RHYTHM' },
      { start: [100, 270], end: [500, 270], text: 'FUNK' },
    ],
    config: {
      gravity: 0.2,
      damping: 0.99,
      iterations: 8,
      mouseRadius: 90,
      mouseStrength: 5,
      breakStretchRatio: 2.5,
      breakRecoveryDelay: 120,
      scatterForce: 10,
      scatterCount: 2,
      charRotationMax: 20,
      rotationDamping: 0.98,
      recoverySpeed: 0.1,
      stringInteraction: true,
      interactionRadius: 70,
      interactionStrength: 0.4,
    },
    font: '28px "Impact", "Arial Black", sans-serif',
    color: '#e8a8a8',
  },
  harp: {
    name: '竖琴 Harp',
    strings: [
      { start: [200, 80], end: [200, 400], text: 'DoReMiFa' },
      { start: [240, 80], end: [240, 400], text: 'SolLaSiDo' },
      { start: [280, 80], end: [280, 400], text: 'Harmony' },
      { start: [320, 80], end: [320, 400], text: 'Melody' },
      { start: [360, 80], end: [360, 400], text: 'Rhythm' },
      { start: [400, 80], end: [400, 400], text: 'Chord' },
    ],
    config: {
      gravity: 0.15,
      damping: 0.98,
      iterations: 6,
      mouseRadius: 75,
      mouseStrength: 3,
      breakStretchRatio: 2.0,
      breakRecoveryDelay: 90,
      scatterForce: 7,
      scatterCount: 3,
      charRotationMax: 40,
      rotationDamping: 0.95,
      recoverySpeed: 0.15,
      stringInteraction: true,
      interactionRadius: 55,
      interactionStrength: 0.25,
    },
    font: '24px "Times New Roman", Georgia, serif',
    color: '#e8d5a8',
  },
  clarinet: {
    name: '克拉尔 Clarinet',
    strings: [
      { start: [150, 100], end: [450, 300], text: 'Adagio' },
      { start: [170, 130], end: [470, 330], text: 'Legato' },
      { start: [190, 160], end: [490, 360], text: 'Vibrato' },
      { start: [210, 190], end: [510, 390], text: 'Crescendo' },
    ],
    config: {
      gravity: 0.1,
      damping: 0.975,
      iterations: 5,
      mouseRadius: 65,
      mouseStrength: 3.5,
      breakStretchRatio: 1.9,
      breakRecoveryDelay: 80,
      scatterForce: 9,
      scatterCount: 3,
      charRotationMax: 50,
      rotationDamping: 0.95,
      recoverySpeed: 0.18,
      stringInteraction: false,
      interactionRadius: 45,
      interactionStrength: 0.15,
    },
    font: '22px "Palatino", "Book Antiqua", serif',
    color: '#c8a8e8',
  },
};

// ============================================
// StringLab 主类
// ============================================
class StringLab {
  constructor() {
    this.canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('lab-canvas'));
    this.ctx = this.canvas.getContext('2d');
    this.world = new World({ ...DEFAULT_CONFIG });
    this.currentPreset = 'guqin';
    this.config = { ...DEFAULT_CONFIG };
    this.charCache = new Map();
    this.font = '24px serif';
    this.color = '#2a2620';
    this.dpr = Math.min(2, window.devicePixelRatio || 1);

    this.resize();
    this.initEvents();
    this.loadPreset('guqin');
    this.animate();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width * this.dpr;
    this.canvas.height = rect.height * this.dpr;
    this.canvas.style.width = rect.width + 'px';
    this.canvas.style.height = rect.height + 'px';
    this.width = rect.width;
    this.height = rect.height;
    this.charCache.clear();
  }

  loadPreset(name) {
    const preset = PRESETS[name];
    if (!preset) return;

    this.currentPreset = name;
    this.config = { ...DEFAULT_CONFIG, ...preset.config };
    this.font = preset.font;
    this.color = preset.color;
    this.charCache.clear();

    // 重建世界
    this.world = new World(this.config);

    // 根据画布大小缩放弦的位置
    const sx = this.width / 600;
    const sy = this.height / 500;

    preset.strings.forEach((s, i) => {
      const start = new Vec2(s.start[0] * sx, s.start[1] * sy);
      const end = new Vec2(s.end[0] * sx, s.end[1] * sy);
      const cloth = new StringCloth(start, end, s.text, i, this.config);
      this.world.addString(cloth);
    });

    this.syncUI();
  }

  syncUI() {
    // 更新所有 range input 的值为当前 config
    const ids = [
      'gravity', 'damping', 'iterations', 'mouseRadius', 'mouseStrength',
      'breakStretchRatio', 'breakRecoveryDelay', 'scatterForce', 'scatterCount',
      'charRotationMax', 'rotationDamping', 'recoverySpeed',
      'interactionRadius', 'interactionStrength',
    ];
    for (const id of ids) {
      const el = /** @type {HTMLInputElement|null} */ (document.getElementById(id));
      if (el && this.config[id] !== undefined) {
        el.value = String(this.config[id]);
        const disp = document.getElementById(id + '-val');
        if (disp) disp.textContent = el.value;
      }
    }
    const cb = /** @type {HTMLInputElement|null} */ (document.getElementById('stringInteraction'));
    if (cb) cb.checked = !!this.config.stringInteraction;
  }

  updateConfig(key, value) {
    this.config[key] = value;
    this.world.config = this.config;
    for (const s of this.world.strings) {
      s.config = this.config;
      for (const c of s.constraints) {
        c.config = this.config;
      }
    }
  }

  initEvents() {
    // 鼠标 / 触摸
    let isDown = false;
    let dragBoost = 1;

    const handleMove = (x, y) => {
      // 物理引擎使用 CSS 像素坐标
      this.world.setMouse(x, y);
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      isDown = true;
      dragBoost = 1;
      handleMove(e.offsetX, e.offsetY);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      handleMove(e.offsetX, e.offsetY);
      if (isDown) {
        // 拖拽时临时增强力度，不修改原始配置
        dragBoost = Math.min(dragBoost * 1.02, 3);
        this.world.config = { ...this.config, mouseStrength: this.config.mouseStrength * dragBoost };
      }
    });

    this.canvas.addEventListener('pointerup', () => {
      isDown = false;
      dragBoost = 1;
      this.world.config = this.config;
      this.world.setMouse(-9999, -9999);
    });

    this.canvas.addEventListener('pointerleave', () => {
      isDown = false;
      dragBoost = 1;
      this.world.config = this.config;
      this.world.setMouse(-9999, -9999);
    });

    // 窗口大小变化
    window.addEventListener('resize', () => {
      this.resize();
      this.loadPreset(this.currentPreset);
    });
  }

  // 预渲染字符到离屏 canvas
  getCharCanvas(char) {
    if (this.charCache.has(char)) return this.charCache.get(char);

    const size = 48;
    const off = document.createElement('canvas');
    off.width = size * this.dpr;
    off.height = size * this.dpr;
    const octx = off.getContext('2d');
    octx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    octx.font = this.font;
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillStyle = this.color;
    octx.fillText(char, size / 2, size / 2);

    this.charCache.set(char, { canvas: off, size });
    return this.charCache.get(char);
  }

  draw() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    // 绘制每根弦
    for (const cloth of this.world.strings) {
      this.drawString(cloth);
    }

    // 绘制鼠标影响范围（调试用，可选）
    // this.drawMouseDebug();
  }

  drawString(cloth) {
    const ctx = this.ctx;

    for (let i = 0; i < cloth.particles.length; i++) {
      const p = cloth.particles[i];
      if (!p.char || p.char === ' ') continue;

      const img = this.getCharCanvas(p.char);
      if (!img) continue;

      // 计算旋转角度
      let angle = 0;

      if (p.state === 'scattered') {
        angle = (p.scatterAngle * Math.PI) / 180;
      } else {
        let neighbor = null;
        if (p.downConstraint && !p.downConstraint.broken) {
          neighbor = p.downConstraint.p2;
        } else if (p.upConstraint && !p.upConstraint.broken) {
          neighbor = p.upConstraint.p1;
        }

        if (neighbor) {
          const dx = neighbor.pos.x - p.pos.x;
          const dy = neighbor.pos.y - p.pos.y;
          angle = Math.atan2(dy, dx) - Math.PI / 2;
        }
      }

      const size = img.size;
      const half = size / 2;
      const x = p.pos.x;
      const y = p.pos.y;

      // 绘制字符：外层 setTransform(dpr,...) 会自动缩放
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.drawImage(img.canvas, -half, -half, size, size);
      ctx.restore();
    }

    // 绘制连接线
    ctx.save();
    ctx.strokeStyle = this.color + '30';
    ctx.lineWidth = 1;
    for (const c of cloth.constraints) {
      if (c.broken) continue;
      ctx.beginPath();
      ctx.moveTo(c.p1.pos.x, c.p1.pos.y);
      ctx.lineTo(c.p2.pos.x, c.p2.pos.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  animate() {
    this.world.update();
    this.draw();
    requestAnimationFrame(() => this.animate());
  }

  exportConfig() {
    const preset = PRESETS[this.currentPreset];
    const code = `// ${preset.name} — 物理与视觉配置
// 生成时间: ${new Date().toISOString()}

export const ${this.currentPreset.toUpperCase()}_CONFIG = {
  name: '${preset.name}',
  font: '${this.font}',
  color: '${this.color}',
  physics: ${JSON.stringify(this.config, null, 2)},
};
`;
    navigator.clipboard.writeText(code).then(() => {
      const btn = document.getElementById('export-config');
      const original = btn.textContent;
      btn.textContent = '已复制！';
      setTimeout(() => { btn.textContent = original; }, 1500);
    });
  }
}

// ============================================
// 初始化
// ============================================
const lab = new StringLab();
// 暴露到全局，便于调试和测试
window.lab = lab;

// 乐器切换
const presetSelect = document.getElementById('preset-select');
if (presetSelect) {
  presetSelect.addEventListener('change', (e) => {
    lab.loadPreset(e.target.value);
  });
}

// 参数绑定
const paramIds = [
  'gravity', 'damping', 'iterations', 'mouseRadius', 'mouseStrength',
  'breakStretchRatio', 'breakRecoveryDelay', 'scatterForce', 'scatterCount',
  'charRotationMax', 'rotationDamping', 'recoverySpeed',
  'interactionRadius', 'interactionStrength',
];

for (const id of paramIds) {
  const el = document.getElementById(id);
  const disp = document.getElementById(id + '-val');
  if (!el) continue;

  el.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    lab.updateConfig(id, val);
    if (disp) disp.textContent = val;
  });
}

const cb = document.getElementById('stringInteraction');
if (cb) {
  cb.addEventListener('change', (e) => {
    lab.updateConfig('stringInteraction', e.target.checked);
  });
}

// 导出按钮
const exportBtn = document.getElementById('export-config');
if (exportBtn) {
  exportBtn.addEventListener('click', () => lab.exportConfig());
}

// 重置按钮
const resetBtn = document.getElementById('reset-config');
if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    lab.loadPreset(lab.currentPreset);
  });
}
