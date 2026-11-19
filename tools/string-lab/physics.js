// ============================================
// String Lab — Physics Engine
// 可复用的字弦物理引擎（Verlet Integration）
// 后续可直接迁移到 src/physics/
// ============================================

/**
 * @typedef {Object} PhysicsConfig
 * @property {number} gravity            重力加速度
 * @property {number} damping            速度阻尼 (0-1)
 * @property {number} iterations         每帧约束求解迭代次数
 * @property {number} mouseRadius        鼠标影响半径（画布像素）
 * @property {number} mouseStrength      鼠标推力强度
 * @property {number} breakStretchRatio  断裂拉伸阈值（倍率）
 * @property {number} breakRecoveryDelay 断裂后多久开始恢复（帧数）
 * @property {number} scatterForce       飞散力度
 * @property {number} scatterCount       断裂影响字符数
 * @property {number} charRotationMax    最大旋转角度（度）
 * @property {number} rotationDamping    旋转阻尼
 * @property {number} recoverySpeed      字符回归速度
 * @property {boolean} stringInteraction 弦之间是否互相影响
 * @property {number} interactionRadius  弦间影响半径
 * @property {number} interactionStrength 弦间影响强度
 */

/** @type {PhysicsConfig} */
export const DEFAULT_CONFIG = {
  gravity: 0.15,
  damping: 0.98,
  iterations: 5,
  mouseRadius: 80,
  mouseStrength: 3,

  breakStretchRatio: 2.0,
  breakRecoveryDelay: 90,
  scatterForce: 8,
  scatterCount: 3,

  charRotationMax: 45,
  rotationDamping: 0.95,

  recoverySpeed: 0.15,

  stringInteraction: true,
  interactionRadius: 60,
  interactionStrength: 0.3,
};

// ============================================
// Vec2 — 二维向量
// ============================================
export class Vec2 {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  add(v) {
    return new Vec2(this.x + v.x, this.y + v.y);
  }
  sub(v) {
    return new Vec2(this.x - v.x, this.y - v.y);
  }
  mul(s) {
    return new Vec2(this.x * s, this.y * s);
  }
  length() {
    return Math.hypot(this.x, this.y);
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y;
  }
  distance(v) {
    return this.sub(v).length();
  }
  normalize() {
    const len = this.length();
    return len > 0 ? this.mul(1 / len) : new Vec2(0, 0);
  }
  copy() {
    return new Vec2(this.x, this.y);
  }
}

// ============================================
// Particle — 质点（代表一个字符）
// ============================================
export class Particle {
  /**
   * @param {number} x
   * @param {number} y
   * @param {boolean} pinned
   * @param {string} char
   * @param {number} stringId
   * @param {number} index
   */
  constructor(x, y, pinned, char, stringId = 0, index = 0) {
    this.pos = new Vec2(x, y);
    this.oldPos = new Vec2(x, y);
    this.homePos = new Vec2(x, y);
    this.pinned = pinned;
    this.char = char;
    this.stringId = stringId;
    this.index = index;

    // 状态: 'attached' | 'scattered'
    this.state = 'attached';

    // 飞散状态
    this.scatterVel = new Vec2(0, 0);
    this.scatterAngle = 0;
    this.scatterRotVel = 0;
    this.scatterTimer = 0;

    // 约束引用
    /** @type {Constraint|null} */
    this.upConstraint = null;
    /** @type {Constraint|null} */
    this.downConstraint = null;
  }

  /**
   * @param {number} dt
   * @param {PhysicsConfig} config
   */
  update(dt, config) {
    if (this.pinned) return;

    if (this.state === 'scattered') {
      this._updateScattered(dt, config);
      return;
    }

    // Verlet 积分
    const vx = (this.pos.x - this.oldPos.x) * config.damping;
    const vy = (this.pos.y - this.oldPos.y) * config.damping;
    this.oldPos.x = this.pos.x;
    this.oldPos.y = this.pos.y;
    this.pos.x += vx;
    this.pos.y += vy + config.gravity;
  }

  _updateScattered(_dt, config) {
    // 重力
    this.scatterVel.y += config.gravity * 0.02;

    // 阻尼
    this.scatterVel.x *= config.damping;
    this.scatterVel.y *= config.damping;

    // 位移
    this.pos.x += this.scatterVel.x;
    this.pos.y += this.scatterVel.y;

    // 旋转
    this.scatterRotVel *= config.rotationDamping;
    this.scatterAngle += this.scatterRotVel;

    // 恢复计时
    if (this.scatterTimer > 0) {
      this.scatterTimer--;
      return;
    }

    // 向原位吸引
    const diff = this.homePos.sub(this.pos);
    const dist = diff.length();

    if (dist < 1.5) {
      // 到达原位，重新附着
      this.state = 'attached';
      this.pos.x = this.homePos.x;
      this.pos.y = this.homePos.y;
      this.oldPos.x = this.homePos.x;
      this.oldPos.y = this.homePos.y;
      this.scatterAngle = 0;
      this.scatterVel.x = 0;
      this.scatterVel.y = 0;
      return;
    }

    // 弹性恢复：加入过冲
    const pullStrength = config.recoverySpeed * (1 + Math.sin(Date.now() * 0.01) * 0.05);
    const pull = diff.normalize().mul(pullStrength);
    this.scatterVel.x += pull.x;
    this.scatterVel.y += pull.y;
  }

