import { eventBus } from '../core/EventBus.js';

/**
 * @module MatrixPanel
 * @description Renders 3x3 or 4x4 matrix equations in the DOM.
 */
export class MatrixPanel {
  constructor() {
    this.container2d = document.getElementById('matrix-panel-2d');
    this.container3d = document.getElementById('matrix-panel-3d');
    
    // Bind to events
    eventBus.on('matrix-updated-2d', this.render2D.bind(this));
    eventBus.on('matrix-updated-3d', this.render3D.bind(this));
  }

  /**
   * Render a 2D matrix panel.
   * @param {Object} data - Contains label, symbolicRows, numericRows, etc.
   */
  render2D(data) {
    if (!this.container2d) return;
    
    if (data.stepsInfo) {
      // Composite rendering
      this.container2d.innerHTML = this.buildCompositeHTML(data, '2d');
    } else {
      // Standard rendering
      this.container2d.innerHTML = this.buildStandardHTML(data, '2d');
    }
    
    this.triggerFlash(this.container2d);
  }

  /**
   * Render a 3D matrix panel.
   * @param {Object} data 
   */
  render3D(data) {
    if (!this.container3d) return;
    
    if (data.stepsInfo) {
      // e.g. Rotation XYZ
      this.container3d.innerHTML = this.buildCompositeHTML(data, '3d');
    } else {
      // Standard rendering
      this.container3d.innerHTML = this.buildStandardHTML(data, '3d');
    }
    
    this.triggerFlash(this.container3d);
  }

  buildStandardHTML(data, mode) {
    const is3D = mode === '3d';
    const gridClass = is3D ? 'matrix-4x4' : 'matrix-3x3';
    
    let symbolicHTML = '';
    if (data.symbolicRows) {
      symbolicHTML = `
        <div class="matrix-equation">
          <div class="matrix-label">M =</div>
          <div class="matrix-grid ${gridClass} symbolic">
            ${this.buildCells(data.symbolicRows, false, mode)}
          </div>
        </div>
      `;
    }

    let numericHTML = '';
    if (data.numericRows) {
      numericHTML = `
        <div class="matrix-equation">
          <div class="matrix-label">${data.symbolicRows ? '=' : 'M ='}</div>
          <div class="matrix-grid ${gridClass} numeric">
            ${this.buildCells(data.numericRows, true, mode)}
          </div>
        </div>
      `;
    }

    return `
      <div class="matrix-header">
        <span class="matrix-title">${data.label}</span>
      </div>
      ${symbolicHTML}
      ${numericHTML}
      <div class="point-equation mt-2">
        <code>P' = M · P</code>
      </div>
    `;
  }

  buildCompositeHTML(data, mode) {
    const is3D = mode === '3d';
    const gridClass = is3D ? 'matrix-4x4' : 'matrix-3x3';
    
    let html = `
      <div class="matrix-header mb-2">
        <span class="matrix-title">${data.label}</span>
      </div>
    `;

    // Render sequence of matrices: M_n * ... * M_1
    // matrices are given in order they are applied (M1, M2...)
    // Mathematical composition: M_final = Mn * ... * M2 * M1
    const reversedSteps = [...data.stepsInfo].reverse();
    
    html += `<div class="composite-step">`;
    reversedSteps.forEach((step, index) => {
      // Reconstruct grid for this step
      // toGrid depends on mode
      const gridData = this.toGridArray(step.matrix, is3D);
      
      html += `
        <div class="matrix-grid ${gridClass} numeric" title="${step.label}">
          ${this.buildCells(gridData, false, mode)}
        </div>
      `;
      
      if (index < reversedSteps.length - 1) {
        html += `<div class="operator">×</div>`;
      }
    });
    html += `</div>`;

    // Final result
    html += `
      <div class="matrix-equation mt-2">
        <div class="matrix-label">=</div>
        <div class="matrix-grid ${gridClass} numeric">
          ${this.buildCells(data.numericRows, true, mode)}
        </div>
      </div>
      <div class="point-equation mt-2">
        <code>P' = M_final · P</code>
      </div>
    `;
    
    return html;
  }

  buildCells(rows, highlightNonIdentity, mode) {
    let html = '';
    const dim = mode === '3d' ? 4 : 3;
    const isIdentityCell = (r, c, val) => {
      // In 2D grid, strings might be numbers or symbols.
      if (!highlightNonIdentity) return true; 
      const numericVal = parseFloat(val);
      if (isNaN(numericVal)) return false;
      const expected = (r === c) ? 1 : 0;
      return Math.abs(numericVal - expected) < 1e-5;
    };

    rows.forEach((row, r) => {
      row.forEach((cell, c) => {
        const highlightClass = (!isIdentityCell(r, c, cell)) ? 'highlight' : '';
        html += `<div class="matrix-cell ${highlightClass}">${cell}</div>`;
      });
    });
    return html;
  }

  toGridArray(flatMatrix, is3D) {
    const dim = is3D ? 4 : 3;
    const format = (val) => {
      const rounded = Math.round(val * 1000) / 1000;
      if (Math.abs(rounded) < 1e-10) return "0";
      return rounded.toString();
    };

    const grid = [];
    for (let r = 0; r < dim; r++) {
      const row = [];
      for (let c = 0; c < dim; c++) {
        row.push(format(flatMatrix[r * dim + c]));
      }
      grid.push(row);
    }
    return grid;
  }

  triggerFlash(container) {
    const cells = container.querySelectorAll('.matrix-cell.highlight');
    cells.forEach(cell => {
      // Reset animation
      cell.classList.remove('flash');
      void cell.offsetWidth; // trigger reflow
      cell.classList.add('flash');
    });
  }
}
