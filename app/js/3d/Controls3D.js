import { appState } from '../core/AppState.js';
import { eventBus } from '../core/EventBus.js';

export class Controls3D {
  constructor() {
    this.bindDOM();
    this.updateControlsVisibility();
  }

  bindDOM() {
    // Mode Selection
    this.modeRadios = document.querySelectorAll('input[name="mode3d"]');
    this.modeRadios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        appState.set('transformMode3d', e.target.value);
        this.updateControlsVisibility();
        this.emitUpdate();
      });
    });

    // Object Selection
    document.getElementById('object-select').addEventListener('change', (e) => {
      appState.set('object3d', e.target.value);
      eventBus.emit('reset-shape-3d');
    });

    document.getElementById('reset-3d-object').addEventListener('click', () => {
      eventBus.emit('reset-shape-3d');
    });

    // Projection
    document.getElementById('projection-select').addEventListener('change', (e) => {
      appState.set('projection3d', e.target.value);
      eventBus.emit('change-projection-3d', e.target.value);
    });

    // Reset Transform
    document.getElementById('reset-3d').addEventListener('click', () => {
      this.resetControls();
      this.emitUpdate();
    });

    // Translation
    this.bindSlider('tx3', 'tx3-val', true);
    this.bindSlider('ty3', 'ty3-val', true);
    this.bindSlider('tz3', 'tz3-val', true);

    // Rotation
    this.bindSlider('rx', 'rx-val', false);
    this.bindSlider('ry', 'ry-val', false);
    this.bindSlider('rz', 'rz-val', false);

    // Scaling
    this.bindSlider('sx3', 'sx3-val', true);
    this.bindSlider('sy3', 'sy3-val', true);
    this.bindSlider('sz3', 'sz3-val', true);
    
    const uniformScale = document.getElementById('uniform-scale-3d');
    const sxInput = document.getElementById('sx3');
    const syInput = document.getElementById('sy3');
    const szInput = document.getElementById('sz3');
    
    uniformScale.addEventListener('change', (e) => {
      syInput.disabled = e.target.checked;
      szInput.disabled = e.target.checked;
      if (e.target.checked) {
        syInput.value = sxInput.value;
        szInput.value = sxInput.value;
        document.getElementById('sy3-val').innerText = parseFloat(sxInput.value).toFixed(2);
        document.getElementById('sz3-val').innerText = parseFloat(sxInput.value).toFixed(2);
      }
      this.emitUpdate();
    });
    
    sxInput.addEventListener('input', (e) => {
      if (uniformScale.checked) {
        syInput.value = e.target.value;
        szInput.value = e.target.value;
        document.getElementById('sy3-val').innerText = parseFloat(e.target.value).toFixed(2);
        document.getElementById('sz3-val').innerText = parseFloat(e.target.value).toFixed(2);
      }
    });

    // Options
    document.getElementById('show-axes').addEventListener('change', (e) => {
      appState.set('showAxes3d', e.target.checked);
      eventBus.emit('toggle-axes-3d', e.target.checked);
    });

    document.getElementById('show-grid-3d').addEventListener('change', (e) => {
      appState.set('showGrid3d', e.target.checked);
      eventBus.emit('toggle-grid-3d', e.target.checked);
    });

    document.getElementById('show-original-3d').addEventListener('change', (e) => {
      appState.set('showOriginal3d', e.target.checked);
      eventBus.emit('toggle-original-3d', e.target.checked);
    });

    document.getElementById('animate-3d').addEventListener('change', (e) => {
      appState.set('animate3d', e.target.checked);
    });

    // Apply & Undo/Redo
    document.getElementById('apply-3d').addEventListener('click', () => {
      eventBus.emit('apply-transform-3d', this.getTransformParams());
    });
    document.getElementById('undo-3d').addEventListener('click', () => eventBus.emit('undo-3d'));
    document.getElementById('redo-3d').addEventListener('click', () => eventBus.emit('redo-3d'));
  }

  bindSlider(id, valId, isFloat = false) {
    const el = document.getElementById(id);
    const valEl = document.getElementById(valId);
    el.addEventListener('input', (e) => {
      valEl.innerText = isFloat ? parseFloat(e.target.value).toFixed(2) : e.target.value;
      this.emitUpdate();
    });
  }

  updateControlsVisibility() {
    const mode = appState.get('transformMode3d');
    document.querySelectorAll('#view-3d .control-panel-3d').forEach(panel => {
      panel.classList.add('hidden');
      panel.classList.remove('active');
    });
    const activePanel = document.getElementById(`controls-3d-${mode}`);
    if (activePanel) {
      activePanel.classList.remove('hidden');
      activePanel.classList.add('active');
    }
  }

  resetControls() {
    document.getElementById('tx3').value = 0; document.getElementById('tx3-val').innerText = '0.00';
    document.getElementById('ty3').value = 0; document.getElementById('ty3-val').innerText = '0.00';
    document.getElementById('tz3').value = 0; document.getElementById('tz3-val').innerText = '0.00';
    
    document.getElementById('rx').value = 0; document.getElementById('rx-val').innerText = '0';
    document.getElementById('ry').value = 0; document.getElementById('ry-val').innerText = '0';
    document.getElementById('rz').value = 0; document.getElementById('rz-val').innerText = '0';
    
    document.getElementById('sx3').value = 1; document.getElementById('sx3-val').innerText = '1.00';
    document.getElementById('sy3').value = 1; document.getElementById('sy3-val').innerText = '1.00';
    document.getElementById('sz3').value = 1; document.getElementById('sz3-val').innerText = '1.00';
    
    document.getElementById('uniform-scale-3d').checked = true;
    document.getElementById('sy3').disabled = true;
    document.getElementById('sz3').disabled = true;
  }

  getTransformParams() {
    const mode = appState.get('transformMode3d');
    const params = { type: mode };

    if (mode === 'translation') {
      params.tx = parseFloat(document.getElementById('tx3').value);
      params.ty = parseFloat(document.getElementById('ty3').value);
      params.tz = parseFloat(document.getElementById('tz3').value);
    } else if (mode === 'rotation') {
      params.rx = parseInt(document.getElementById('rx').value, 10);
      params.ry = parseInt(document.getElementById('ry').value, 10);
      params.rz = parseInt(document.getElementById('rz').value, 10);
    } else if (mode === 'scaling') {
      params.sx = parseFloat(document.getElementById('sx3').value);
      params.sy = parseFloat(document.getElementById('sy3').value);
      params.sz = parseFloat(document.getElementById('sz3').value);
    }

    return params;
  }

  emitUpdate() {
    eventBus.emit('preview-transform-3d', this.getTransformParams());
  }
}
