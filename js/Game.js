import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.module.js';
import { Bird } from './Bird.js';
import { WallManager } from './WallManager.js';
import { InputHandler } from './InputHandler.js';

export class Game {
  constructor(uiCallbacks) {
    this.ui = uiCallbacks;
    this.score = 0;
    this.isPlaying = false;
    this.isGameOver = false;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0a1a);
    this.scene.fog = new THREE.FogExp2(0x0a0a1a, 0.007);

    this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
    
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    document.body.appendChild(this.renderer.domElement);

    this.clock = new THREE.Clock();

    this.input = new InputHandler();

    this._initEnvironment();
    
    this.bird = new Bird(this.scene);
    this.wallManager = new WallManager(this.scene);

    window.addEventListener('resize', this._onResize.bind(this));

    this.renderer.setAnimationLoop(this._animate.bind(this));
  }

  _initEnvironment() {
    const dirLight = new THREE.DirectionalLight(0xffeedd, 1.2);
    dirLight.position.set(-20, 50, 20);
    this.scene.add(dirLight);

    const ambientLight = new THREE.AmbientLight(0x404060, 1.5);
    this.scene.add(ambientLight);

    this.gridHelper = new THREE.GridHelper(1000, 50, 0x00f3ff, 0x00f3ff);
    this.gridHelper.position.y = -18;
    this.scene.add(this.gridHelper);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1000, 1000),
      new THREE.MeshStandardMaterial({ color: 0x0f0f1a, roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -18.2;
    this.scene.add(ground);
  }

  start() {
    this.isPlaying = true;
    this.isGameOver = false;
    this.score = 0;
    this.ui.updateScore(this.score);
    
    this.input.setPlaying(true);
    
    const now = performance.now();
    this.bird.reset();
    this.wallManager.reset(now);

    this.camera.position.set(this.bird.group.position.x - 35, this.bird.group.position.y + 8, 0);
    
    this.clock.start();
  }

  _gameOver() {
    if (this.isGameOver) return;
    this.isPlaying = false;
    this.isGameOver = true;
    this.input.setPlaying(false);
    
    // Crash juice - bump bird up and spin it
    this.bird.velY = 20; 
    
    setTimeout(() => {
      this.ui.showGameOver(this.score);
    }, 1000); // Show UI after a 1 second death animation
  }

  _onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  _animate() {
    const dt = Math.min(this.clock.getDelta(), 0.1);
    const time = this.clock.getElapsedTime();
    const now = performance.now();

    if (!this.isGameOver) {
      this.gridHelper.position.x -= this.wallManager.currentSpeed * dt;
      // Wrap exactly at -20 (the width of one grid square: 1000 / 50 = 20)
      if (this.gridHelper.position.x <= -20) {
        this.gridHelper.position.x += 20;
      }
    }

    if (!this.isPlaying && !this.isGameOver) {
      // Cinematic idle pan
      this.camera.position.x = this.bird.group.position.x - 30;
      this.camera.position.y = 12;
      this.camera.position.z = Math.sin(time) * 10;
      this.camera.lookAt(this.bird.group.position.x + 30, 10, 0);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (this.isGameOver) {
      // Death animation loop
      this.bird.velY += this.bird.gravity * dt;
      this.bird.group.position.y += this.bird.velY * dt;
      this.bird.group.rotation.x += 10 * dt;
      this.bird.group.rotation.y += 15 * dt;
      this.bird.group.rotation.z += 8 * dt;
      
      this.camera.position.y += (this.bird.group.position.y - this.camera.position.y) * 2 * dt;
      this.camera.lookAt(this.bird.group.position.x, this.bird.group.position.y, this.bird.group.position.z);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    // Input handling
    if (this.input.consumeFlap()) {
      this.bird.flap();
    }

    // Dynamic difficulty
    const difficultyMultiplier = 1 + (this.score * 0.05);

    // Update bird
    this.bird.update(dt, this.input, time, difficultyMultiplier);

    // Floor/Ceiling collision
    if (this.bird.group.position.y < -16 || this.bird.group.position.y > 60) {
      this._gameOver();
    }

    // Update walls
    this.wallManager.update(
      dt, 
      now, 
      this.bird.group.position.x, 
      this.bird.group.position.y, 
      this.bird.group.position.z,
      this.score,
      () => {
        this.score++;
        this.ui.updateScore(this.score);
      },
      () => this._gameOver()
    );

    // Camera Tracking
    this.camera.position.x = this.bird.group.position.x - 32;
    this.camera.position.y += (this.bird.group.position.y + 6 - this.camera.position.y) * 4 * dt;
    this.camera.position.z += (this.bird.group.position.z * 0.6 - this.camera.position.z) * 3 * dt;
    this.camera.lookAt(this.bird.group.position.x + 60, this.camera.position.y - 2, this.bird.group.position.z * 0.5);

    this.renderer.render(this.scene, this.camera);
  }
}