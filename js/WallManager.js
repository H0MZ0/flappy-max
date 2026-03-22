import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.module.js';

export class WallManager {
  constructor(scene) {
    this.scene = scene;
    this.walls = [];
    
    this.wallInterval = 1800; // ms
    this.wallSpeed = 45.0;
    this.holeRadius = 14;
    this.nextWallTime = 0;

    this.wallMat = new THREE.MeshStandardMaterial({ 
      color: 0x1a1a2e, 
      roughness: 0.6,
      metalness: 0.3,
      transparent: true,
      opacity: 0.95
    });

    this.ringMat = new THREE.MeshStandardMaterial({ 
      color: 0x00b4d8, 
      emissive: 0x00b4d8, 
      emissiveIntensity: 1.5,
      roughness: 0.2
    });
  }

  reset(now) {
    this.walls.forEach(w => this.scene.remove(w));
    this.walls = [];
    this.nextWallTime = now + 1000;
  }

  _spawnWall() {
    const holeY = Math.random() * 20 + 2; 
    const holeZ = Math.random() * 40 - 20; 

    const group = new THREE.Group();

    // Create 2D Shape with a hole
    const shape = new THREE.Shape();
    const wSize = 150; 
    shape.moveTo(-wSize, -wSize);
    shape.lineTo(wSize, -wSize);
    shape.lineTo(wSize, wSize);
    shape.lineTo(-wSize, wSize);
    shape.lineTo(-wSize, -wSize);

    const holePath = new THREE.Path();
    holePath.absarc(holeZ, holeY, this.holeRadius, 0, Math.PI * 2, true);
    shape.holes.push(holePath);

    const geom = new THREE.ExtrudeGeometry(shape, { depth: 2, bevelEnabled: false, curveSegments: 24 });
    const wallMesh = new THREE.Mesh(geom, this.wallMat);
    wallMesh.rotation.y = Math.PI / 2;
    
    const ringGeom = new THREE.TorusGeometry(this.holeRadius, 0.8, 16, 64);
    const ringMesh = new THREE.Mesh(ringGeom, this.ringMat);
    ringMesh.position.set(1, holeY, holeZ); 
    ringMesh.rotation.y = Math.PI / 2;

    group.add(wallMesh);
    group.add(ringMesh);

    group.position.x = 180; 
    group.userData = { holeY, holeZ, scored: false };

    this.scene.add(group);
    this.walls.push(group);
  }

  update(dt, now, birdX, birdY, birdZ, scoreCallback, crashCallback) {
    if (now > this.nextWallTime) {
      this._spawnWall();
      this.nextWallTime = now + this.wallInterval;
    }

    for (let i = this.walls.length - 1; i >= 0; i--) {
      const wall = this.walls[i];
      wall.position.x -= this.wallSpeed * dt;

      // Score
      if (wall.position.x < birdX && !wall.userData.scored) {
        wall.userData.scored = true;
        scoreCallback();
      }

      // Remove
      if (wall.position.x < -60) {
        this.scene.remove(wall);
        this.walls.splice(i, 1);
        continue;
      }

      // Collision
      const dx = Math.abs(wall.position.x - birdX);
      if (dx < 3.0) { 
        const dy = birdY - wall.userData.holeY;
        const dz = birdZ - wall.userData.holeZ;
        const distFromCenter = Math.sqrt(dy * dy + dz * dz);
        
        const birdRadius = 2.5; 
        if (distFromCenter > this.holeRadius - birdRadius) {
          crashCallback();
        }
      }
    }
  }
}