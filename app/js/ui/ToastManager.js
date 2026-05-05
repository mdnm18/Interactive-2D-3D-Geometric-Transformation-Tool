import { eventBus } from '../core/EventBus.js';

export class ToastManager {
  constructor() {
    this.container = document.getElementById('toast-container');
    eventBus.on('show-toast', this.showToast.bind(this));
  }
  
  showToast({ message, type = 'info', duration = 3000 }) {
    if (!this.container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✓';
    else if (type === 'error') icon = '❌';
    
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    
    this.container.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
      toast.classList.add('show');
    }, 10);
    
    // Remove after duration
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        toast.remove();
      }, 300); // Wait for transition
    }, duration);
  }
}
