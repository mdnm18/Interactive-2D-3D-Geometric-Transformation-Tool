import { appState } from '../core/AppState.js';
import { eventBus } from '../core/EventBus.js';

export class ExportManager {
  constructor(canvas2d, scene3d) {
    this.canvas2d = canvas2d;
    this.scene3d = scene3d;
    
    document.getElementById('export-2d').addEventListener('click', () => this.exportImage('2d'));
    document.getElementById('export-3d').addEventListener('click', () => this.exportImage('3d'));
  }
  
  exportImage(mode) {
    try {
      let dataUrl = '';
      if (mode === '2d' && this.canvas2d) {
        dataUrl = this.canvas2d.getDataURL();
      } else if (mode === '3d' && this.scene3d) {
        dataUrl = this.scene3d.getDataURL();
      }
      
      if (!dataUrl) throw new Error('Could not get image data');
      
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `transform-export-${mode}-${new Date().getTime()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      eventBus.emit('show-toast', { 
        message: `Image saved as transform-export-${mode}.png`, 
        type: 'success' 
      });
    } catch (err) {
      console.error(err);
      eventBus.emit('show-toast', { 
        message: 'Failed to export image', 
        type: 'error' 
      });
    }
  }
}
