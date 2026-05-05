import { eventBus } from '../core/EventBus.js';
import { appState } from '../core/AppState.js';

/**
 * @module Canvas2D
 * @description Manages the 2D HTML5 Canvas rendering.
 */
export class Canvas2D {
  /**
   * @param {HTMLCanvasElement} canvasElement 
   */
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext('2d');
    this.wrapper = canvasElement.parentElement;
    
    this.width = 0;
    this.height = 0;
    
    this.animationFrameId = null;
    this.targetVertices = null;
    this.currentVertices = null;
    this.animStartTime = 0;
    this.animDuration = 300; // ms
    
    this.drawMode = false;
    this.drawVertices = [];
    
    this.bindEvents();
    this.setupResizeObserver();
  }

  bindEvents() {
    this.canvas.addEventListener('click', this.handleCanvasClick.bind(this));
    this.canvas.addEventListener('mousemove', this.handleCanvasMouseMove.bind(this));
    // Support double click to finish drawing
    this.canvas.addEventListener('dblclick', (e) => {
      if (this.drawMode && this.drawVertices.length > 0) {
        eventBus.emit('finish-draw');
      }
    });
  }

  setupResizeObserver() {
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const rect = entry.contentRect;
        // Handle high DPI displays
        const dpr = window.devicePixelRatio || 1;
        this.width = rect.width;
        this.height = rect.height;
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        this.ctx.scale(dpr, dpr);
        // Force a re-render after resize if we have data
        if (this.currentVertices) {
          this.render(this.currentVertices, this.originalVertices, this.lastOptions);
        } else {
          this.clearAndDrawGrid();
        }
      }
    });
    observer.observe(this.wrapper);
  }

  handleCanvasClick(e) {
    if (!this.drawMode) return;
    
    const rect = this.canvas.getBoundingClientRect();
    // Convert screen coordinates to math coordinates
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    
    const mx = sx - this.width / 2;
    const my = (this.height / 2) - sy;
    
    this.drawVertices.push({ x: mx, y: my });
    this.renderDrawPreview(mx, my);
  }

  handleCanvasMouseMove(e) {
    if (!this.drawMode || this.drawVertices.length === 0) return;
    
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    
    const mx = sx - this.width / 2;
    const my = (this.height / 2) - sy;
    
    this.renderDrawPreview(mx, my);
  }

  setDrawMode(enabled) {
    this.drawMode = enabled;
    if (enabled) {
      this.drawVertices = [];
      this.wrapper.classList.add('draw-mode');
      this.clearAndDrawGrid();
    } else {
      this.wrapper.classList.remove('draw-mode');
    }
  }

  getDrawVertices() {
    return [...this.drawVertices];
  }

  clearAndDrawGrid() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    
    this.ctx.save();
    
    // Transform to math coordinates: origin at center, Y up
    this.ctx.translate(this.width / 2, this.height / 2);
    this.ctx.scale(1, -1);
    
    // Draw Grid
    this.ctx.strokeStyle = 'var(--text-dim)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    
    // Vertical lines
    for (let x = 0; x <= this.width / 2; x += 50) {
      this.ctx.moveTo(x, -this.height / 2);
      this.ctx.lineTo(x, this.height / 2);
      this.ctx.moveTo(-x, -this.height / 2);
      this.ctx.lineTo(-x, this.height / 2);
    }
    
    // Horizontal lines
    for (let y = 0; y <= this.height / 2; y += 50) {
      this.ctx.moveTo(-this.width / 2, y);
      this.ctx.lineTo(this.width / 2, y);
      this.ctx.moveTo(-this.width / 2, -y);
      this.ctx.lineTo(this.width / 2, -y);
    }
    this.ctx.stroke();
    
    // Draw Axes
    this.ctx.lineWidth = 2;
    
    // X-axis
    this.ctx.strokeStyle = 'var(--accent-orange)';
    this.ctx.beginPath();
    this.ctx.moveTo(-this.width / 2, 0);
    this.ctx.lineTo(this.width / 2, 0);
    this.ctx.stroke();
    
    // Y-axis
    this.ctx.strokeStyle = 'var(--accent-lime)';
    this.ctx.beginPath();
    this.ctx.moveTo(0, -this.height / 2);
    this.ctx.lineTo(0, this.height / 2);
    this.ctx.stroke();
    
    // Arrowheads
    this.drawArrow(this.ctx, this.width / 2 - 10, 0, 0, 'var(--accent-orange)');
    this.drawArrow(this.ctx, 0, this.height / 2 - 10, Math.PI / 2, 'var(--accent-lime)');
    this.drawArrow(this.ctx, -this.width / 2 + 10, 0, Math.PI, 'var(--accent-orange)');
    this.drawArrow(this.ctx, 0, -this.height / 2 + 10, -Math.PI / 2, 'var(--accent-lime)');
    
    this.ctx.restore();
  }

  drawArrow(ctx, x, y, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, 5);
    ctx.lineTo(-10, -5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawShape(vertices, color, isOriginal = false) {
    if (!vertices || vertices.length < 3) return;
    
    this.ctx.save();
    this.ctx.translate(this.width / 2, this.height / 2);
    this.ctx.scale(1, -1);
    
    this.ctx.beginPath();
    this.ctx.moveTo(vertices[0].x, vertices[0].y);
    for (let i = 1; i < vertices.length; i++) {
      this.ctx.lineTo(vertices[i].x, vertices[i].y);
    }
    this.ctx.closePath();
    
    if (isOriginal) {
      this.ctx.strokeStyle = 'var(--accent-orange)';
      this.ctx.globalAlpha = 0.4;
      this.ctx.setLineDash([5, 5]);
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
    } else {
      this.ctx.strokeStyle = 'var(--accent-cyan)';
      this.ctx.globalAlpha = 1.0;
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      
      this.ctx.fillStyle = 'var(--accent-cyan)';
      this.ctx.globalAlpha = 0.15;
      this.ctx.fill();
    }
    
    this.ctx.restore();
  }

  renderDrawPreview(mouseX, mouseY) {
    this.clearAndDrawGrid();
    
    this.ctx.save();
    this.ctx.translate(this.width / 2, this.height / 2);
    this.ctx.scale(1, -1);
    
    // Draw current vertices
    this.ctx.strokeStyle = 'var(--accent-cyan)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    if (this.drawVertices.length > 0) {
      this.ctx.moveTo(this.drawVertices[0].x, this.drawVertices[0].y);
      for (let i = 1; i < this.drawVertices.length; i++) {
        this.ctx.lineTo(this.drawVertices[i].x, this.drawVertices[i].y);
      }
      this.ctx.lineTo(mouseX, mouseY);
      this.ctx.stroke();
    }
    
    // Draw points
    this.ctx.fillStyle = 'var(--accent-lime)';
    for (const v of this.drawVertices) {
      this.ctx.beginPath();
      this.ctx.arc(v.x, v.y, 4, 0, Math.PI * 2);
      this.ctx.fill();
    }
    // Draw preview point
    this.ctx.beginPath();
    this.ctx.arc(mouseX, mouseY, 4, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.restore();
  }

  /**
   * Renders shapes with optional animation.
   * @param {Object[]} vertices - Transformed vertices
   * @param {Object[]} originalVertices - Original vertices
   * @param {Object} options - Rendering options
   */
  render(vertices, originalVertices = null, options = {}) {
    if (this.drawMode) return;
    
    this.lastOptions = options;
    this.originalVertices = originalVertices;
    
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    
    if (options.animate && this.currentVertices && this.currentVertices.length === vertices.length) {
      this.targetVertices = vertices;
      this.animStartTime = performance.now();
      this.animateFrame();
    } else {
      this.currentVertices = vertices;
      this.drawFrame();
    }
  }

  animateFrame() {
    const now = performance.now();
    const elapsed = now - this.animStartTime;
    const progress = Math.min(elapsed / this.animDuration, 1);
    
    // Easing: ease-out cubic
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    
    // Lerp vertices
    const tempVertices = [];
    for (let i = 0; i < this.targetVertices.length; i++) {
      const start = this.currentVertices[i];
      const end = this.targetVertices[i];
      tempVertices.push({
        x: start.x + (end.x - start.x) * easeProgress,
        y: start.y + (end.y - start.y) * easeProgress
      });
    }
    
    this.clearAndDrawGrid();
    
    if (this.originalVertices && this.lastOptions.showOriginal) {
      this.drawShape(this.originalVertices, null, true);
    }
    
    this.drawShape(tempVertices, null, false);
    
    if (progress < 1) {
      this.animationFrameId = requestAnimationFrame(this.animateFrame.bind(this));
    } else {
      this.currentVertices = this.targetVertices;
    }
  }

  drawFrame() {
    this.clearAndDrawGrid();
    
    if (this.originalVertices && this.lastOptions.showOriginal) {
      this.drawShape(this.originalVertices, null, true);
    }
    
    if (this.currentVertices) {
      this.drawShape(this.currentVertices, null, false);
    }
  }

  getDataURL() {
    // Return base64 string for PNG export
    return this.canvas.toDataURL('image/png');
  }
}
