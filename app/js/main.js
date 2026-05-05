import { appState } from './core/AppState.js';
import { eventBus } from './core/EventBus.js';
import { History } from './core/History.js';

// 2D
import { Canvas2D } from './2d/Canvas2D.js';
import { Shape2D } from './2d/Shape2D.js';
import { Transform2D } from './2d/Transform2D.js';
import { Controls2D } from './2d/Controls2D.js';
import { Matrix2D } from './2d/Matrix2D.js';

// 3D
import { Scene3D } from './3d/Scene3D.js';
import { Object3DBuilder } from './3d/Object3D.js';
import { Transform3D } from './3d/Transform3D.js';
import { Controls3D } from './3d/Controls3D.js';
import { Matrix3D } from './3d/Matrix3D.js';

// UI
import { TabManager } from './ui/TabManager.js';
import { MatrixPanel } from './ui/MatrixPanel.js';
import { ToastManager } from './ui/ToastManager.js';
import { ExportManager } from './ui/ExportManager.js';

const isDev = false;
if (!isDev) {
  // Override console.log in production
  console.log = function() {};
}

class App {
  constructor() {
    this.history2d = new History(30);
    this.history3d = new History(30);
    
    // Core state and shape caches
    this.originalVertices2d = [];
    this.currentVertices2d = [];
    this.currentMatrix2d = Matrix2D.identity();
    
    this.mainMesh3d = null;
    this.ghostMesh3d = null;
    this.currentMatrix3d = Matrix3D.identity();

    this.init();
  }

  init() {
    // UI Managers
    this.tabManager = new TabManager();
    this.toastManager = new ToastManager();
    this.matrixPanel = new MatrixPanel();
    
    // Init 2D Subsystem
    const canvasEl = document.getElementById('canvas-2d');
    this.canvas2d = new Canvas2D(canvasEl);
    this.controls2d = new Controls2D();
    
    // Init 3D Subsystem
    this.scene3d = new Scene3D('canvas-3d-wrapper');
    this.controls3d = new Controls3D();

    // Export Manager
    this.exportManager = new ExportManager(this.canvas2d, this.scene3d);

    this.bindGlobalEvents();
    
    // Initial Render
    this.resetShape2D();
    this.resetShape3D();
    
    // Simulate first tab switch to fix 3D sizing
    eventBus.emit('tab-changed', appState.get('mode'));
  }

