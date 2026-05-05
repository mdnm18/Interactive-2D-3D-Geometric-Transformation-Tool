/**
 * @module Matrix2D
 * @description 3×3 homogeneous matrix library for 2D geometric transformations.
 * All matrices stored as row-major 1D arrays of length 9.
 * Point in homogeneous coords: [x, y, 1]^T
 */
export const Matrix2D = {
  /**
   * Creates a 3×3 identity matrix.
   * @returns {number[]} [1,0,0, 0,1,0, 0,0,1]
   */
  identity() {
    return [
      1, 0, 0,
      0, 1, 0,
      0, 0, 1
    ];
  },

  /**
   * Multiplies two 3×3 matrices A and B (A·B).
   * @param {number[]} A - Left matrix (9 elements)
   * @param {number[]} B - Right matrix (9 elements)
   * @returns {number[]} Product matrix (9 elements)
   */
  multiply(A, B) {
    const C = new Array(9);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        C[row * 3 + col] =
          A[row * 3 + 0] * B[0 * 3 + col] +
          A[row * 3 + 1] * B[1 * 3 + col] +
          A[row * 3 + 2] * B[2 * 3 + col];
      }
    }
    return C;
  },

  /**
   * Applies matrix M to point p in homogeneous coordinates.
   * [x'] = M · [x]
   * [y']       [y]
   * [1 ]       [1]
   * @param {number[]} M - 3x3 matrix
   * @param {Object} p - Point {x, y}
   * @returns {Object} Transformed point {x, y}
   */
  applyToPoint(M, p) {
    const x = p.x;
    const y = p.y;
    const w = 1;
    
    const nx = M[0] * x + M[1] * y + M[2] * w;
    const ny = M[3] * x + M[4] * y + M[5] * w;
    // nw = M[6]*x + M[7]*y + M[8]*w; // typically 1 for affine
    
    return { x: nx, y: ny };
  },

  /**
   * Applies matrix M to all vertices in array.
   * @param {number[]} M - 3x3 matrix
   * @param {Object[]} vertices - Array of points [{x, y}, ...]
   * @returns {Object[]} New array of transformed points
   */
  applyToShape(M, vertices) {
    return vertices.map(v => this.applyToPoint(M, v));
  },

  /**
   * Translation matrix.
   * | 1  0  tx |
   * | 0  1  ty |
   * | 0  0  1  |
   * @param {number} tx - X translation
   * @param {number} ty - Y translation
   * @returns {number[]} 3x3 translation matrix
   */
  translation(tx, ty) {
    return [
      1, 0, tx,
      0, 1, ty,
      0, 0, 1
    ];
  },

  /**
   * Rotation matrix about origin.
   * | cos(θ)  -sin(θ)  0 |
   * | sin(θ)   cos(θ)  0 |
   * | 0        0       1 |
   * @param {number} angleDeg - Angle in degrees
   * @returns {number[]} 3x3 rotation matrix
   */
  rotation(angleDeg) {
    const rad = angleDeg * (Math.PI / 180);
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [
      c, -s, 0,
      s,  c, 0,
      0,  0, 1
    ];
  },

  /**
   * Rotation about arbitrary pivot (cx, cy).
   * Equivalent to: T(cx,cy) · R(θ) · T(-cx,-cy)
   * @param {number} angleDeg - Angle in degrees
   * @param {number} cx - Pivot X
   * @param {number} cy - Pivot Y
   * @returns {number[]} 3x3 composite rotation matrix
   */
  rotationAbout(angleDeg, cx, cy) {
    const tToOrigin = this.translation(-cx, -cy);
    const rot = this.rotation(angleDeg);
    const tBack = this.translation(cx, cy);
    return this.composite(tBack, rot, tToOrigin);
  },

  /**
   * Non-uniform scaling matrix.
   * | sx  0   0 |
   * | 0   sy  0 |
   * | 0   0   1 |
   * @param {number} sx - X scale factor
   * @param {number} sy - Y scale factor
   * @returns {number[]} 3x3 scaling matrix
   */
  scaling(sx, sy) {
    return [
      sx, 0, 0,
      0, sy, 0,
      0,  0, 1
    ];
  },

  /**
   * Uniform scaling shorthand.
   * @param {number} s - Scale factor
   * @returns {number[]} 3x3 scaling matrix
   */
  scalingUniform(s) {
    return this.scaling(s, s);
  },
  
  /**
   * Scaling about arbitrary pivot (cx, cy).
   * Equivalent to: T(cx,cy) · S(sx, sy) · T(-cx,-cy)
   * @param {number} sx - X scale
   * @param {number} sy - Y scale
   * @param {number} cx - Pivot X
   * @param {number} cy - Pivot Y
   * @returns {number[]} 3x3 composite scaling matrix
   */
  scalingAbout(sx, sy, cx, cy) {
    const tToOrigin = this.translation(-cx, -cy);
    const scale = this.scaling(sx, sy);
    const tBack = this.translation(cx, cy);
    return this.composite(tBack, scale, tToOrigin);
  },

  /**
   * Reflection about X-axis.
   * | 1   0   0 |
   * | 0  -1   0 |
   * | 0   0   1 |
   * @returns {number[]} 3x3 reflection matrix
   */
  reflectionX() {
    return [
      1,  0, 0,
      0, -1, 0,
      0,  0, 1
    ];
  },

  /**
   * Reflection about Y-axis.
   * |-1   0   0 |
   * | 0   1   0 |
   * | 0   0   1 |
   * @returns {number[]} 3x3 reflection matrix
   */
  reflectionY() {
    return [
      -1, 0, 0,
       0, 1, 0,
       0, 0, 1
    ];
  },

  /**
   * Reflection about line y = x.
   * | 0  1  0 |
   * | 1  0  0 |
   * | 0  0  1 |
   * @returns {number[]} 3x3 reflection matrix
   */
  reflectionYeqX() {
    return [
      0, 1, 0,
      1, 0, 0,
      0, 0, 1
    ];
  },

  /**
   * Reflection about line y = -x.
   * | 0  -1  0 |
   * |-1   0  0 |
   * | 0   0  1 |
   * @returns {number[]} 3x3 reflection matrix
   */
  reflectionYeqNegX() {
    return [
       0, -1, 0,
      -1,  0, 0,
       0,  0, 1
    ];
  },

  /**
   * Shear along X-axis.
   * | 1  shx  0 |
   * | 0   1   0 |
   * | 0   0   1 |
   * @param {number} shx - Shear X factor
   * @returns {number[]} 3x3 shear matrix
   */
  shearX(shx) {
    return [
      1, shx, 0,
      0,   1, 0,
      0,   0, 1
    ];
  },

  /**
   * Shear along Y-axis.
   * | 1    0   0 |
   * | shy  1   0 |
   * | 0    0   1 |
   * @param {number} shy - Shear Y factor
   * @returns {number[]} 3x3 shear matrix
   */
  shearY(shy) {
    return [
        1, 0, 0,
      shy, 1, 0,
        0, 0, 1
    ];
  },

  /**
   * Composite: multiplies all matrices in sequence (left to right conceptually, so M1 * M2 ...).
   * Note: If we apply transforms sequentially p' = Mn(...(M2(M1(p))))
   * Matrix product is Mn · ... · M2 · M1
   * This function takes matrices from first applied to last applied, and computes Mn * ... * M1.
   * @param {...number[]} matrices - Any number of 3×3 matrices (ordered from first applied to last applied)
   * @returns {number[]} Final composite matrix
   */
  composite(...matrices) {
    if (matrices.length === 0) return this.identity();
    let result = matrices[0];
    for (let i = 1; i < matrices.length; i++) {
      // matrices[i] is applied AFTER result, so multiply(matrices[i], result)
      result = this.multiply(matrices[i], result);
    }
    return result;
  },

  /**
   * Formats matrix as a 3×3 string table for display.
   * @param {number[]} M - 9-element matrix
   * @param {number} decimals - Decimal places (default: 3)
   * @returns {string[][]} 3×3 array of formatted strings
   */
  toGrid(M, decimals = 3) {
    const format = (val) => {
      // Avoid -0 and clean up small float errors
      const rounded = Math.round(val * Math.pow(10, decimals)) / Math.pow(10, decimals);
      if (Math.abs(rounded) < 1e-10) return "0";
      return rounded.toString();
    };

    return [
      [format(M[0]), format(M[1]), format(M[2])],
      [format(M[3]), format(M[4]), format(M[5])],
      [format(M[6]), format(M[7]), format(M[8])]
    ];
  }
};
