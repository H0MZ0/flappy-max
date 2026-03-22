import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.module.js';

export class Bird {
  constructor(scene) {
    this.group = new THREE.Group();
    this.scene = scene;
    
    // Physics properties
    this.velY = 0;
    this.velZ = 0;
    this.gravity = -45.0;
    this.flapForce = 22.0;
    this.zAccel = 120.0;
    this.zFriction = 4.0;
    
    this._buildModel();
    scene.add(this.group);
  }

  _buildModel() {
    // Body
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xffd369, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(5, 2.5, 3.5), bodyMat);
    this.group.add(body);

    // Nose/Beak
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xff4444, roughness: 0.5 });
    const beak = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3, 4), beakMat);
    beak.rotation.z = -Math.PI / 2;
    beak.position.set(3.5, 0, 0);
    this.group.add(beak);

    // Jet engine / Tail
    const tailMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50 });
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.5, 0.5), tailMat);
    tail.position.set(-2.5, 1, 0);
    this.group.add(tail);

    // Wings
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.6 });
    
    this.wingR = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 4), wingMat);
    this.wingR.position.set(0, 0, 3);
    this.wingR.geometry.translate(0, 0, 1.5);
    this.group.add(this.wingR);

    this.wingL = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 4), wingMat);
    this.wingL.position.set(0, 0, -3);
    this.wingL.geometry.translate(0, 0, -1.5);
    this.group.add(this.wingL);
  }

  reset() {
    this.velY = this.flapForce * 0.4;
    this.velZ = 0;
    this.group.position.set(-10, 10, 0);
    this.group.rotation.set(0, 0, 0);
  }

  flap() {
    this.velY = this.flapForce;
  }

  update(dt, input, time, difficultyMultiplier = 1) {
    // Y Axis (Gravity)
    this.velY += this.gravity * dt;
    this.group.position.y += this.velY * dt;

    // Z Axis (Steering) - Scale acceleration with difficulty
    const currentZAccel = this.zAccel * difficultyMultiplier;

    if (input.keys.left) this.velZ -= currentZAccel * dt;
    if (input.keys.right) this.velZ += currentZAccel * dt;
    
    // Friction
    this.velZ -= this.velZ * this.zFriction * dt;
    this.group.position.z += this.velZ * dt;

    // Constrain Z movement
    if (this.group.position.z > 35) { this.group.position.z = 35; this.velZ = 0; }
    if (this.group.position.z < -35) { this.group.position.z = -35; this.velZ = 0; }

    // Pitch (Nose Up/Down)
    this.group.rotation.z = THREE.MathUtils.lerp(
      this.group.rotation.z,
      THREE.MathUtils.clamp(this.velY * 0.04, -0.6, 0.6),
      12 * dt
    );

    // Bank/Roll (Wings Tilt based on Z velocity)
    this.group.rotation.x = THREE.MathUtils.lerp(
      this.group.rotation.x,
      -this.velZ * 0.08,
      10 * dt
    );

    // Flap animation
    const flapSpeed = this.velY > 0 ? 30 : 5;
    const flapAngle = Math.sin(time * flapSpeed) * 0.6;
    this.wingR.rotation.x = flapAngle;
    this.wingL.rotation.x = -flapAngle;
  }
}