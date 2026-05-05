/**
 * @module Shape2D
 * @description Provides default shapes and utilities for 2D geometry.
 */

export const Shape2D = {
  /**
   * Default vertices for a triangle.
   * @returns {Object[]} Array of vertices
   */
  triangle: () => [{x:-80, y:-60}, {x:80, y:-60}, {x:0, y:80}],
  
  /**
   * Default vertices for a rectangle.
   * @returns {Object[]} Array of vertices
   */
  rectangle: () => [{x:-80, y:-50}, {x:80, y:-50}, {x:80, y:50}, {x:-80, y:50}],
  
  /**
   * Default vertices for a regular pentagon.
   * @returns {Object[]} Array of vertices
   */
  pentagon: () => {
    const r = 80;
    const verts = [];
    for (let i = 0; i < 5; i++) {
      const angle = (Math.PI / 2) + (i * 2 * Math.PI / 5);
      verts.push({
        x: r * Math.cos(angle),
        y: r * Math.sin(angle)
      });
    }
    return verts;
  },
  
  /**
   * Default vertices for a regular hexagon.
   * @returns {Object[]} Array of vertices
   */
  hexagon: () => {
    const r = 80;
    const verts = [];
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      verts.push({
        x: r * Math.cos(angle),
        y: r * Math.sin(angle)
      });
    }
    return verts;
  },

  /**
   * Get a fresh set of vertices for a standard shape type.
   * @param {string} type - Shape type (triangle, rectangle, pentagon, hexagon)
   * @returns {Object[]} Array of vertices
   */
  reset(type) {
    if (this[type]) return this[type]();
    return this.triangle();
  },

  /**
   * Calculate the centroid of a polygon.
   * @param {Object[]} vertices - Array of {x,y} points
   * @returns {Object} Centroid {x, y}
   */
  centroid(vertices) {
    if (!vertices || vertices.length === 0) return {x: 0, y: 0};
    let sumX = 0;
    let sumY = 0;
    for (const v of vertices) {
      sumX += v.x;
      sumY += v.y;
    }
    return {
      x: sumX / vertices.length,
      y: sumY / vertices.length
    };
  }
};
