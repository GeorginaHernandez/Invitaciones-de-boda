/**
 * High-performance Canvas Particle System for Romantic Wedding Invitaciones
 * Modes: 'petals', 'sparkles', 'both'
 */

export class WeddingParticles {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.animationFrameId = null;
    this.mode = 'both'; // 'petals', 'sparkles', 'both'
    this.isRunning = false;
    this.width = 0;
    this.height = 0;

    this.resize = this.resize.bind(this);
    this.loop = this.loop.bind(this);
    window.addEventListener('resize', this.resize);
    this.resize();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement ? this.canvas.parentElement.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    this.width = this.canvas.width = rect.width || 360;
    this.height = this.canvas.height = rect.height || 640;
    this.initParticles();
  }

  setMode(mode) {
    this.mode = mode;
    this.initParticles();
  }

  initParticles() {
    this.particles = [];
    const count = Math.min(45, Math.floor((this.width * this.height) / 8000));

    for (let i = 0; i < count; i++) {
      const isPetal = this.mode === 'petals' || (this.mode === 'both' && Math.random() > 0.45);

      if (isPetal) {
        this.particles.push({
          type: 'petal',
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          size: Math.random() * 8 + 6,
          speedY: Math.random() * 1.2 + 0.6,
          speedX: (Math.random() - 0.5) * 0.8,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.03,
          swing: Math.random() * Math.PI,
          swingSpeed: Math.random() * 0.02 + 0.01,
          color: Math.random() > 0.3 ? 'rgba(235, 168, 180, 0.65)' : 'rgba(248, 200, 210, 0.75)'
        });
      } else {
        this.particles.push({
          type: 'sparkle',
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          radius: Math.random() * 2 + 1,
          speedY: -(Math.random() * 0.4 + 0.2),
          speedX: (Math.random() - 0.5) * 0.3,
          alpha: Math.random(),
          alphaSpeed: Math.random() * 0.02 + 0.01,
          maxAlpha: Math.random() * 0.7 + 0.3,
          color: 'rgba(235, 195, 115,'
        });
      }
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.loop();
  }

  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  drawPetal(p) {
    this.ctx.save();
    this.ctx.translate(p.x, p.y);
    this.ctx.rotate(p.rotation);
    this.ctx.fillStyle = p.color;

    this.ctx.beginPath();
    this.ctx.moveTo(0, 0);
    this.ctx.bezierCurveTo(p.size / 2, -p.size / 2, p.size, -p.size / 3, p.size, 0);
    this.ctx.bezierCurveTo(p.size, p.size / 3, p.size / 2, p.size / 2, 0, 0);
    this.ctx.fill();

    this.ctx.restore();
  }

  drawSparkle(p) {
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    this.ctx.fillStyle = `${p.color} ${p.alpha})`;
    this.ctx.shadowBlur = 6;
    this.ctx.shadowColor = 'rgba(240, 210, 130, 0.8)';
    this.ctx.fill();
    this.ctx.restore();
  }

  loop() {
    if (!this.isRunning) return;

    this.ctx.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      if (p.type === 'petal') {
        p.swing += p.swingSpeed;
        p.x += p.speedX + Math.sin(p.swing) * 0.5;
        p.y += p.speedY;
        p.rotation += p.rotationSpeed;

        if (p.y > this.height + 20) {
          p.y = -20;
          p.x = Math.random() * this.width;
        }
        if (p.x < -20) p.x = this.width + 20;
        if (p.x > this.width + 20) p.x = -20;

        this.drawPetal(p);
      } else {
        p.x += p.speedX;
        p.y += p.speedY;
        p.alpha += p.alphaSpeed;

        if (p.alpha > p.maxAlpha || p.alpha < 0.1) {
          p.alphaSpeed = -p.alphaSpeed;
        }

        if (p.y < -10) {
          p.y = this.height + 10;
          p.x = Math.random() * this.width;
        }

        this.drawSparkle(p);
      }
    }

    this.animationFrameId = requestAnimationFrame(this.loop);
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this.resize);
  }
}
