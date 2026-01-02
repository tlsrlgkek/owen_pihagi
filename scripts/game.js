document.addEventListener("DOMContentLoaded", () => {

  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');

  const PLAYER_W = 30, PLAYER_H = 40;
  const GAMTI_W = 30, GAMTI_H = 40;
  let player_x, player_y = canvas.height - PLAYER_H - 30;
  let key_left = 0, key_right = 0;
  let t = 0, score = 0, gameOver = false;
  let Ddongs = [], selectedChar = null;
  let gameRunning = false;
  let gameLoopId = null;

  let spr_player = new Image();
  let spr_gamti = new Image();

  // ===== 최고 기록 =====
  let bestScore = parseInt(localStorage.getItem("bestScore")) || 0;

  // ===== BGM =====
  let bgm = new Audio("sounds/bgm1.mp3");
  bgm.loop = true;
  bgm.volume = 0.4;
  let bgmOn = true, bgmStarted = false;

  // ===== 캐릭터 목록 =====
  const chars = [
    "char_01_ari","char_02_shin","char_03_aomi","char_04_sio",
    "char_05_take","char_06_sijo","char_07_toyo","char_08_hino",
    "char_09_hune","char_10_siju","char_11_sinkisina","char_12_oo"
  ];

  // ===== DOM =====
  const charSelectScreen = document.getElementById("charSelectScreen");
  const canvasContainer = document.getElementById("canvas_container");
  const toMainBtn = document.getElementById("toMainBtn");

  const toggleBGMBtn = document.getElementById("toggleBGM");
  const toggleBGMGameBtn = document.getElementById("toggleBGMGame");

  // ===== 초기화 =====
  function resetGame(){
    player_x = canvas.width/2 - PLAYER_W/2;
    Ddongs = [];
    t = 0;
    score = 0;
    gameOver = false;
    gameRunning = true;
  }

  // ===== BGM 시작 =====
  function startBGMIfNeeded(){
    if(!bgmStarted && bgmOn){ bgm.play(); bgmStarted = true; }
  }

  // ===== 캐릭터 선택 화면 생성 =====
  const charSelectDiv = document.getElementById("charSelect");
  chars.forEach(charName=>{
    const btn = document.createElement("div");
    btn.className = "charBtn";
    const img = document.createElement("img");
    img.src = `sprites/${charName}/player.png`;
    btn.appendChild(img);
    btn.addEventListener("click",()=>startGameWithChar(charName));
    charSelectDiv.appendChild(btn);
  });

  // 랜덤 선택
  document.getElementById("randomBtn").addEventListener("click",()=>{
    const rand = chars[Math.floor(Math.random()*chars.length)];
    startGameWithChar(rand);
  });

  // 메인으로 버튼
  toMainBtn.addEventListener("click",()=>{
    if(gameLoopId) cancelAnimationFrame(gameLoopId);
    gameLoopId = null;
    gameRunning = false;

    canvasContainer.style.display="none";
    charSelectScreen.style.display="block";
    resetGame();
  });

  // ===== BGM 버튼 상태 표시 =====
  function updateBGMButton(btn){
    if(bgmOn){
      btn.textContent = "BGM ON";
      btn.style.backgroundColor = "#4CAF50";
      btn.style.color = "#fff";
    } else {
      btn.textContent = "BGM OFF";
      btn.style.backgroundColor = "#ccc";
      btn.style.color = "#000";
    }
  }

  // BGM ON/OFF 버튼
  toggleBGMBtn.addEventListener("click",()=>{
    bgmOn = !bgmOn;
    if(bgmOn) bgm.play(); else bgm.pause();
    updateBGMButton(toggleBGMBtn);
    updateBGMButton(toggleBGMGameBtn);
  });
  toggleBGMGameBtn.addEventListener("click",()=>{
    bgmOn = !bgmOn;
    if(bgmOn) bgm.play(); else bgm.pause();
    updateBGMButton(toggleBGMBtn);
    updateBGMButton(toggleBGMGameBtn);
  });

  // 초기 상태 반영
  updateBGMButton(toggleBGMBtn);
  updateBGMButton(toggleBGMGameBtn);

  // ===== BGM 선택 (바로 재생) =====
  document.querySelectorAll(".bgmBtnSelect").forEach(btn=>{
    btn.addEventListener("click",()=>{
      if(btn.dataset.src){
        bgm.pause();
        bgm.currentTime = 0;

        bgm = new Audio(btn.dataset.src);
        bgm.loop = true;
        bgm.volume = 0.4;

        if(bgmOn) bgm.play();
        updateBGMButton(toggleBGMBtn);
        updateBGMButton(toggleBGMGameBtn);
      }
    });
  });

  // ===== 키보드 / 모바일 =====
  document.addEventListener('keydown',e=>{
    if(["ArrowLeft","ArrowRight"].includes(e.key)) e.preventDefault();
    if(e.key==="ArrowLeft") key_left=1;
    if(e.key==="ArrowRight") key_right=1;
  });
  document.addEventListener('keyup',e=>{
    if(e.key==="ArrowLeft") key_left=0;
    if(e.key==="ArrowRight") key_right=0;
  });
  document.getElementById("btnLeft").addEventListener("touchstart",()=>key_left=1);
  document.getElementById("btnLeft").addEventListener("touchend",()=>key_left=0);
  document.getElementById("btnRight").addEventListener("touchstart",()=>key_right=1);
  document.getElementById("btnRight").addEventListener("touchend",()=>key_right=0);

  // ===== 감튀 =====
  class Ddong{
    constructor(x,spd){ this.x=x; this.y=-GAMTI_H; this.spd=spd; }
    move(){ this.y += this.spd; }
  }
  function isCollide(px,py,pw,ph,dx,dy,dw,dh){
    return !(px+pw<dx||px>dx+dw||py+ph<dy||py>dy+dh);
  }

  // ===== 게임 시작 =====
  function startGameWithChar(charName){
    if(gameLoopId) cancelAnimationFrame(gameLoopId);
    gameLoopId = null;

    selectedChar = charName;
    charSelectScreen.style.display="none";
    canvasContainer.style.display="block";
    resetGame();

    spr_player.src = `sprites/${charName}/player.png`;
    spr_gamti.src = `sprites/${charName}/drop.png`;

    startBGMIfNeeded();
    gameLoop();
  }

  // ===== 게임 루프 =====
  function gameLoop(){
    if(!gameRunning) return;
    gameLoopId = requestAnimationFrame(gameLoop);

    if(key_left && player_x>0) player_x -= 6;
    if(key_right && player_x<canvas.width-PLAYER_W) player_x += 6;

    t++;
    const level = Math.floor(score/10);
    const spawnInterval = Math.max(15,45 - level*2);
    const count = Math.min(5,1+Math.floor(level/2));

    if(t%spawnInterval===0){
      for(let i=0;i<count;i++){
        const x=Math.random()*(canvas.width-GAMTI_W);
        const spd=4 + Math.random()*2 + level*0.5;
        Ddongs.push(new Ddong(x,spd));
      }
    }

    Ddongs = Ddongs.filter(d=>{
      d.move();
      if(isCollide(player_x,player_y,PLAYER_W,PLAYER_H,d.x,d.y,GAMTI_W,GAMTI_H)){
        gameOver=true;
        gameRunning=false;
        if(score>bestScore){
          bestScore = score;
          localStorage.setItem("bestScore", bestScore);
        }
      }
      if(d.y>canvas.height){ score++; return false; }
      return true;
    });

    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(spr_player,player_x,player_y,PLAYER_W,PLAYER_H);
    Ddongs.forEach(d=>ctx.drawImage(spr_gamti,d.x,d.y,GAMTI_W,GAMTI_H));

    ctx.fillStyle="black";
    ctx.font="20px Arial";
    ctx.textAlign = "left";
    ctx.fillText("Score: "+score,10,30);
    ctx.fillText("Best: "+bestScore,10,55);

    // ===== 게임오버 메시지 (가운데, 폰트 작게) =====
    if(gameOver){
      ctx.fillStyle="red";
      ctx.font="40px Arial";
      ctx.textAlign = "center";
      ctx.fillText("GAME OVER", canvas.width/2, canvas.height/2 - 20);

      ctx.fillStyle="red";
      ctx.font="16px Arial"; // 한 단계 작게
      ctx.textAlign = "center";
      ctx.fillText("R 키 또는 화면 클릭으로 재시작", canvas.width/2, canvas.height/2 + 20);
    }
  }

  // ===== 게임 재시작 (R키 + 화면 클릭) =====
  function setupRestart(){
    // R키
    document.addEventListener("keydown", e => {
      if((e.key === "r" || e.key === "R") && gameOver){
        startGameWithChar(selectedChar);
      }
    });

    // 캔버스 클릭
    canvas.addEventListener("click", () => {
      if(gameOver){
        startGameWithChar(selectedChar);
      }
    });
  }

  setupRestart();

}); // DOMContentLoaded 끝
