/**
 * BATTLEBOX 2D TOP-DOWN CANVAS VISUALIZER
 * Renders the arena, archetype-specific robots, spinning weapons,
 * lunge/knockback physics, sparks, flips, and smoke trails.
 */

class BattleCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext("2d");
    this.w = this.canvas.width;
    this.h = this.canvas.height;

    this.botA = this.makeVisualBot(115, this.h / 2, 0, "#ff3b4e");
    this.botB = this.makeVisualBot(this.w - 115, this.h / 2, Math.PI, "#2f8bff");

    this.particles = [];
    this.bannerText = "";
    this.bannerAlpha = 0;
    this.shakeFrames = 0;

    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  makeVisualBot(x, y, angle, color) {
    return {
      x, y,
      targetX: x,
      targetY: y,
      angle,
      color,
      weaponAngle: 0,
      scale: 1,
      flipTimer: 0,
      state: null
    };
  }

  setBots(stateA, stateB) {
    this.botA.state = stateA;
    this.botB.state = stateB;
    this.botA.x = this.botA.targetX = 115;
    this.botA.y = this.botA.targetY = this.h / 2;
    this.botA.angle = 0;
    this.botA.scale = 1;
    this.botA.flipTimer = 0;

    this.botB.x = this.botB.targetX = this.w - 115;
    this.botB.y = this.botB.targetY = this.h / 2;
    this.botB.angle = Math.PI;
    this.botB.scale = 1;
    this.botB.flipTimer = 0;

    this.particles = [];
    this.bannerText = "";
    this.bannerAlpha = 0;
  }

  spawnSparks(x, y, count = 18) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 5.5;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 18 + Math.random() * 14,
        maxLife: 32,
        type: "spark"
      });
    }
  }

  spawnSmoke(x, y) {
    this.particles.push({
      x: x + (Math.random() - 0.5) * 16,
      y: y + (Math.random() - 0.5) * 16,
      vx: (Math.random() - 0.5) * 0.7,
      vy: -0.6 - Math.random() * 0.6,
      life: 28,
      maxLife: 28,
      type: "smoke"
    });
  }

  playFrame(frame) {
    this.botA.state = frame.stateA;
    this.botB.state = frame.stateB;

    const act = frame.action || { type: "start" };
    const cx = this.w / 2 + (Math.random() - 0.5) * 90;
    const cy = this.h / 2 + (Math.random() - 0.5) * 70;

    if (act.type === "start") {
      this.botA.targetX = 115;
      this.botA.targetY = this.h / 2;
      this.botB.targetX = this.w - 115;
      this.botB.targetY = this.h / 2;
      this.bannerText = "FIGHT!";
      this.bannerAlpha = 1;
      return;
    }

    if (act.type === "clash") {
      this.botA.targetX = cx - 42;
      this.botA.targetY = cy;
      this.botB.targetX = cx + 42;
      this.botB.targetY = cy;
      this.spawnSparks(cx, cy, 28);
      this.shakeFrames = 8;
      this.bannerText = "WEAPON CLASH!";
      this.bannerAlpha = 1;
      return;
    }

    const atk = act.attacker === "A" ? this.botA : this.botB;
    const def = act.attacker === "A" ? this.botB : this.botA;
    const dir = act.attacker === "A" ? 1 : -1;

    // Attacker lunges into center, defender gets knocked back
    atk.targetX = Math.max(65, Math.min(this.w - 65, cx - dir * 18));
    atk.targetY = Math.max(55, Math.min(this.h - 55, cy));
    def.targetX = Math.max(60, Math.min(this.w - 60, cx + dir * (48 + Math.min(45, act.damage * 1.1))));
    def.targetY = Math.max(50, Math.min(this.h - 50, cy + (Math.random() - 0.5) * 45));

    if (act.type === "flip") {
      def.flipTimer = 24;
      this.spawnSparks(cx, cy, 14);
      this.shakeFrames = 7;
      this.bannerText = `FLIP! (-${act.damage})`;
      this.bannerAlpha = 1;
    } else {
      this.spawnSparks(cx, cy, 14 + Math.min(20, Math.round(act.damage * 0.6)));
      this.shakeFrames = act.damage > 20 ? 7 : 4;
      this.bannerText = `${act.damage} DMG (${(act.zone || "FRONT").toUpperCase()})`;
      this.bannerAlpha = 1;
    }
  }

  drawArena() {
    const ctx = this.ctx;
    ctx.fillStyle = "#11151f";
    ctx.fillRect(0, 0, this.w, this.h);

    // Grid floor
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    for (let x = 40; x < this.w; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.h); ctx.stroke();
    }
    for (let y = 40; y < this.h; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.w, y); ctx.stroke();
    }

    // Starting Squares (Red Left, Blue Right)
    ctx.strokeStyle = "rgba(255, 59, 78, 0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(24, this.h / 2 - 45, 72, 90);

    ctx.strokeStyle = "rgba(47, 139, 255, 0.55)";
    ctx.strokeRect(this.w - 96, this.h / 2 - 45, 72, 90);

    // Center BattleBox Logo Circle & Killsaw Slots
    ctx.strokeStyle = "rgba(245, 158, 11, 0.25)";
    ctx.beginPath();
    ctx.arc(this.w / 2, this.h / 2, 42, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#1f2636";
    ctx.fillRect(this.w / 2 - 22, this.h / 2 - 4, 16, 8);
    ctx.fillRect(this.w / 2 + 6, this.h / 2 - 4, 16, 8);

    // Corner Pulverizer Pads
    ctx.fillStyle = "rgba(245, 158, 11, 0.14)";
    ctx.fillRect(10, 10, 34, 34);
    ctx.fillRect(this.w - 44, this.h - 44, 34, 34);

    // Arena Border
    ctx.strokeStyle = "#2d374e";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, this.w - 4, this.h - 4);
  }

  drawBot(bot) {
    if (!bot.state) return;
    const ctx = this.ctx;
    const spec = bot.state.spec;
    const isKo = bot.state.isKo;

    ctx.save();
    ctx.translate(bot.x, bot.y);
    ctx.rotate(bot.angle);
    ctx.scale(bot.scale, bot.scale);

    // Wheels
    ctx.fillStyle = "#090b10";
    if (spec.archetype === "Overhead Spinner") {
      // Giant HUGE wheels
      ctx.fillRect(-20, -30, 40, 8);
      ctx.fillRect(-20, 22, 40, 8);
    } else {
      ctx.fillRect(-16, -21, 14, 6);
      ctx.fillRect(-16, 15, 14, 6);
      if (spec.drive.type === "4WD") {
        ctx.fillRect(4, -21, 14, 6);
        ctx.fillRect(4, 15, 14, 6);
      }
    }

    // Main Chassis
    ctx.fillStyle = isKo ? "#3b4252" : bot.color;
    ctx.strokeStyle = "#eef2f8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-20, -16, 40, 32, 5);
    ctx.fill();
    ctx.stroke();

    // Weapon Visual by Archetype
    ctx.save();
    if (spec.archetype === "Horizontal Bar") {
      ctx.translate(22, 0);
      ctx.rotate(bot.weaponAngle);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(-4, -24, 8, 48);
    } else if (spec.archetype === "Drum Spinner") {
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(16, -13, 9, 26);
    } else if (spec.archetype === "Flipper") {
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.moveTo(20, -14);
      ctx.lineTo(31, -8);
      ctx.lineTo(31, 8);
      ctx.lineTo(20, 14);
      ctx.closePath();
      ctx.fill();
    } else if (spec.archetype === "Hammersaw") {
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(-4, -3, 28, 6);
      ctx.beginPath();
      ctx.arc(24, 0, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Vertical Disk / Overhead Spinner
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(15, -4, 14, 8);
    }
    ctx.restore();

    ctx.restore();

    // Name Tag + KO Label
    ctx.font = "700 11px Montserrat, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = isKo ? "#ef4444" : "#eef2f8";
    ctx.fillText(isKo ? `${spec.name} [KO]` : spec.name, bot.x, bot.y - 30);
  }

  updatePhysics() {
    [this.botA, this.botB].forEach((bot) => {
      bot.x += (bot.targetX - bot.x) * 0.14;
      bot.y += (bot.targetY - bot.y) * 0.14;

      if (bot.state && !bot.state.isKo && bot.state.weaponHp > 0) {
        bot.weaponAngle += 0.15 + bot.state.weaponRpmPct * 0.45;
      }

      if (bot.flipTimer > 0) {
        bot.flipTimer--;
        const t = bot.flipTimer / 24;
        bot.scale = 1 + Math.sin(t * Math.PI) * 0.45;
      } else {
        bot.scale = 1;
      }

      if (bot.state && bot.state.electronicsHp < 40 && Math.random() < 0.25) {
        this.spawnSmoke(bot.x, bot.y);
      }
    });

    // Face each other smoothly
    this.botA.angle = Math.atan2(this.botB.y - this.botA.y, this.botB.x - this.botA.x);
    this.botB.angle = Math.atan2(this.botA.y - this.botB.y, this.botA.x - this.botB.x);

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    if (this.bannerAlpha > 0) this.bannerAlpha = Math.max(0, this.bannerAlpha - 0.025);
    if (this.shakeFrames > 0) this.shakeFrames--;
  }

  loop() {
    this.updatePhysics();

    const ctx = this.ctx;
    ctx.save();
    if (this.shakeFrames > 0) {
      ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }

    this.drawArena();
    this.drawBot(this.botA);
    this.drawBot(this.botB);

    // Draw particles
    this.particles.forEach((p) => {
      const alpha = p.life / p.maxLife;
      if (p.type === "spark") {
        ctx.fillStyle = `rgba(255, 196, 46, ${alpha})`;
        ctx.fillRect(p.x, p.y, 3, 3);
      } else {
        ctx.fillStyle = `rgba(148, 163, 184, ${alpha * 0.45})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5 + (1 - alpha) * 8, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Impact Callout Banner
    if (this.bannerAlpha > 0 && this.bannerText) {
      ctx.font = "800 14px Montserrat, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = `rgba(245, 158, 11, ${this.bannerAlpha})`;
      ctx.fillText(this.bannerText, this.w / 2, 26);
    }

    ctx.restore();
    requestAnimationFrame(this.loop);
  }
}
