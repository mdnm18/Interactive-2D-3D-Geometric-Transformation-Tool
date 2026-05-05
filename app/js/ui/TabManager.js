import { appState } from '../core/AppState.js';
import { eventBus } from '../core/EventBus.js';

export class TabManager {
  constructor() {
    this.tab2d = document.getElementById('tab-2d');
    this.tab3d = document.getElementById('tab-3d');
    this.view2d = document.getElementById('view-2d');
    this.view3d = document.getElementById('view-3d');
    
    this.bindEvents();
    
    // Initial setup based on state
    this.switchTab(appState.get('mode'));
  }
  
  bindEvents() {
    this.tab2d.addEventListener('click', () => {
      appState.set('mode', '2d');
      this.switchTab('2d');
      eventBus.emit('tab-changed', '2d');
    });
    
    this.tab3d.addEventListener('click', () => {
      appState.set('mode', '3d');
      this.switchTab('3d');
      eventBus.emit('tab-changed', '3d');
    });
  }
  
  switchTab(mode) {
    if (mode === '2d') {
      this.tab2d.classList.add('active');
      this.tab3d.classList.remove('active');
      this.view2d.classList.remove('hidden');
      this.view2d.classList.add('active');
      this.view3d.classList.add('hidden');
      this.view3d.classList.remove('active');
    } else {
      this.tab3d.classList.add('active');
      this.tab2d.classList.remove('active');
      this.view3d.classList.remove('hidden');
      this.view3d.classList.add('active');
      this.view2d.classList.add('hidden');
      this.view2d.classList.remove('active');
    }
  }
}