  /**
   * 施加外力（用于鼠标交互）
   * @param {Vec2} force
   */
  applyForce(force) {
    if (this.pinned || this.state === 'scattered') return;
    this.pos.x += force.x;
    this.pos.y += force.y;
  }

  /**
   * 触发飞散
   * @param {PhysicsConfig} config
   * @param {Vec2} [direction]
   */
  scatter(config, direction) {
    if (this.pinned || this.state === 'scattered') return;

    this.state = 'scattered';
    this.scatterTimer = config.breakRecoveryDelay * 0.4;

    const angle = direction
      ? Math.atan2(direction.y, direction.x)
      : Math.random() * Math.PI * 2;
    const randomAngle = angle + (Math.random() - 0.5) * 1.5;
    const force = config.scatterForce * (0.4 + Math.random() * 0.8);

    this.scatterVel.x = Math.cos(randomAngle) * force;
    this.scatterVel.y = Math.sin(randomAngle) * force;
    this.scatterRotVel = (Math.random() - 0.5) * config.charRotationMax * 0.15;
  }
}

// ============================================
// Constraint — 距离约束（可断裂、可恢复）
// ============================================
export class Constraint {
  /**
   * @param {Particle} p1
   * @param {Particle} p2
   * @param {number} restLength
   * @param {PhysicsConfig} config
   */
  constructor(p1, p2, restLength, config) {
    this.p1 = p1;
    this.p2 = p2;
    this.restLength = restLength;
    this.config = config;
    this.broken = false;
    this.recoveryTimer = 0;
  }

  solve() {
    if (this.broken) {
      if (this.recoveryTimer > 0) {
        this.recoveryTimer--;
      } else {
        this.broken = false;
      }
      return;
    }

    // 如果任一端点处于飞散状态，暂不求解（让字符自由飞散）
    if (this.p1.state === 'scattered' || this.p2.state === 'scattered') {
      return;
    }

    const dx = this.p2.pos.x - this.p1.pos.x;
    const dy = this.p2.pos.y - this.p1.pos.y;
    const dist = Math.hypot(dx, dy);

    if (dist === 0) return;

    // 断裂检测：非固定约束且拉伸过度
    const stretch = dist / this.restLength;
    const canBreak = !this.p1.pinned && !this.p2.pinned;

    if (canBreak && stretch > this.config.breakStretchRatio) {
      this.break();
      return;
    }

    // 距离约束求解
    const diff = (this.restLength - dist) / dist;
    const offsetX = dx * diff * 0.5;
    const offsetY = dy * diff * 0.5;

    if (!this.p1.pinned) {
      this.p1.pos.x -= offsetX;
      this.p1.pos.y -= offsetY;
    }
    if (!this.p2.pinned) {
      this.p2.pos.x += offsetX;
      this.p2.pos.y += offsetY;
    }
  }

  break() {
    this.broken = true;
    this.recoveryTimer = this.config.breakRecoveryDelay;

    // 断点两侧粒子飞散
    const breakDir = this.p2.pos.sub(this.p1.pos).normalize();
    this.p1.scatter(this.config, breakDir.mul(-1));
    this.p2.scatter(this.config, breakDir);

    // 向两侧传播飞散效果
    this._propagateScatter(this.p1, -1, this.config.scatterCount - 1);
    this._propagateScatter(this.p2, 1, this.config.scatterCount - 1);
  }

  /**
   * 向指定方向传播飞散
   * @param {Particle} from
   * @param {number} dir -1=向上, 1=向下
   * @param {number} remaining
   */
  _propagateScatter(from, dir, remaining) {
    if (remaining <= 0) return;

    const nextConstraint = dir < 0 ? from.upConstraint : from.downConstraint;
    if (!nextConstraint || nextConstraint.broken) return;

    nextConstraint.broken = true;
    nextConstraint.recoveryTimer = this.config.breakRecoveryDelay + remaining * 10;

    const nextParticle = dir < 0 ? nextConstraint.p1 : nextConstraint.p2;
    const spreadDir = new Vec2(dir * (Math.random() - 0.3), (Math.random() - 0.5) * 2).normalize();
    nextParticle.scatter(this.config, spreadDir);

    this._propagateScatter(nextParticle, dir, remaining - 1);
  }
}

// ============================================
// StringCloth — 单根字弦
// ============================================
export class StringCloth {
  /**
   * @param {Vec2} start
   * @param {Vec2} end
   * @param {string} text
   * @param {number} stringId
   * @param {PhysicsConfig} config
   */
  constructor(start, end, text, stringId, config) {
    this.start = start;
    this.end = end;
    this.text = text;
    this.stringId = stringId;
    this.config = config;

    /** @type {Particle[]} */
    this.particles = [];
    /** @type {Constraint[]} */
    this.constraints = [];

    this._build();
  }

