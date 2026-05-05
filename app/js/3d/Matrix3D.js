/**
 * @module Matrix3D
 * @description 4×4 homogeneous matrix library for 3D geometric transformations.
 * All matrices stored as row-major 1D arrays of length 16.
 */
export const Matrix3D = {
  /**
   * Creates a 4×4 identity matrix.
   * @returns {number[]} 16-element array
   */
  identity() {
    return [
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    ];
  },

  /**
   * Multiplies two 4×4 matrices A and B (A·B).
   * @param {number[]} A - Left matrix
   * @param {number[]} B - Right matrix
   * @returns {number[]} Product matrix
   */
  multiply(A, B) {
    const C = new Array(16);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        C[row * 4 + col] =
          A[row * 4 + 0] * B[0 * 4 + col] +
          A[row * 4 + 1] * B[1 * 4 + col] +
          A[row * 4 + 2] * B[2 * 4 + col] +
          A[row * 4 + 3] * B[3 * 4 + col];
      }
    }
    return C;
  },

  /**
   * Applies matrix M to point p in homogeneous coordinates.
   * @param {number[]} M - 4x4 matrix
   * @param {Object} p - Point {x, y, z}
   * @returns {Object} Transformed point {x, y, z}
   */
  applyToPoint(M, p) {
    const x = p.x;
    const y = p.y;
    const z = p.z;
    const w = 1;
    
    const nx = M[0] * x + M[1] * y + M[2] * z + M[3] * w;
    const ny = M[4] * x + M[5] * y + M[6] * z + M[7] * w;
    const nz = M[8] * x + M[9] * y + M[10] * z + M[11] * w;
    
    return { x: nx, y: ny, z: nz };
  },

  /**
   * Translation matrix.
   * @returns {number[]} 4x4 matrix
   */
  translation(tx, ty, tz) {
    return [
      1, 0, 0, tx,
      0, 1, 0, ty,
      0, 0, 1, tz,
      0, 0, 0, 1
    ];
  },

  /**
   * Rotation matrix about X-axis.
   * @returns {number[]} 4x4 matrix
   */
  rotationX(angleDeg) {
    const rad = angleDeg * (Math.PI / 180);
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [
      1, 0,  0, 0,
      0, c, -s, 0,
      0, s,  c, 0,
      0, 0,  0, 1
    ];
  },

  /**
   * Rotation matrix about Y-axis.
   * @returns {number[]} 4x4 matrix
   */
  rotationY(angleDeg) {
    const rad = angleDeg * (Math.PI / 180);
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [
       c, 0, s, 0,
       0, 1, 0, 0,
      -s, 0, c, 0,
       0, 0, 0, 1
    ];
  },

  /**
   * Rotation matrix about Z-axis.
   * @returns {number[]} 4x4 matrix
   */
  rotationZ(angleDeg) {
    const rad = angleDeg * (Math.PI / 180);
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [
      c, -s, 0, 0,
      s,  c, 0, 0,
      0,  0, 1, 0,
      0,  0, 0, 1
    ];
  },

  /**
   * Scaling matrix.
   * @returns {number[]} 4x4 matrix
   */
  scaling(sx, sy, sz) {
    return [
      sx,  0,  0, 0,
       0, sy,  0, 0,
       0,  0, sz, 0,
       0,  0,  0, 1
    ];
  },

  /**
   * Composite: multiplies all matrices in sequence (left to right conceptually).
   * Result = Mn * ... * M1
   * @param {...number[]} matrices
   * @returns {number[]} Final composite matrix
   */
  composite(...matrices) {
    if (matrices.length === 0) return this.identity();
    let result = matrices[0];
    for (let i = 1; i < matrices.length; i++) {
      result = this.multiply(matrices[i], result);
    }
    return result;
  },

  /**
   * Formats matrix as a 4×4 string table for display.
   * @param {number[]} M - 16-element matrix
   * @param {number} decimals - Decimal places
   * @returns {string[][]} 4×4 array of strings
   */
  toGrid(M, decimals = 3) {
    const format = (val) => {
      const rounded = Math.round(val * Math.pow(10, decimals)) / Math.pow(10, decimals);
      if (Math.abs(rounded) < 1e-10) return "0";
      return rounded.toString();
    };

    return [
      [format(M[0]), format(M[1]), format(M[2]), format(M[3])],
      [format(M[4]), format(M[5]), format(M[6]), format(M[7])],
      [format(M[8]), format(M[9]), format(M[10]), format(M[11])],
      [format(M[12]), format(M[13]), format(M[14]), format(M[15])]
    ];
  }
};
