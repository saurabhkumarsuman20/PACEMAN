class Pacman {
  constructor(x, y, tileSize, map) {
    this.tileSize = tileSize;
    this.map = map;
    this.x = x + 0.5; // tile coordinates, center
    this.y = y + 0.5;
    this.dir = { x: 0, y: 0 };
    this.nextDir = { x: 0, y: 0 };
    this.speed = 4; // pixels per frame
    this.mouth = 0;
  }

  setDirection(dx, dy) {
    this.nextDir = { x: dx, y: dy };
    // If possible, apply direction immediately so Pacman starts moving without waiting for exact center
    const targetX = Math.floor(this.x + dx);
    const targetY = Math.floor(this.y + dy);
    if (!this.map.isWallAt(targetX, targetY)) {
      this.dir = { x: dx, y: dy };
    }
  }

  _tilePos() {
    return { tx: Math.floor(this.x), ty: Math.floor(this.y) };
  }

  _canMove(dir) {
    const nx = Math.floor(this.x + dir.x * 0.5);
    const ny = Math.floor(this.y + dir.y * 0.5);
    return !this.map.isWallAt(Math.floor(this.x + dir.x), Math.floor(this.y + dir.y));
  }

  update() {
    // Convert position to pixel-space for smooth motion
    const px = this.x * this.tileSize;
    const py = this.y * this.tileSize;

    // Attempt to flip to nextDir if possible when near center of tile
    const centerOffsetX = (this.x - (Math.floor(this.x) + 0.5)) * this.tileSize;
    const centerOffsetY = (this.y - (Math.floor(this.y) + 0.5)) * this.tileSize;

    // If at center-ish, check turn
    if (Math.abs(centerOffsetX) < 2 && Math.abs(centerOffsetY) < 2) {
      if (this.nextDir.x !== this.dir.x || this.nextDir.y !== this.dir.y) {
        if (!this.map.isWallAt(Math.floor(this.x + this.nextDir.x), Math.floor(this.y + this.nextDir.y))) {
          this.dir = { ...this.nextDir };
        }
      }
    }

    // Move
    const speedTiles = this.speed / this.tileSize;
    this.x += this.dir.x * speedTiles;
    this.y += this.dir.y * speedTiles;

    // Prevent moving into walls: simple clamp
    if (this.map.isWallAt(Math.floor(this.x), Math.floor(this.y))) {
      // step back
      this.x -= this.dir.x * speedTiles;
      this.y -= this.dir.y * speedTiles;
      this.dir = { x: 0, y: 0 };
    }

    this.mouth += 0.25;
  }

  draw(ctx) {
    const px = this.x * this.tileSize;
    const py = this.y * this.tileSize;
    const r = this.tileSize * 0.45;
    const mouth = Math.abs(Math.sin(this.mouth)) * 0.5;
    let angle = 0;
    if (this.dir.x === -1) angle = Math.PI;
    if (this.dir.y === 1) angle = Math.PI / 2;
    if (this.dir.y === -1) angle = -Math.PI / 2;

    ctx.fillStyle = '#FFEB3B';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, r, angle + mouth * Math.PI / 2, angle - mouth * Math.PI / 2, false);
    ctx.closePath();
    ctx.fill();
  }
}

if (typeof module !== 'undefined') module.exports = Pacman;
