import { Matrix3D } from './Matrix3D.js';

export const Transform3D = {
  applyTranslation3D(mesh, tx, ty, tz) {
    const M = Matrix3D.translation(tx, ty, tz);
    mesh.position.set(tx, ty, tz);
    
    return {
      matrix: M,
      label: `Translation (tx=${tx}, ty=${ty}, tz=${tz})`,
      symbolicRows: [
        ["1", "0", "0", "tx"],
        ["0", "1", "0", "ty"],
        ["0", "0", "1", "tz"],
        ["0", "0", "0", "1"]
      ],
      numericRows: Matrix3D.toGrid(M)
    };
  },

  applyRotationX(mesh, angleDeg) {
    const M = Matrix3D.rotationX(angleDeg);
    const rad = angleDeg * Math.PI / 180;
    mesh.rotation.set(rad, 0, 0); // euler order XYZ
    
    return {
      matrix: M,
      label: `Rotation X (θ=${angleDeg}°)`,
      symbolicRows: [
        ["1", "0", "0", "0"],
        ["0", "cos(θ)", "-sin(θ)", "0"],
        ["0", "sin(θ)", "cos(θ)", "0"],
        ["0", "0", "0", "1"]
      ],
      numericRows: Matrix3D.toGrid(M)
    };
  },

  applyRotationY(mesh, angleDeg) {
    const M = Matrix3D.rotationY(angleDeg);
    const rad = angleDeg * Math.PI / 180;
    mesh.rotation.set(0, rad, 0);
    
    return {
      matrix: M,
      label: `Rotation Y (θ=${angleDeg}°)`,
      symbolicRows: [
        ["cos(θ)", "0", "sin(θ)", "0"],
        ["0", "1", "0", "0"],
        ["-sin(θ)", "0", "cos(θ)", "0"],
        ["0", "0", "0", "1"]
      ],
      numericRows: Matrix3D.toGrid(M)
    };
  },

  applyRotationZ(mesh, angleDeg) {
    const M = Matrix3D.rotationZ(angleDeg);
    const rad = angleDeg * Math.PI / 180;
    mesh.rotation.set(0, 0, rad);
    
    return {
      matrix: M,
      label: `Rotation Z (θ=${angleDeg}°)`,
      symbolicRows: [
        ["cos(θ)", "-sin(θ)", "0", "0"],
        ["sin(θ)", "cos(θ)", "0", "0"],
        ["0", "0", "1", "0"],
        ["0", "0", "0", "1"]
      ],
      numericRows: Matrix3D.toGrid(M)
    };
  },

  applyRotationXYZ(mesh, rx, ry, rz) {
    const Mx = Matrix3D.rotationX(rx);
    const My = Matrix3D.rotationY(ry);
    const Mz = Matrix3D.rotationZ(rz);
    
    // Mathematically extrinsic composite is Mz * My * Mx (applied left to right as Mx then My then Mz)
    const M = Matrix3D.composite(Mz, My, Mx);
    
    mesh.rotation.set(
      rx * Math.PI / 180, 
      ry * Math.PI / 180, 
      rz * Math.PI / 180,
      'ZYX' // applying Z then Y then X
    );

    return {
      matrix: M,
      label: `Composite Rotation`,
      stepsInfo: [
        { label: `Rx(${rx}°)`, matrix: Mx },
        { label: `Ry(${ry}°)`, matrix: My },
        { label: `Rz(${rz}°)`, matrix: Mz }
      ],
      numericRows: Matrix3D.toGrid(M)
    };
  },

  applyScaling3D(mesh, sx, sy, sz) {
    const M = Matrix3D.scaling(sx, sy, sz);
    mesh.scale.set(sx, sy, sz);
    
    return {
      matrix: M,
      label: `Scaling (sx=${sx}, sy=${sy}, sz=${sz})`,
      symbolicRows: [
        ["sx", "0", "0", "0"],
        ["0", "sy", "0", "0"],
        ["0", "0", "sz", "0"],
        ["0", "0", "0", "1"]
      ],
      numericRows: Matrix3D.toGrid(M)
    };
  }
};
