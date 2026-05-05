/**
 * @module AppState
 * @description Single global state object (singleton) for the transformation tool.
 */
class AppState {
  constructor() {
    if (AppState.instance) {
      return AppState.instance;
    }
    
    this.state = {
      mode: '2d', // '2d' or '3d'
      
      // 2D State
      shape2d: 'triangle',
      transformMode2d: 'translation',
      showOriginal2d: true,
      showMatrix2d: true,
      animate2d: false,
      drawMode2d: false,
      
      // 3D State
      object3d: 'cube',
      projection3d: 'perspective',
      transformMode3d: 'translation',
      showAxes3d: true,
      showGrid3d: true,
      showOriginal3d: true,
      animate3d: false,
    };
    
    AppState.instance = this;
  }

  get(key) {
    return this.state[key];
  }

  set(key, value) {
    this.state[key] = value;
  }
}

export const appState = new AppState();
