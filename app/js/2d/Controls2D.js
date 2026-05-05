import { appState } from '../core/AppState.js';
import { eventBus } from '../core/EventBus.js';

/**
 * @module Controls2D
 * @description Binds DOM inputs for 2D mode, manages 2D transform state.
 */
export class Controls2D {
  constructor() {
    this.compositeQueue = [];
    this.bindDOM();
    this.bindEvents();
    this.updateControlsVisibility();
  }

  bindDOM() {
    // Mode Selection
    this.modeRadios = document.querySelectorAll('input[name="mode2d"]');
    this.modeRadios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        appState.set('transformMode2d', e.target.value);
        this.updateControlsVisibility();
        this.emitUpdate(); // Switch mode means potentially new transform
      });
    });

    // Shape Selection
    this.shapeSelect = document.getElementById('shape-select');
    this.shapeSelect.addEventListener('change', (e) => {
      appState.set('shape2d', e.target.value);
      eventBus.emit('reset-shape-2d');
    });
    
    document.getElementById('reset-shape').addEventListener('click', () => {
      eventBus.emit('reset-shape-2d');
    });

    // Reset Transform
    document.getElementById('reset-2d').addEventListener('click', () => {
      this.resetControls();
      this.emitUpdate();
    });

    // Translation
    this.bindSlider('tx', 'tx-val');
    this.bindSlider('ty', 'ty-val');

    // Rotation
    this.bindSlider('angle', 'angle-val');
    document.querySelectorAll('input[name="pivot"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        const customInputs = document.getElementById('pivot-custom-inputs');
        if (e.target.value === 'custom') {
          customInputs.classList.remove('hidden');
        } else {
          customInputs.classList.add('hidden');
        }
        this.emitUpdate();
      });
    });
    document.getElementById('pivot-x').addEventListener('input', () => this.emitUpdate());
    document.getElementById('pivot-y').addEventListener('input', () => this.emitUpdate());

    // Scaling
    this.bindSlider('sx', 'sx-val', true);
    this.bindSlider('sy', 'sy-val', true);
    const uniformScale = document.getElementById('uniform-scale');
    const sxInput = document.getElementById('sx');
    const syInput = document.getElementById('sy');
    
    uniformScale.addEventListener('change', (e) => {
      syInput.disabled = e.target.checked;
      if (e.target.checked) {
        syInput.value = sxInput.value;
        document.getElementById('sy-val').innerText = parseFloat(sxInput.value).toFixed(2);
      }
      this.emitUpdate();
    });
    
    sxInput.addEventListener('input', (e) => {
      if (uniformScale.checked) {
        syInput.value = e.target.value;
        document.getElementById('sy-val').innerText = parseFloat(e.target.value).toFixed(2);
      }
    });

    // Reflection
    document.getElementById('reflection-axis').addEventListener('change', () => this.emitUpdate());

    // Shear
    this.bindSlider('shx', 'shx-val', true);
    this.bindSlider('shy', 'shy-val', true);

    // Options
    document.getElementById('show-original').addEventListener('change', (e) => {
      appState.set('showOriginal2d', e.target.checked);
      eventBus.emit('render-2d');
    });
    
    document.getElementById('show-matrix').addEventListener('change', (e) => {
      appState.set('showMatrix2d', e.target.checked);
      const matrixPanel = document.querySelector('#view-2d .matrix-sidebar');
      matrixPanel.style.display = e.target.checked ? 'flex' : 'none';
    });
    
    document.getElementById('animate-2d').addEventListener('change', (e) => {
      appState.set('animate2d', e.target.checked);
      eventBus.emit('toggle-animation-2d', e.target.checked);
    });

    // Draw Mode
    const drawBtn = document.getElementById('draw-mode-2d');
    drawBtn.addEventListener('click', () => {
      const isDraw = !appState.get('drawMode2d');
      appState.set('drawMode2d', isDraw);
      
      if (isDraw) {
        drawBtn.innerText = "✓ Finish Drawing";
        drawBtn.classList.add('pulse-effect');
      } else {
        drawBtn.innerText = "✏ Draw Custom Polygon";
        drawBtn.classList.remove('pulse-effect');
      }
      eventBus.emit('toggle-draw-mode-2d', isDraw);
    });

    // Apply & Undo/Redo
    document.getElementById('apply-2d').addEventListener('click', () => {
      eventBus.emit('apply-transform-2d', this.getTransformParams());
    });
    document.getElementById('undo-2d').addEventListener('click', () => eventBus.emit('undo-2d'));
    document.getElementById('redo-2d').addEventListener('click', () => eventBus.emit('redo-2d'));
    
    // Composite
    document.getElementById('composite-add').addEventListener('click', () => this.addCompositeStep());
    document.getElementById('composite-clear').addEventListener('click', () => {
      this.compositeQueue = [];
      this.renderCompositeQueue();
      this.emitUpdate();
    });
    document.getElementById('composite-apply').addEventListener('click', () => {
      eventBus.emit('apply-transform-2d', this.getTransformParams());
    });
  }

  bindEvents() {
    eventBus.on('finish-draw', () => {
      appState.set('drawMode2d', false);
      const drawBtn = document.getElementById('draw-mode-2d');
      drawBtn.innerText = "✏ Draw Custom Polygon";
      drawBtn.classList.remove('pulse-effect');
    });
  }

  bindSlider(id, valId, isFloat = false) {
    const el = document.getElementById(id);
    const valEl = document.getElementById(valId);
    el.addEventListener('input', (e) => {
      valEl.innerText = isFloat ? parseFloat(e.target.value).toFixed(2) : e.target.value;
      if (appState.get('transformMode2d') !== 'composite') {
        this.emitUpdate();
      }
    });
  }

  updateControlsVisibility() {
    const mode = appState.get('transformMode2d');
    document.querySelectorAll('#view-2d .control-panel').forEach(panel => {
      panel.classList.add('hidden');
      panel.classList.remove('active');
    });
    const activePanel = document.getElementById(`controls-${mode}`);
    if (activePanel) {
      activePanel.classList.remove('hidden');
      activePanel.classList.add('active');
    }
    
    // Toggle action buttons visibility based on mode
    const applyBtn = document.getElementById('apply-2d');
    if (mode === 'composite') {
      applyBtn.classList.add('hidden');
    } else {
      applyBtn.classList.remove('hidden');
    }
  }

  getTransformParams() {
    const mode = appState.get('transformMode2d');
    const params = { type: mode };

    if (mode === 'translation') {
      params.tx = parseInt(document.getElementById('tx').value, 10);
      params.ty = parseInt(document.getElementById('ty').value, 10);
    } else if (mode === 'rotation') {
      params.angle = parseInt(document.getElementById('angle').value, 10);
      params.pivotType = document.querySelector('input[name="pivot"]:checked').value;
      if (params.pivotType === 'custom') {
        params.customPivot = {
          x: parseFloat(document.getElementById('pivot-x').value) || 0,
          y: parseFloat(document.getElementById('pivot-y').value) || 0
        };
      }
    } else if (mode === 'scaling') {
      params.sx = parseFloat(document.getElementById('sx').value);
      params.sy = parseFloat(document.getElementById('sy').value);
    } else if (mode === 'reflection') {
      params.axis = document.getElementById('reflection-axis').value;
    } else if (mode === 'shear') {
      params.shx = parseFloat(document.getElementById('shx').value);
      params.shy = parseFloat(document.getElementById('shy').value);
    } else if (mode === 'composite') {
      params.queue = [...this.compositeQueue];
    }

    return params;
  }

  resetControls() {
    document.getElementById('tx').value = 0; document.getElementById('tx-val').innerText = '0';
    document.getElementById('ty').value = 0; document.getElementById('ty-val').innerText = '0';
    document.getElementById('angle').value = 0; document.getElementById('angle-val').innerText = '0';
    document.getElementById('sx').value = 1; document.getElementById('sx-val').innerText = '1.00';
    document.getElementById('sy').value = 1; document.getElementById('sy-val').innerText = '1.00';
    document.getElementById('shx').value = 0; document.getElementById('shx-val').innerText = '0.00';
    document.getElementById('shy').value = 0; document.getElementById('shy-val').innerText = '0.00';
    
    document.getElementById('uniform-scale').checked = true;
    document.getElementById('sy').disabled = true;
    document.querySelector('input[name="pivot"][value="origin"]').checked = true;
    document.getElementById('pivot-custom-inputs').classList.add('hidden');
    document.getElementById('pivot-x').value = 0;
    document.getElementById('pivot-y').value = 0;
    document.getElementById('reflection-axis').value = 'x';
  }

  addCompositeStep() {
    const type = document.getElementById('composite-add-type').value;
    // Set a default parameter set for queue
    let params = {};
    let desc = "";
    
    if (type === 'translation') {
      params = { tx: 50, ty: 50 };
      desc = "T(50, 50)";
    } else if (type === 'rotation') {
      params = { angle: 45 };
      desc = "R(45°)";
    } else if (type === 'scaling') {
      params = { sx: 1.5, sy: 1.5 };
      desc = "S(1.5, 1.5)";
    } else if (type === 'reflection') {
      params = { axis: 'x' };
      desc = "Ref(x)";
    } else if (type === 'shear') {
      params = { shx: 0.5, shy: 0 };
      desc = "Sh(0.5, 0)";
    }

    this.compositeQueue.push({ type, params, desc });
    this.renderCompositeQueue();
    this.emitUpdate();
  }

  removeCompositeStep(index) {
    this.compositeQueue.splice(index, 1);
    this.renderCompositeQueue();
    this.emitUpdate();
  }

  renderCompositeQueue() {
    const qEl = document.getElementById('composite-queue');
    qEl.innerHTML = '';
    this.compositeQueue.forEach((step, idx) => {
      const el = document.createElement('div');
      el.className = 'queue-item';
      el.innerHTML = `
        <span>${idx+1}. ${step.desc}</span>
        <span class="queue-item-remove" data-index="${idx}">✖</span>
      `;
      qEl.appendChild(el);
    });

    document.querySelectorAll('.queue-item-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        this.removeCompositeStep(idx);
      });
    });
  }

  emitUpdate() {
    eventBus.emit('preview-transform-2d', this.getTransformParams());
  }
}
