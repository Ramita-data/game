const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreNum = document.getElementById('scoreNum');
const levelNum = document.getElementById('levelNum');
const paypalContainer = document.getElementById('paypal-button-container');
const unlockMsg = document.getElementById('unlock-msg');
const adBar = document.getElementById('ad-bar');
const choicesContainer = document.getElementById('choices-container');
const bgMusic = document.getElementById('bgMusic');

let score = Number(localStorage.getItem('score')) || 0;
let level = Number(localStorage.getItem('level')) || 1;
scoreNum.textContent = score;
levelNum.textContent = level;

// Canvas resize
function resizeCanvas(){
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Images
const playerImg = new Image(); playerImg.src = 'player-lantern.png';
const floatingImg = new Image(); floatingImg.src = 'floating-lantern.png';
const obstacleImg = new Image(); obstacleImg.src = 'obstacle.png';
const bgImg = new Image(); bgImg.src = 'background.png';

// Player
let lantern = {x:canvas.width/2, y:canvas.height-80, width:100, height:100, speed:6};
let moveLeft=false, moveRight=false;
document.addEventListener('keydown', e=>{ if(e.key==='ArrowLeft') moveLeft=true; if(e.key==='ArrowRight') moveRight=true; });
document.addEventListener('keyup', e=>{ if(e.key==='ArrowLeft') moveLeft=false; if(e.key==='ArrowRight') moveRight=false; });

// Music
let musicStarted = false;
canvas.addEventListener('pointerdown', ()=>{
  if(!musicStarted){ bgMusic.volume=0.3; bgMusic.play().catch(()=>{}); musicStarted=true; }
});

// Floating lanterns with multiple choice
class FloatingLantern{
  constructor(){
    this.x = Math.random()*(canvas.width-60)+30;
    this.y = -50;
    this.z = Math.random()*200;
    this.width=60; this.height=60;
    this.speed = 1 + level*0.2;
    this.connected=false;
    this.flashRed = false;
    this.flashCounter = 0;
    this.calc = this.generateCalculation();
    this.choices = this.generateChoices();
  }
  generateCalculation(){
    const a = Math.floor(Math.random()*10*level)+1;
    const b = Math.floor(Math.random()*10*level)+1;
    const ops = ['+','-','*'];
    const op = ops[Math.floor(Math.random()*ops.length)];
    let answer = 0;
    switch(op){ case '+': answer=a+b; break; case '-': answer=a-b; break; case '*': answer=a*b; break; }
    return {text:`${a}${op}${b}`, answer};
  }
  generateChoices(){
    let arr = [this.calc.answer];
    while(arr.length<3){
      let val = this.calc.answer + Math.floor(Math.random()*10)-5;
      if(!arr.includes(val)) arr.push(val);
    }
    return arr.sort(()=>Math.random()-0.5);
  }
  update(){ 
    this.y += this.speed + level*0.1;
    if(this.flashRed){ this.flashCounter++; if(this.flashCounter>20){ this.flashRed=false; this.flashCounter=0; } }
  }
  draw(){
    let scale = 1 - this.z/300;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(scale, scale);
    if(this.flashRed){ ctx.globalAlpha = 0.8; ctx.fillStyle = 'red'; ctx.beginPath(); ctx.arc(0,0,this.width/2,0,Math.PI*2); ctx.fill(); }
    ctx.drawImage(floatingImg, -this.width/2, -this.height/2, this.width, this.height);
    ctx.fillStyle='white';
    ctx.font=`${14*scale}px Arial`;
    ctx.textAlign='center';
    ctx.fillText(this.calc.text,0,0);
    ctx.restore();
  }
  showChoices(){
    choicesContainer.innerHTML='';
    this.choices.forEach((val,i)=>{
      const btn = document.createElement('button');
      btn.textContent=val;
      btn.className='choice-btn';
      btn.style.pointerEvents='auto';
      btn.onclick=()=>this.checkAnswer(val);
      choicesContainer.appendChild(btn);
    });
    choicesContainer.style.left = `${this.x}px`;
    choicesContainer.style.top = `${this.y + this.height/2}px`;
    choicesContainer.style.pointerEvents='auto';
  }
  checkAnswer(selected){
    if(selected===this.calc.answer){
      score++; scoreNum.textContent=score; localStorage.setItem('score',score);
    } else { score=Math.max(score-1,0); scoreNum.textContent=score; localStorage.setItem('score',score); this.flashRed=true; }
    this.connected=true;
    choicesContainer.innerHTML=''; choicesContainer.style.pointerEvents='none';
    if(score%5===0){ level++; levelNum.textContent=level; localStorage.setItem('level',level); obstacles.push(new Obstacle()); obstacles.forEach(o=>o.baseSpeed+=0.2);
      if(level===5 && localStorage.getItem('adsRemoved')!=='true'){ paypalContainer.classList.remove('hidden'); setupPayPal(); }
   
