import { Matrix2D } from './Matrix2D.js';
import { Shape2D } from './Shape2D.js';

/**
 * @module Transform2D
 * @description Implements 2D geometric transformations using Matrix2D.
 */
export const Transform2D = {
  
  /**
   * Translates vertices.
   * @param {Object[]} vertices 
   * @param {number} tx 
   * @param {number} ty 
   * @returns {Object} { newVertices, matrix, label, symbolicRows, numericRows }
   */
  applyTranslation(vertices, tx, ty) {
    const M = Matrix2D.translation(tx, ty);
    const newVertices = Matrix2D.applyToShape(M, vertices);
    
    return {
      newVertices,
      matrix: M,
      label: `Translation (tx=${tx}, ty=${ty})`,
      symbolicRows: [
        ["1", "0", "tx"],
        ["0", "1", "ty"],
        ["0", "0", "1"]
      ],
      numericRows: Matrix2D.toGrid(M)
    };
  },

  /**
   * Rotates vertices.
   * @param {Object[]} vertices 
   * @param {number} angleDeg 
   * @param {string} pivotType - 'origin'|'centroid'|'custom'
   * @param {Object} customPivot - {x,y} required if pivotType is 'custom'
   * @returns {Object} Result object
   */
  applyRotation(vertices, angleDeg, pivotType, customPivot = {x:0, y:0}) {
    let pivot = {x: 0, y: 0};
    if (pivotType === 'centroid') {
      pivot = Shape2D.centroid(vertices);
    } else if (pivotType === 'custom') {
      pivot = customPivot;
    }

    const M = Matrix2D.rotationAbout(angleDeg, pivot.x, pivot.y);
    const newVertices = Matrix2D.applyToShape(M, vertices);
    
    return {
      newVertices,
      matrix: M,
      label: `Rotation (θ=${angleDeg}°, pivot=${pivotType})`,
      symbolicRows: [
        ["cos(θ)", "-sin(θ)", pivotType==='origin'?"0":"cx(1-c)+s·cy"],
        ["sin(θ)", " cos(θ)", pivotType==='origin'?"0":"cy(1-c)-s·cx"],
        ["0", "0", "1"]
      ],
      numericRows: Matrix2D.toGrid(M)
    };
  },

  /**
   * Scales vertices.
   * @param {Object[]} vertices 
   * @param {number} sx 
   * @param {number} sy 
   * @returns {Object} Result object
   */
  applyScaling(vertices, sx, sy) {
    // Standard scaling from origin
    const M = Matrix2D.scaling(sx, sy);
    const newVertices = Matrix2D.applyToShape(M, vertices);
    
    return {
      newVertices,
      matrix: M,
      label: `Scaling (sx=${sx}, sy=${sy})`,
      symbolicRows: [
        ["sx", "0", "0"],
        ["0", "sy", "0"],
        ["0", "0", "1"]
      ],
      numericRows: Matrix2D.toGrid(M)
    };
  },

  /**
   * Reflects vertices.
   * @param {Object[]} vertices 
   * @param {string} axis - 'x'|'y'|'y=x'|'y=-x'
   * @returns {Object} Result object
   */
  applyReflection(vertices, axis) {
    let M;
    let symRows;
    
    switch (axis) {
      case 'x':
        M = Matrix2D.reflectionX();
        symRows = [["1","0","0"],["0","-1","0"],["0","0","1"]];
        break;
      case 'y':
        M = Matrix2D.reflectionY();
        symRows = [["-1","0","0"],["0","1","0"],["0","0","1"]];
        break;
      case 'y=x':
        M = Matrix2D.reflectionYeqX();
        symRows = [["0","1","0"],["1","0","0"],["0","0","1"]];
        break;
      case 'y=-x':
        M = Matrix2D.reflectionYeqNegX();
        symRows = [["0","-1","0"],["-1","0","0"],["0","0","1"]];
        break;
      default:
        M = Matrix2D.identity();
        symRows = [["1","0","0"],["0","1","0"],["0","0","1"]];
    }

    const newVertices = Matrix2D.applyToShape(M, vertices);
    
    return {
      newVertices,
      matrix: M,
      label: `Reflection (axis: ${axis})`,
      symbolicRows: symRows,
      numericRows: Matrix2D.toGrid(M)
    };
  },

  /**
   * Shears vertices.
   * @param {Object[]} vertices 
   * @param {number} shx 
   * @param {number} shy 
   * @returns {Object} Result object
   */
  applyShear(vertices, shx, shy) {
    // Composite shear = ShearY * ShearX
    const Mx = Matrix2D.shearX(shx);
    const My = Matrix2D.shearY(shy);
    const M = Matrix2D.composite(My, Mx); // Apply X then Y
    
    const newVertices = Matrix2D.applyToShape(M, vertices);
    
    return {
      newVertices,
      matrix: M,
      label: `Shear (shx=${shx}, shy=${shy})`,
      symbolicRows: [
        ["1", "shx", "0"],
        ["shy", "1+shx·shy", "0"],
        ["0", "0", "1"]
      ],
      numericRows: Matrix2D.toGrid(M)
    };
  },

  /**
   * Applies a composite transformation from a list of steps.
   * @param {Object[]} vertices 
   * @param {Object[]} transformList - Array of { type, params }
   * @returns {Object} Result object with intermediate matrices
   */
  applyComposite(vertices, transformList) {
    if (!transformList || transformList.length === 0) {
      const M = Matrix2D.identity();
      return {
        newVertices: [...vertices],
        matrix: M,
        label: 'Composite (Identity)',
        numericRows: Matrix2D.toGrid(M)
      };
    }

    const matrices = [];
    const stepsInfo = [];

    transformList.forEach((step, index) => {
      let M;
      let label;
      
      switch(step.type) {
        case 'translation':
          M = Matrix2D.translation(step.params.tx, step.params.ty);
          label = `T(${step.params.tx}, ${step.params.ty})`;
          break;
        case 'rotation':
          // Simplified for composite builder (assume origin pivot)
          M = Matrix2D.rotation(step.params.angle);
          label = `R(${step.params.angle}°)`;
          break;
        case 'scaling':
          M = Matrix2D.scaling(step.params.sx, step.params.sy);
          label = `S(${step.params.sx}, ${step.params.sy})`;
          break;
        case 'reflection':
          if (step.params.axis === 'x') M = Matrix2D.reflectionX();
          else if (step.params.axis === 'y') M = Matrix2D.reflectionY();
          else if (step.params.axis === 'y=x') M = Matrix2D.reflectionYeqX();
          else M = Matrix2D.reflectionYeqNegX();
          label = `Ref(${step.params.axis})`;
          break;
        case 'shear':
          const Mx = Matrix2D.shearX(step.params.shx);
          const My = Matrix2D.shearY(step.params.shy);
          M = Matrix2D.composite(My, Mx);
          label = `Sh(${step.params.shx}, ${step.params.shy})`;
          break;
      }
      
      matrices.push(M);
      stepsInfo.push({ label, matrix: M });
    });

    // Compute final composite matrix
    const finalM = Matrix2D.composite(...matrices);
    const newVertices = Matrix2D.applyToShape(finalM, vertices);

    return {
      newVertices,
      matrix: finalM,
      label: 'Composite Transformation',
      stepsInfo, // Array of intermediate matrices
      numericRows: Matrix2D.toGrid(finalM)
    };
  }
};
