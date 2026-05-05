import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { appState } from '../core/AppState.js';
import { eventBus } from '../core/EventBus.js';

export class Scene3D {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.width = this.container.clientWidth;
    this.height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    
    // Render setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.container.appendChild(this.renderer.domElement);

    // Cameras
    const aspect = this.width / this.height;
    this.perspectiveCamera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
    this.perspectiveCamera.position.set(5, 5, 5);
    
    const frustumSize = 8;
    this.orthoCamera = new THREE.OrthographicCamera(
      frustumSize * aspect / -2, frustumSize * aspect / 2, 
      frustumSize / 2, frustumSize / -2, 
      0.1, 100
    );
    this.orthoCamera.position.set(5, 5, 5);
    
    this.activeCamera = this.perspectiveCamera;

    // Controls
    this.controls = new OrbitControls(this.perspectiveCamera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    this.scene.add(directionalLight);

    // Helpers
    this.axesHelper = new THREE.AxesHelper(3);
    this.scene.add(this.axesHelper);
    
    this.gridHelper = new THREE.GridHelper(8, 8, 0x5a6070, 0x3a3f50);
    this.scene.add(this.gridHelper);

    // Object Group
    this.objectGroup = new THREE.Group();
    this.scene.add(this.objectGroup);

    this.setupResizeObserver();
    this.createLabels();

    // Loop
    this.animate = this.animate.bind(this);
    this.animate();
  }

  setupResizeObserver() {
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const rect = entry.contentRect;
        this.width = rect.width;
        this.height = rect.height;
        
        this.renderer.setSize(this.width, this.height);
        
        const aspect = this.width / this.height;
        this.perspectiveCamera.aspect = aspect;
        this.perspectiveCamera.updateProjectionMatrix();
        
        const frustumSize = 8;
        this.orthoCamera.left = -frustumSize * aspect / 2;
        this.orthoCamera.right = frustumSize * aspect / 2;
        this.orthoCamera.top = frustumSize / 2;
        this.orthoCamera.bottom = -frustumSize / 2;
        this.orthoCamera.updateProjectionMatrix();
      }
    });
    observer.observe(this.container);
  }

  switchToOrtho() {
    this.orthoCamera.position.copy(this.perspectiveCamera.position);
    this.orthoCamera.quaternion.copy(this.perspectiveCamera.quaternion);
    this.activeCamera = this.orthoCamera;
    this.controls.object = this.orthoCamera;
    this.controls.update();
  }

  switchToPerspective() {
    this.perspectiveCamera.position.copy(this.orthoCamera.position);
    this.perspectiveCamera.quaternion.copy(this.orthoCamera.quaternion);
    this.activeCamera = this.perspectiveCamera;
    this.controls.object = this.perspectiveCamera;
    this.controls.update();
  }

  createLabels() {
    // We can just overlay DOM labels
    this.labels = {
      x: this.createDOMElement('X', 'var(--accent-orange)'),
      y: this.createDOMElement('Y', 'var(--accent-lime)'),
      z: this.createDOMElement('Z', '#4444ff') // Blue for Z
    };
    this.container.appendChild(this.labels.x);
    this.container.appendChild(this.labels.y);
    this.container.appendChild(this.labels.z);
  }

  createDOMElement(text, color) {
    const div = document.createElement('div');
    div.className = 'canvas-label-3d';
    div.textContent = text;
    div.style.color = color;
    return div;
  }

  updateLabels() {
    if (!appState.get('showAxes3d')) {
      this.labels.x.style.display = 'none';
      this.labels.y.style.display = 'none';
      this.labels.z.style.display = 'none';
      return;
    }
    
    this.labels.x.style.display = 'block';
    this.labels.y.style.display = 'block';
    this.labels.z.style.display = 'block';

    const pX = new THREE.Vector3(3.2, 0, 0);
    const pY = new THREE.Vector3(0, 3.2, 0);
    const pZ = new THREE.Vector3(0, 0, 3.2);

    this.updateLabelPosition(this.labels.x, pX);
    this.updateLabelPosition(this.labels.y, pY);
    this.updateLabelPosition(this.labels.z, pZ);
  }

  updateLabelPosition(label, pos) {
    const vector = pos.clone();
    vector.project(this.activeCamera);
    
    const x = (vector.x * .5 + .5) * this.width;
    const y = (vector.y * -.5 + .5) * this.height;
    
    if (vector.z > 1 || vector.z < -1) {
      label.style.display = 'none';
    } else {
      label.style.display = 'block';
      label.style.transform = `translate(-50%, -50%)`;
      label.style.left = `${x}px`;
      label.style.top = `${y}px`;
    }
  }

  toggleAxes(show) {
    this.axesHelper.visible = show;
  }

  toggleGrid(show) {
    this.gridHelper.visible = show;
  }

  setObject(mainMesh, ghostMesh) {
    // Clear old
    while(this.objectGroup.children.length > 0) { 
      this.objectGroup.remove(this.objectGroup.children[0]); 
    }
    
    if (ghostMesh) this.objectGroup.add(ghostMesh);
    if (mainMesh) this.objectGroup.add(mainMesh);
    
    this.mainMesh = mainMesh;
    this.ghostMesh = ghostMesh;
  }

  animate() {
    this.animationId = requestAnimationFrame(this.animate);
    
    if (appState.get('animate3d') && this.mainMesh) {
      // Auto rotate
      this.mainMesh.rotation.y += 0.005; // ~0.3 deg per frame
    }
    
    this.controls.update();
    this.updateLabels();
    this.renderer.render(this.scene, this.activeCamera);
  }

  getDataURL() {
    // Render one frame to ensure buffer is ready
    this.renderer.render(this.scene, this.activeCamera);
    return this.renderer.domElement.toDataURL('image/png');
  }
}
