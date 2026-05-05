import * as THREE from 'three';

/**
 * @module Object3D
 * @description Provides geometry builders for 3D meshes.
 */
export const Object3DBuilder = {
  createCube(colorStr, isGhost = false) {
    const geometry = new THREE.BoxGeometry(2, 2, 2);
    
    // Wireframe edges
    const edges = new THREE.EdgesGeometry(geometry);
    
    let material;
    if (isGhost) {
      material = new THREE.LineDashedMaterial({ 
        color: new THREE.Color(colorStr), 
        dashSize: 0.1, 
        gapSize: 0.05 
      });
    } else {
      material = new THREE.LineBasicMaterial({ 
        color: new THREE.Color(colorStr),
        linewidth: 2 // note: WebGL often ignores linewidth > 1 but we set it anyway
      });
    }
    
    const lines = new THREE.LineSegments(edges, material);
    if (isGhost) lines.computeLineDistances();
    
    // Transparent solid faces
    const faceMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorStr),
      transparent: true,
      opacity: 0.05,
      side: THREE.DoubleSide
    });
    const faces = new THREE.Mesh(geometry, faceMaterial);
    
    const group = new THREE.Group();
    group.add(lines);
    group.add(faces);
    
    return group;
  },

  createPyramid(colorStr, isGhost = false) {
    // Vertices: apex (0,1.5,0), base corners: (±1,−0.75,±1)
    const vertices = new Float32Array([
       0,  1.5,  0, // 0: Apex
       1, -0.75,  1, // 1: Base Front-Right
      -1, -0.75,  1, // 2: Base Front-Left
      -1, -0.75, -1, // 3: Base Back-Left
       1, -0.75, -1  // 4: Base Back-Right
    ]);
    
    // Define triangles for faces
    const indices = [
      0, 2, 1, // Front face
      0, 3, 2, // Left face
      0, 4, 3, // Back face
      0, 1, 4, // Right face
      1, 2, 3, // Base 1
      1, 3, 4  // Base 2
    ];
    
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const edges = new THREE.EdgesGeometry(geometry);
    
    let material;
    if (isGhost) {
      material = new THREE.LineDashedMaterial({ 
        color: new THREE.Color(colorStr), 
        dashSize: 0.1, 
        gapSize: 0.05 
      });
    } else {
      material = new THREE.LineBasicMaterial({ color: new THREE.Color(colorStr) });
    }
    
    const lines = new THREE.LineSegments(edges, material);
    if (isGhost) lines.computeLineDistances();
    
    const faceMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorStr),
      transparent: true,
      opacity: 0.05,
      side: THREE.DoubleSide
    });
    const faces = new THREE.Mesh(geometry, faceMaterial);
    
    const group = new THREE.Group();
    group.add(lines);
    group.add(faces);
    
    return group;
  }
};
