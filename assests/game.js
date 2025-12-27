/* Minimal Paceman game glue with highscores: map, loop, input, rendering */
(function() {
  const canvas = document.getElementById('screen');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.querySelector('.hud .scoreValue');
  const rankingList = document.getElementById('rankingList');
  const resetBtn = document.getElementById('resetBtn');
  const playerNameEl = document.querySelector('.hud .playerName');
  const livesEl = document.querySelector('.hud .livesValue');

  const TileSize = 20;
  const mapW = 19;
  const mapH = 21;
  const SCORE_PER_DOT = 10;
  const HS_KEY = 'paceman_highscores';

  class Map {
    constructor(w, h) {
      this.w = w; this.h = h;
      this.tiles = [];
      for (let y=0;y<h;y++){
        this.tiles[y]=[];
        for (let x=0;x<w;x++){
          if (y===0||y===h-1||x===0||x===w-1) this.tiles[y][x] = '#';
          else this.tiles[y][x] = '.';
        }
      }
      for (let y=2;y<h-2;y+=4) for (let x=2;x<w-2;x+=6) this.tiles[y][x]='#';
    }
    isWallAt(x,y){
      if (x<0||y<0||x>=this.w||y>=this.h) return true;
      return this.tiles[y][x]==='#';
    }
  }

  let map, pacman, ghosts, dots;
  let score = 0;
  let stopped = true;
  let lives = 3;
  let playerName = '';

  function createDots(m){
    const s = new Set();
    for (let y=0;y<m.h;y++){
      for (let x=0;x<m.w;x++){
        if (!m.isWallAt(x,y)) s.add(`${x},${y}`);
      }
    }
    return s;
  }

  function updateScore(){ scoreEl.textContent = String(score); }

  function updateHUD(){
    updateScore();
    livesEl.textContent = String(lives);
    playerNameEl.textContent = playerName || '—';
  }

  function saveHighscore(name, sc){
    if (!name) return;
    name = name.trim(); if (!name) return;
    const raw = localStorage.getItem(HS_KEY) || '{}';
    const map = JSON.parse(raw);
    if (!map[name] || sc > map[name]) map[name] = sc;
    localStorage.setItem(HS_KEY, JSON.stringify(map));
    renderRanking();
  }

  function getRanking(){
    const raw = localStorage.getItem(HS_KEY) || '{}';
    const map = JSON.parse(raw);
    const arr = Object.keys(map).map(k=>({name:k,score:map[k]}));
    arr.sort((a,b)=>b.score-a.score);
    return arr;
  }

  function renderRanking(){
    const arr = getRanking();
    rankingList.innerHTML = '';
    if (arr.length===0){ rankingList.innerHTML = '<li>—</li>'; return; }
    const top = arr.slice(0,10);
    for (const r of top){
      const li = document.createElement('li');
      li.textContent = `${r.name} — ${r.score}`;
      rankingList.appendChild(li);
    }
  }

  function initEntities(){
    map = new Map(mapW, mapH);
    canvas.width = map.w * TileSize;
    canvas.height = map.h * TileSize;
    pacman = new Pacman(1,1,TileSize,map);
    ghosts = [ new Ghost(map.w-2, map.h-2, TileSize, map, 'red'), new Ghost(map.w-2,1,TileSize,map,'cyan') ];
    dots = createDots(map);
    score = 0; lives = 3; updateHUD(); renderRanking();
  }

  function drawMap(){
    ctx.fillStyle='#000'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#222';
    for (let y=0;y<map.h;y++){
      for (let x=0;x<map.w;x++){
        if (map.isWallAt(x,y)) ctx.fillRect(x*TileSize,y*TileSize,TileSize,TileSize);
      }
    }
    ctx.fillStyle='#FFD';
    for (const key of dots){
      const [x,y]=key.split(',').map(Number);
      ctx.beginPath(); ctx.arc((x+0.5)*TileSize,(y+0.5)*TileSize,TileSize*0.12,0,Math.PI*2); ctx.fill();
    }
  }

  function update(){
    pacman.update();
    const pTileX = Math.floor(pacman.x);
    const pTileY = Math.floor(pacman.y);
    const key = `${pTileX},${pTileY}`;
    if (dots.has(key)){
      dots.delete(key);
      score += SCORE_PER_DOT; updateScore();
    }
    for (const g of ghosts) g.update();
    for (const g of ghosts){
      const dx = (g.x - pacman.x) * TileSize;
      const dy = (g.y - pacman.y) * TileSize;
      const dist = Math.sqrt(dx*dx+dy*dy);
      if (dist < TileSize*0.6) {
        // lose a life and reset positions or end game
        lives -= 1; updateHUD();
        if (lives > 0) {
          // reset positions only
          pacman.x = 1.5; pacman.y = 1.5; pacman.dir={x:0,y:0};
          for (const g of ghosts) { g.x = map.w-2 + 0.5; g.y = map.h-2 + 0.5; g.dir = {x:0,y:0}; }
          return;
        } else {
          stopped = true;
          setTimeout(()=>{
            saveHighscore(playerName, score);
            showGameOver();
          }, 50);
          return;
        }
      }
    }
  }

  function render(){
    drawMap();
    for (const g of ghosts) g.draw(ctx);
    pacman.draw(ctx);
  }

  function loop(){
    if (stopped) return;
    update(); render();
    if (dots.size === 0) {
      stopped = true;
      setTimeout(()=>{
        saveHighscore(playerName, score);
        showWin();
      }, 10);
      return;
    }
    requestAnimationFrame(loop);
  }

  window.addEventListener('keydown', (e)=>{
    if (e.key === 'ArrowLeft') pacman.setDirection(-1,0);
    if (e.key === 'ArrowRight') pacman.setDirection(1,0);
    if (e.key === 'ArrowUp') pacman.setDirection(0,-1);
    if (e.key === 'ArrowDown') pacman.setDirection(0,1);
  });

  resetBtn.addEventListener('click', ()=>{
    initEntities();
    stopped = false; requestAnimationFrame(loop);
  });

  function askPlayerName(){
    const last = localStorage.getItem('paceman_player') || '';
    const n = prompt('Enter player name:', last) || last || '';
    playerName = n.trim() || 'Player';
    localStorage.setItem('paceman_player', playerName);
    updateHUD();
  }

  function showGameOver(){
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#fff'; ctx.font = '28px sans-serif'; ctx.textAlign='center';
    ctx.fillText('Game Over', canvas.width/2, canvas.height/2 - 20);
    ctx.font = '18px sans-serif'; ctx.fillText(`Score: ${score}`, canvas.width/2, canvas.height/2 + 12);
    ctx.fillText('Click Restart to play again', canvas.width/2, canvas.height/2 + 44);
    renderRanking();
  }

  function showWin(){
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#fff'; ctx.font = '26px sans-serif'; ctx.textAlign='center';
    ctx.fillText('You Win!', canvas.width/2, canvas.height/2 - 10);
    ctx.font = '16px sans-serif'; ctx.fillText(`Score: ${score}`, canvas.width/2, canvas.height/2 + 16);
    ctx.fillText('Click Restart to play again', canvas.width/2, canvas.height/2 + 44);
    renderRanking();
  }

  // start
  askPlayerName();
  initEntities(); stopped = false; requestAnimationFrame(loop);
})();
