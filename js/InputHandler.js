export class InputHandler {
  constructor() {
    this.keys = { left: false, right: false, up: false };
    this.flapTriggered = false; // Used for single flap action
    this.isPlaying = false;
    
    this._initEvents();
  }

  setPlaying(isPlaying) {
    this.isPlaying = isPlaying;
  }

  // Returns true if flap was pressed this frame, then resets it
  consumeFlap() {
    if (this.flapTriggered) {
      this.flapTriggered = false;
      return true;
    }
    return false;
  }

  _initEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (this.isPlaying) {
          e.preventDefault();
          if (!this.keys.up) {
            this.flapTriggered = true;
          }
          this.keys.up = true;
        }
      }
      
      if (this.isPlaying) {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        this.keys.up = false;
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
    });

    // Touch / Mouse Controls (Split Screen into Thirds)
    const handlePointerDown = (e) => {
      if (e.target.tagName === 'BUTTON' || !this.isPlaying) return;
      e.preventDefault();
      
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const width = window.innerWidth;
      
      if (clientX < width * 0.3) {
        this.keys.left = true;
      } else if (clientX > width * 0.7) {
        this.keys.right = true;
      } else {
        if (!this.keys.up) {
          this.flapTriggered = true;
        }
        this.keys.up = true;
      }
    };

    const handlePointerUp = (e) => {
      this.keys.left = false;
      this.keys.right = false;
      this.keys.up = false;
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('touchstart', handlePointerDown, { passive: false });
    window.addEventListener('touchend', handlePointerUp);
  }
}