  bindGlobalEvents() {
    // Tab changes
    eventBus.on('tab-changed', (mode) => {
      if (mode === '3d') {
        // Force resize update for three.js when becoming visible
        window.dispatchEvent(new Event('resize'));
      }
    });

    // --- 2D EVENTS ---
    eventBus.on('reset-shape-2d', () => this.resetShape2D());
    eventBus.on('render-2d', () => {
      this.canvas2d.render(
        this.currentVertices2d, 
        this.originalVertices2d, 
        { showOriginal: appState.get('showOriginal2d'), animate: false }
      );
    });
    eventBus.on('preview-transform-2d', (params) => this.previewTransform2D(params));
    eventBus.on('apply-transform-2d', (params) => this.applyTransform2D(params));
    eventBus.on('undo-2d', () => this.history2d.undo());
    eventBus.on('redo-2d', () => this.history2d.redo());
    
    eventBus.on('toggle-draw-mode-2d', (isDraw) => {
      this.canvas2d.setDrawMode(isDraw);
      if (!isDraw) {
        // Finished drawing
        const customVerts = this.canvas2d.getDrawVertices();
        if (customVerts.length >= 3) {
          this.originalVertices2d = [...customVerts];
          this.currentVertices2d = [...customVerts];
          this.history2d.clear();
          this.updateMatrixPanel2D({
            matrix: Matrix2D.identity(),
            label: "Custom Polygon",
            numericRows: Matrix2D.toGrid(Matrix2D.identity())
          });
          eventBus.emit('render-2d');
          eventBus.emit('show-toast', { message: 'Custom shape created', type: 'success' });
        } else {
          // Invalid shape, reset to previous
          eventBus.emit('render-2d');
          eventBus.emit('show-toast', { message: 'Shape needs at least 3 points. Resetting.', type: 'error' });
        }
      }
    });

    // --- 3D EVENTS ---
    eventBus.on('reset-shape-3d', () => this.resetShape3D());
    eventBus.on('change-projection-3d', (proj) => {
      if (proj === 'orthographic') this.scene3d.switchToOrtho();
      else this.scene3d.switchToPerspective();
    });
    eventBus.on('toggle-axes-3d', (show) => this.scene3d.toggleAxes(show));
    eventBus.on('toggle-grid-3d', (show) => this.scene3d.toggleGrid(show));
    eventBus.on('toggle-original-3d', (show) => {
      if (this.ghostMesh3d) this.ghostMesh3d.visible = show;
    });
    eventBus.on('preview-transform-3d', (params) => this.previewTransform3D(params));
    eventBus.on('apply-transform-3d', (params) => this.applyTransform3D(params));
    eventBus.on('undo-3d', () => this.history3d.undo());
    eventBus.on('redo-3d', () => this.history3d.redo());

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') {
          if (e.shiftKey) {
            appState.get('mode') === '2d' ? this.history2d.redo() : this.history3d.redo();
          } else {
            appState.get('mode') === '2d' ? this.history2d.undo() : this.history3d.undo();
          }
        } else if (e.key === 'y') {
          appState.get('mode') === '2d' ? this.history2d.redo() : this.history3d.redo();
        }
      }
    });
  }

  // ---- 2D LOGIC ----
  resetShape2D() {
    const type = appState.get('shape2d');
    this.originalVertices2d = Shape2D.reset(type);
    this.currentVertices2d = [...this.originalVertices2d];
    this.currentMatrix2d = Matrix2D.identity();
    this.history2d.clear();
    
    this.controls2d.resetControls();
    
    const result = {
      matrix: Matrix2D.identity(),
      label: "Identity (Reset)",
      numericRows: Matrix2D.toGrid(Matrix2D.identity())
    };
    
    this.updateMatrixPanel2D(result);
    eventBus.emit('render-2d');
  }

  previewTransform2D(params) {
    if (appState.get('drawMode2d')) return;
    const result = this.computeTransform2D(this.currentVertices2d, params);
    
    this.canvas2d.render(
      result.newVertices, 
      this.originalVertices2d, 
      { showOriginal: appState.get('showOriginal2d'), animate: false }
    );
    this.updateMatrixPanel2D(result);
  }

  applyTransform2D(params) {
    if (appState.get('drawMode2d')) return;
    
    const oldVerts = [...this.currentVertices2d];
    const oldMatrix = [...this.currentMatrix2d];
    
    const result = this.computeTransform2D(this.currentVertices2d, params);
    
    // Command pattern for History
    const command = {
      label: result.label,
      undo: () => {
        this.currentVertices2d = [...oldVerts];
        this.currentMatrix2d = [...oldMatrix];
        eventBus.emit('render-2d');
        // Since we don't store previous step's UI matrix perfectly, just show identity or hide
        this.updateMatrixPanel2D({
          matrix: Matrix2D.identity(),
          label: "Undo Applied",
          numericRows: Matrix2D.toGrid(Matrix2D.identity())
        });
        eventBus.emit('show-toast', { message: 'Undo successful', type: 'info' });
      },
      redo: () => {
        this.currentVertices2d = [...result.newVertices];
        this.currentMatrix2d = Matrix2D.composite(result.matrix, oldMatrix);
        eventBus.emit('render-2d');
        this.updateMatrixPanel2D(result);
        eventBus.emit('show-toast', { message: 'Redo successful', type: 'info' });
      }
    };
    
    // Execute
    this.currentVertices2d = [...result.newVertices];
    this.currentMatrix2d = Matrix2D.composite(result.matrix, oldMatrix);
    
    this.history2d.push(command);
    
    this.canvas2d.render(
      this.currentVertices2d, 
      this.originalVertices2d, 
      { showOriginal: appState.get('showOriginal2d'), animate: appState.get('animate2d') }
    );
    
    this.updateMatrixPanel2D(result);
    eventBus.emit('show-toast', { message: `Applied: ${result.label}`, type: 'success' });
    this.controls2d.resetControls();
  }

  computeTransform2D(vertices, params) {
    switch(params.type) {
      case 'translation': return Transform2D.applyTranslation(vertices, params.tx, params.ty);
      case 'rotation': return Transform2D.applyRotation(vertices, params.angle, params.pivotType, params.customPivot);
      case 'scaling': return Transform2D.applyScaling(vertices, params.sx, params.sy);
      case 'reflection': return Transform2D.applyReflection(vertices, params.axis);
      case 'shear': return Transform2D.applyShear(vertices, params.shx, params.shy);
      case 'composite': return Transform2D.applyComposite(vertices, params.queue);
      default: return { newVertices: vertices, matrix: Matrix2D.identity(), label: 'Unknown' };
    }
  }

  updateMatrixPanel2D(data) {
    eventBus.emit('matrix-updated-2d', data);
  }

  // ---- 3D LOGIC ----
  resetShape3D() {
    const type = appState.get('object3d');
    const colorStr = 'var(--accent-cyan)';
    const ghostColorStr = 'var(--accent-orange)';
    
    if (type === 'cube') {
      this.mainMesh3d = Object3DBuilder.createCube(colorStr, false);
      this.ghostMesh3d = Object3DBuilder.createCube(ghostColorStr, true);
    } else {
      this.mainMesh3d = Object3DBuilder.createPyramid(colorStr, false);
      this.ghostMesh3d = Object3DBuilder.createPyramid(ghostColorStr, true);
    }
    
    this.ghostMesh3d.visible = appState.get('showOriginal3d');
    this.scene3d.setObject(this.mainMesh3d, this.ghostMesh3d);
    
    this.currentMatrix3d = Matrix3D.identity();
    this.history3d.clear();
    this.controls3d.resetControls();
    
    const result = {
      matrix: Matrix3D.identity(),
      label: "Identity (Reset)",
      numericRows: Matrix3D.toGrid(Matrix3D.identity())
    };
    this.updateMatrixPanel3D(result);
  }

  previewTransform3D(params) {
    // Reset main mesh to ghost's state (identity relative) then apply
    this.mainMesh3d.position.set(0,0,0);
    this.mainMesh3d.rotation.set(0,0,0);
    this.mainMesh3d.scale.set(1,1,1);
    
    const result = this.computeTransform3D(this.mainMesh3d, params);
    this.updateMatrixPanel3D(result);
  }

  applyTransform3D(params) {
    const oldPos = this.mainMesh3d.position.clone();
    const oldRot = this.mainMesh3d.rotation.clone();
    const oldScale = this.mainMesh3d.scale.clone();
    const oldMatrix = [...this.currentMatrix3d];

    const result = this.computeTransform3D(this.mainMesh3d, params);
    const newPos = this.mainMesh3d.position.clone();
    const newRot = this.mainMesh3d.rotation.clone();
    const newScale = this.mainMesh3d.scale.clone();
    
    const command = {
      label: result.label,
      undo: () => {
        this.mainMesh3d.position.copy(oldPos);
        this.mainMesh3d.rotation.copy(oldRot);
        this.mainMesh3d.scale.copy(oldScale);
        this.updateMatrixPanel3D({
          matrix: Matrix3D.identity(),
          label: "Undo Applied",
          numericRows: Matrix3D.toGrid(Matrix3D.identity())
        });
        eventBus.emit('show-toast', { message: 'Undo successful', type: 'info' });
      },
      redo: () => {
        this.mainMesh3d.position.copy(newPos);
        this.mainMesh3d.rotation.copy(newRot);
        this.mainMesh3d.scale.copy(newScale);
        this.updateMatrixPanel3D(result);
        eventBus.emit('show-toast', { message: 'Redo successful', type: 'info' });
      }
    };
    
    this.history3d.push(command);
    
    eventBus.emit('show-toast', { message: `Applied: ${result.label}`, type: 'success' });
    this.controls3d.resetControls();
    
    this.mainMesh3d.updateMatrix();
    this.mainMesh3d.geometry.applyMatrix4(this.mainMesh3d.matrix);
    this.mainMesh3d.position.set(0,0,0);
    this.mainMesh3d.rotation.set(0,0,0);
    this.mainMesh3d.scale.set(1,1,1);
  }

  computeTransform3D(mesh, params) {
    switch(params.type) {
      case 'translation': return Transform3D.applyTranslation3D(mesh, params.tx, params.ty, params.tz);
      case 'rotation': return Transform3D.applyRotationXYZ(mesh, params.rx, params.ry, params.rz);
      case 'scaling': return Transform3D.applyScaling3D(mesh, params.sx, params.sy, params.sz);
      default: return { matrix: Matrix3D.identity(), label: 'Unknown' };
    }
  }

  updateMatrixPanel3D(data) {
    eventBus.emit('matrix-updated-3d', data);
  }
}

// Bootstrap
window.addEventListener('DOMContentLoaded', () => {
  new App();
});
