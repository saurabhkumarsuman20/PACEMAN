class Ghost {
  constructor(x, y, tileSize, map, color = 'red') {
    this.tileSize = tileSize;
    this.map = map;
    this.x = x + 0.5;
    this.y = y + 0.5;
    this.dir = { x: 0, y: 0 };
    // slower, smoother speed for a more polished feel
    this.speed = 2; // pixels/frame (reduced)
    this.color = color;
    this._turnBias = 0.95; // bias to keep going straight
  }

  update() {
    // If stuck or at intersection, pick a new random valid direction
    // prefer continuing current direction when possible for smoother movement
    if (this.dir.x !== 0 || this.dir.y !== 0) {
      const nx = Math.floor(this.x + this.dir.x);
      const ny = Math.floor(this.y + this.dir.y);
      if (!this.map.isWallAt(nx, ny) && Math.random() < this._turnBias) {
        // keep going
      } else {
        // pick from available turns (exclude immediate reverse if possible)
        const options = [];
        const dirs = [ {x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1} ];
        for (const d of dirs) {
          if (!this.map.isWallAt(Math.floor(this.x + d.x), Math.floor(this.y + d.y))) options.push(d);
        }
        if (options.length) this.dir = options[Math.floor(Math.random() * options.length)];
      }
    } else if (Math.random() < 0.01 || (this.dir.x === 0 && this.dir.y === 0)) {
      const options = [];
      const dirs = [ {x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1} ];
      for (const d of dirs) {
        if (!this.map.isWallAt(Math.floor(this.x + d.x), Math.floor(this.y + d.y))) options.push(d);
      }
      if (options.length) this.dir = options[Math.floor(Math.random() * options.length)];
    }

    const speedTiles = this.speed / this.tileSize;
    this.x += this.dir.x * speedTiles;
    this.y += this.dir.y * speedTiles;

    if (this.map.isWallAt(Math.floor(this.x), Math.floor(this.y))) {
      this.x -= this.dir.x * speedTiles;
      this.y -= this.dir.y * speedTiles;
      this.dir = { x: 0, y: 0 };
    }
  }

  draw(ctx) {
    const px = this.x * this.tileSize;
    const py = this.y * this.tileSize;
    const r = this.tileSize * 0.45;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(px, py, r, Math.PI, 0);
    ctx.lineTo(px + r, py + r);
    ctx.lineTo(px - r, py + r);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(px - r/3, py - r/3, r/5,0,Math.PI*2); ctx.arc(px + r/3, py - r/3, r/5,0,Math.PI*2); ctx.fill();
  }
}

if (typeof module !== 'undefined') module.exports = Ghost;
