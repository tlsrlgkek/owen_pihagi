document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  const FPS = 60;

  // ===== 크기 =====
  const PLAYER_W = 40;
  const PLAYER_H = 50;
  const GAMTI_W = 40;
  const GAMTI_H = 50;

  // ===== 플레이어 =====
  let player_x;
  const player_y = canvas.height - PLAYER_H - 30;
  let key_left = 0;
  let key_right = 0;

  // ===== 게임 상태 =====
  let t = 0;
  let score = 0;
  let gameOver = false;
  let bestScore = localStorage.getItem("bestScore") || 0;

  // ===== 배경음 =====
  const bgm = new Audio("sounds/bgm.mp3");
  bgm.loop = true;
  bgm.volume = 0.4;
  let bgmOn = true;
  let bgmStarted = false;

  // ===== 캐릭터 =====
  const CHARACTERS = [
  { id:1,name:"ari", player:"sprites/char_01_ari/player.png", drop:"sprites/char_01_ari/drop.png" },
  { id:2,name:"shin", player:"sprites/char_02_shin/player.png", drop:"sprites/char_02_shin/drop.png" },
  { id:3,name:"aomi", player:"sprites/char_03_aomi/player.png", drop:"sprites/char_03_aomi/drop.png" },
  { id:4,name:"sio", player:"sprites/char_04_sio/player.png", drop:"sprites/char_04_sio/drop.png" },
  { id:5,name:"take", player:"sprites/char_05_take/player.png", drop:"sprites/char_05_take/drop.png" },
  { id:6,name:"sijo", player:"sprites/char_06_sijo/player.png", drop:"sprites/char_06_sijo/drop.png" },
  { id:7,name:"toyo", player:"sprites/char_07_toyo/player.png", drop:"sprites/char_07_toyo/drop.png" },
  { id:8,name:"hino", player:"sprites/char_08_hino/player.png", drop:"sprites/char_08_hino/drop.png" },
  { id:9,name:"hune", player:"sprites/char_09_hune/player.png", drop:"sprites/char_09_hune/drop.png" },
  { id:10,name:"siju", player:"sprites/char_10_siju/player.png", drop:"sprites/char_10_siju/drop.png" },
  { id:11,name:"sinkisina", player:"sprites/char_11_sinkisina/player.png", drop:"sprites/char_11_sinkisina/drop.png" },
  { id:12,name:"oo", player:"sprites/char_12_oo/player.png", drop:"sprites/char_12_oo/drop.png" }
];

  let spr_player = new Image();
  let spr_gamti = new Image();

  const charSelectScreen = document.getElementById("charSelectScreen");
  const charSelect = document.getElementById("charSelect");
  const canvasContainer = document.getElementById("canvas_container");
  const randomBtn = document.getElementById("randomBtn");
  const bgmBtn = document.getElementById("bgmBtn");

  // ===== BGM =====
  function startBGMIfNeeded() {
    if (!bgmStarted && bgmOn) { bgm.play(); bgmStarted = true; }
  }

  bgmBtn.addEventListener("click", () => {
    startBGMIfNeeded();
    bgmOn = !bgmOn;
    if (bgmOn) bgm.play();
    else bgm.pause();
  });

  // ===== 키보드 입력 =====
  document.addEventListener('keydown', e => {
    if (["ArrowLeft","ArrowRight"].includes(e.key)) e.preventDefault();
    startBGMIfNeeded();
    if(e.key==='ArrowLeft') key_left=1;
    if(e.key==='ArrowRight') key_right=1;
    if((e.key==='r'||e.key==='R') && gameOver) resetGame();
  });
  document.addEventListener('keyup', e => {
    if(e.key==='ArrowLeft') key_left=0;
    if(e.key==='ArrowRight') key_right=0;
  });

  // ===== 모바일 버튼 =====
  const btnLeft = document.getElementById("btnLeft");
  const btnRight = document.getElementById("btnRight");
  btnLeft.addEventListener("touchstart", () => { startBGMIfNeeded(); key_left=1; });
  btnLeft.addEventListener("touchend", ()=>key_left=0);
  btnRight.addEventListener("touchstart", () => { startBGMIfNeeded(); key_right=1; });
  btnRight.addEventListener("touchend", ()=>key_right=0);

  // ===== 감튀 =====
  class Ddong { constructor(x, spd){ this.x=x; this.y=-GAMTI_H; this.spd=spd; } move(){ this.y+=this.spd; } }
  let Ddongs=[];

  function isCollide(px,py,pw,ph,dx,dy,dw,dh){ return !(px+pw<dx || px>dx+dw || py+ph<dy || py>dy+dh); }

  function resetGame(){ player_x=canvas.width/2-PLAYER_W/2; Ddongs=[]; t=0; score=0; gameOver=false; }

  function step(){
    if(gameOver) return;
    if(key_left && player_x>0) player_x-=6;
    if(key_right && player_x<canvas.width-PLAYER_W) player_x+=6;
    t++;
    const level=Math.floor(score/10);
    const spawnInterval=Math.max(15,45-level*3);
    const count=Math.min(5,1+Math.floor(level/2));
    if(t%spawnInterval===0){
      for(let i=0;i<count;i++){
        const x=Math.random()*(canvas.width-GAMTI_W);
        const spd=4+Math.random()*4+level*0.8;
        Ddongs.push(new Ddong(x,spd));
      }
    }
    Ddongs=Ddongs.filter(d=>{
      d.move();
      if(isCollide(player_x,player_y,PLAYER_W,PLAYER_H,d.x,d.y,GAMTI_W,GAMTI_H)){
        gameOver=true;
        if(score>bestScore){ bestScore=score; localStorage.setItem("bestScore",bestScore); }
      }
      if(d.y>canvas.height){ score++; return false; }
      return true;
    });
  }

  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(spr_player,player_x,player_y,PLAYER_W,PLAYER_H);
    Ddongs.forEach(d=>ctx.drawImage(spr_gamti,d.x,d.y,GAMTI_W,GAMTI_H));
    ctx.fillStyle="black"; ctx.font="20px Arial";
    ctx.fillText("Score : "+score,10,30);
    ctx.fillText("Best : "+bestScore,10,55);
    if(gameOver){
      ctx.fillStyle="red"; ctx.font="40px Arial";
      ctx.fillText("GAME OVER",60,canvas.height/2-20);
      ctx.font="20px Arial";
      ctx.fillText("R 키를 눌러 재시작",85,canvas.height/2+20);
    }
  }

  // ===== 캐릭터 버튼 생성 =====
  CHARACTERS.forEach((char)=>{
    const btn=document.createElement("div");
    btn.className="charBtn";
    const img=document.createElement("img");
    img.src=char.player;
    btn.appendChild(img);
    btn.onclick=()=>{
      spr_player.src=char.player;
      spr_gamti.src=char.drop;
      charSelectScreen.style.display="none";
      canvasContainer.style.display="block";
      resetGame();
      setInterval(()=>{ step(); draw(); },1000/FPS);
    };
    charSelect.appendChild(btn);
  });

  // ===== 랜덤 버튼 =====
  randomBtn.onclick=()=>{
    const randomIndex=Math.floor(Math.random()*CHARACTERS.length);
    const char=CHARACTERS[randomIndex];
    spr_player.src=char.player;
    spr_gamti.src=char.drop;
    charSelectScreen.style.display="none";
    canvasContainer.style.display="block";
    resetGame();
    setInterval(()=>{ step(); draw(); },1000/FPS);
  };

});