  _build() {
    const chars = Array.from(this.text);
    const count = chars.length;
    if (count < 2) return;

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = this.start.x + (this.end.x - this.start.x) * t;
      const y = this.start.y + (this.end.y - this.start.y) * t;
      const pinned = i === 0 || i === count - 1;
      const p = new Particle(x, y, pinned, chars[i] || ' ', this.stringId, i);
      p.homePos = new Vec2(x, y);
      this.particles.push(p);

      if (i > 0) {
        const prev = this.particles[i - 1];
        const c = new Constraint(prev, p, prev.pos.distance(p.pos), this.config);
        this.constraints.push(c);
        prev.downConstraint = c;
        p.upConstraint = c;
      }
    }
  }

  update() {
    for (const p of this.particles) {
      p.update(1, this.config);
    }
    for (let i = 0; i < this.config.iterations; i++) {
      for (const c of this.constraints) {
        c.solve();
      }
    }
  }

  /**
   * 对弦上所有粒子施加鼠标力
   * @param {Vec2} mousePos
   * @param {Vec2} mouseVel
   * @param {PhysicsConfig} config
   */
  applyMouseForce(mousePos, mouseVel, config) {
    const radiusSq = config.mouseRadius * config.mouseRadius;
    const mouseSpeed = mouseVel.length();

    // 根据鼠标速度决定是否触发断裂（快速划过）
    const breakImpulse = mouseSpeed * config.mouseStrength;
    const shouldBreak = breakImpulse > config.breakStretchRatio * 15;
    let brokenThisFrame = false;

    for (const p of this.particles) {
      if (p.pinned || p.state === 'scattered') continue;

      const dx = p.pos.x - mousePos.x;
      const dy = p.pos.y - mousePos.y;
      const distSq = dx * dx + dy * dy;

      if (distSq > radiusSq) continue;

      const dist = Math.sqrt(distSq);
      const falloff = 1 - dist / config.mouseRadius;
      const strength = falloff * falloff * config.mouseStrength;

      // 鼠标移动方向施加推力 + 径向推力
      p.pos.x += mouseVel.x * strength * 0.3 + (dx / dist) * strength * 2;
      p.pos.y += mouseVel.y * strength * 0.3 + (dy / dist) * strength * 2;

      // 高速冲击触发断裂：找到最近的非固定约束并断开
      if (shouldBreak && !brokenThisFrame && dist < config.mouseRadius * 0.4) {
        const c = p.downConstraint || p.upConstraint;
        if (c && !c.broken && !c.p1.pinned && !c.p2.pinned) {
          c.break();
          brokenThisFrame = true;
        }
      }
    }
  }
}

// ============================================
// World — 管理多根弦和全局交互
// ============================================
export class World {
  /**
   * @param {PhysicsConfig} config
   */
  constructor(config) {
    this.config = config;
    /** @type {StringCloth[]} */
    this.strings = [];
    this.mousePos = new Vec2(-9999, -9999);
    this.mousePrev = new Vec2(-9999, -9999);
    this.mouseVel = new Vec2(0, 0);
  }

  addString(cloth) {
    this.strings.push(cloth);
  }

  clear() {
    this.strings = [];
  }

  setMouse(x, y) {
    this.mousePrev.x = this.mousePos.x;
    this.mousePrev.y = this.mousePos.y;
    this.mousePos.x = x;
    this.mousePos.y = y;
    this.mouseVel.x = this.mousePos.x - this.mousePrev.x;
    this.mouseVel.y = this.mousePos.y - this.mousePrev.y;
  }

  update() {
    // 弦间联动：一根弦的运动影响邻近弦
    if (this.config.stringInteraction && this.strings.length > 1) {
      this._applyStringInteraction();
    }

    // 鼠标交互
    const mouseSpeed = this.mouseVel.length();
    if (mouseSpeed > 0.5) {
      for (const s of this.strings) {
        s.applyMouseForce(this.mousePos, this.mouseVel, this.config);
      }
    }

    // 更新每根弦
    for (const s of this.strings) {
      s.update();
    }
  }

  _applyStringInteraction() {
    const irSq = this.config.interactionRadius * this.config.interactionRadius;

    for (let a = 0; a < this.strings.length; a++) {
      for (let b = a + 1; b < this.strings.length; b++) {
        const sa = this.strings[a];
        const sb = this.strings[b];

        for (const pa of sa.particles) {
          if (pa.pinned || pa.state === 'scattered') continue;

          for (const pb of sb.particles) {
            if (pb.pinned || pb.state === 'scattered') continue;

            const dx = pa.pos.x - pb.pos.x;
            const dy = pa.pos.y - pb.pos.y;
            const distSq = dx * dx + dy * dy;

            if (distSq > irSq || distSq < 1) continue;

            const dist = Math.sqrt(distSq);
            const force = (1 - dist / this.config.interactionRadius) * this.config.interactionStrength;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;

            pa.pos.x += fx;
            pa.pos.y += fy;
            pb.pos.x -= fx;
            pb.pos.y -= fy;
          }
        }
      }
    }
  }
}
