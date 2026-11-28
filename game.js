const canvas=document.getElementById('battle'),ctx=canvas.getContext('2d');
const menu=document.getElementById('menu'),message=document.getElementById('message'),hpBar=document.getElementById('hpBar'),hpText=document.getElementById('hpText'),bossBar=document.getElementById('bossBar');
const W=960,H=540;
let state='choice',turn=1,hp=40,bossHp=100,invincible=0,shield=false,slow=false,power=1;
let keys={},player={x:480,y:360,r:9,vx:0,vy:0};
let bullets=[],warnings=[],particles=[],attackTimer=0,attackIndex=-1,dialogTimer=0;
const items=[
 {name:'蒼結晶',sub:'HP+12',use(){hp=Math.min(40,hp+12);return '冷たい光が、衰えを癒やした。'}},
 {name:'予知の羽',sub:'予告+1秒',use(){slow=true;return '羽は未来の風を、少し遅くした。'}},
 {name:'時間砂',sub:'弾速低下',use(){slow=true;return '砂時計が君の回避を支えている。'}},
 {name:'浮遊盾',sub:'被弾1回無効',use(){shield=true;return '空に浮かぶ盾が、最初の槍を受け止める。'}},
 {name:'星の欠片',sub:'攻撃+6',use(){power+=6;return '欠けた星が、新しい軌道を描いた。'}}
];
const bossLines=['予測は、未来を支配するとは限らない。','次の槍、読めるかな？','速さではなく、選択を避けている。','この空間には、隙間が残っている。','まだ終わりではない。'];

function say(text,hold=1500){message.textContent=text;message.style.display='block';dialogTimer=hold}
function showChoices(){state='choice';menu.innerHTML='';for(const n of [{name:'槍を放つ',f:attack},{name:'語りかける',f:talk},{name:'アイテム',f:showItems},{name:'集中',f:focus}]){const b=document.createElement('button');b.textContent=n.name;b.onclick=n.f;menu.appendChild(b)}}
function showItems(){state='items';menu.innerHTML='';items.forEach((it,i)=>{const b=document.createElement('button');b.innerHTML=`${it.name}<br><small>${it.sub}</small>`;b.onclick=()=>useItem(i);menu.appendChild(b)});const back=document.createElement('button');back.textContent='戻る';back.onclick=showChoices;menu.appendChild(back)}
function useItem(i){say(items[i].use(),1400);state='busy';menu.innerHTML='';setTimeout(()=>startDodge(),1700)}
function attack(){state='busy';say('槍は静かに、その軌道を選んだ。',900);menu.innerHTML='';bossHp=Math.max(0,bossHp-10-power);setTimeout(()=>startDodge(),900)}
function talk(){state='busy';say(['教導者は、君の疑問に目を細めた。','「逃げ続けるのは、選ぶことと似ている」','「予測できないものを、君は信じるのか」'][turn%3],1300);menu.innerHTML='';setTimeout(()=>startDodge(),1400)}
function focus(){slow=true;say('集中した。次の予測が少し長く見える。',1300);state='busy';menu.innerHTML='';setTimeout(()=>startDodge(),1400)}

function startDodge(){if(bossHp<=0){end(true);return}message.style.display='none';state='dodge';bullets=[];warnings=[];player.x=480;player.y=360;invincible=0;let types=['line','fan','fall','cross','orbit'];attackIndex=(attackIndex+1)%types.length;createAttack(types[attackIndex]);attackTimer=slow?300:220;slow=false}
function warning(x1,y1,x2,y2,t=70){warnings.push({x1,y1,x2,y2,t,max:t})}
function createAttack(type){if(type==='line'){const a=Math.random()*Math.PI*2;const x1=480-Math.cos(a)*700,y1=360-Math.sin(a)*700,x2=480+Math.cos(a)*700,y2=360+Math.sin(a)*700;warning(x1,y1,x2,y2,95);setTimeout(()=>bullets.push({x:x1,y:y1,vx:Math.cos(a)*9,vy:Math.sin(a)*9,r:7,life:180}),1500)}
 if(type==='fan'){const a=5.1+Math.random()*1.9;for(let i=-2;i<=2;i++)warning(480,250,480+Math.cos(a+i*.18)*600,250+Math.sin(a+i*.18)*600,85);setTimeout(()=>{for(let i=-2;i<=2;i++){const v=a+i*.18;bullets.push({x:480,y:250,vx:Math.cos(v)*7,vy:Math.sin(v)*7,r:7,life:200})}},1450)}
 if(type==='fall'){for(let i=0;i<5;i++){const x=150+i*165;warning(x,-20,x,440,100);setTimeout(()=>bullets.push({x,y:-20,vx:0,vy:9,r:10,life:100}),1550)} }
 if(type==='cross'){for(let i=-1;i<=1;i++){warning(-20,180+i*100,980,180+i*100,90);warning(300+i*180,-20,300+i*180,560,90)}setTimeout(()=>{for(let i=-1;i<=1;i++){bullets.push({x:-20,y:180+i*100,vx:10,vy:0,r:8,life:120});bullets.push({x:300+i*180,y:-20,vx:0,vy:10,r:8,life:120})}},1500)}
 if(type==='orbit'){const a=Math.atan2(player.y-360,player.x-480);for(let i=-2;i<=2;i++)warning(480,360,480+Math.cos(a+i*.16)*650,360+Math.sin(a+i*.16)*650,110);setTimeout(()=>{for(let i=-2;i<=2;i++){const v=a+i*.16;bullets.push({x:480,y:360,vx:Math.cos(v)*6.2,vy:Math.sin(v)*6.2,r:7,life:190})}},1650)} }

function hit(){if(invincible>0)return;if(shield){shield=false;say('浮遊盾が槍を弾いた。',900);invincible=60;return}hp-=5;invincible=90;particles.push({x:player.x,y:player.y,n:20});say(hp>0?'ダメージを受けた。': '力が途切れた。',700);if(hp<=0)setTimeout(()=>end(false),500)}
function end(win){state='end';bullets=[];say(win?'虚空の教導者は、槍を静かに降ろした。':'回廊は静かに、君を記憶から消した。',99999);menu.innerHTML='';const b=document.createElement('button');b.textContent='もう一度';b.onclick(()=>location.reload());menu.appendChild(b)}

function update(){if(keys.ArrowLeft||keys.a||keys.left)player.vx=-3;if(keys.ArrowRight||keys.d||keys.right)player.vx=3;if(keys.ArrowUp||keys.w||keys.up)player.vy=-3;if(keys.ArrowDown||keys.s||keys.down)player.vy=3;if(!((keys.ArrowLeft||keys.a||keys.left)||(keys.ArrowRight||keys.d||keys.right)))player.vx*=.8;if(!((keys.ArrowUp||keys.w||keys.up)||(keys.ArrowDown||keys.s||keys.down)))player.vy*=.8;
 if(state==='dodge'||invincible>0){player.x=Math.max(30,Math.min(930,player.x+(player.vx||0)));player.y=Math.max(70,Math.min(500,player.y+(player.vy||0)));}
 invincible=Math.max(0,invincible-1);if(dialogTimer>0){dialogTimer--;if(dialogTimer===0&&state==='busy')message.style.display='none'}
 warnings.forEach(w=>w.t--);warnings=warnings.filter(w=>w.t>0);
 bullets.forEach(b=>{b.x+=b.vx;b.y+=b.vy;b.life--;if(Math.hypot(b.x-player.x,b.y-player.y)<b.r+player.r&&state==='dodge')hit()});bullets=bullets.filter(b=>b.life>0&&b.x>-50&&b.x<W+50&&b.y>-50&&b.y<H+50);
 if(state==='dodge'){attackTimer--;if(attackTimer<=0){say(bossLines[turn%bossLines.length],1200);state='busy';turn++;menu.innerHTML='';setTimeout(()=>{if(bossHp<=0)end(true);else{message.style.display='none';showChoices()}},1400)}}
 particles.forEach(p=>p.n--);particles=particles.filter(p=>p.n>0);updateHud()}

function updateHud(){hpBar.style.width=(Math.max(0,hp)/40*100)+'%';hpText.textContent=`${Math.max(0,hp)} / 40`;bossBar.style.width=bossHp+'%'}
function drawChar(x,y,t=0){ctx.save();ctx.translate(x,y);ctx.shadowBlur=12;ctx.shadowColor='#64baff';ctx.fillStyle='#bfe7ff';ctx.beginPath();ctx.arc(0,-31,14,0,Math.PI*2);ctx.fill();ctx.fillStyle='#202d55';ctx.fillRect(-12,-16,24,31);ctx.fillStyle='#67bdf4';ctx.fillRect(-16,15,32,6);ctx.fillStyle='#e9f7ff';ctx.fillRect(-9,-40,18,5);ctx.restore()}
function draw(){ctx.fillStyle='#090918';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#15152b';ctx.lineWidth=1;for(let x=0;x<W;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 ctx.save();ctx.strokeStyle='rgba(255,255,255,.14)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(480,420,120,24,0,0,Math.PI*2);ctx.stroke();ctx.restore();drawChar(480,300,turn);drawChar(player.x,player.y+18,turn);
 ctx.save();for(const w of warnings){const alpha=Math.max(.15,w.t/w.max);ctx.strokeStyle=`rgba(255,${Math.floor(170*w.t/w.max)},${Math.floor(90*w.t/w.max)},${alpha})`;ctx.lineWidth=3;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(w.x1,w.y1);ctx.lineTo(w.x2,w.y2);ctx.stroke()}ctx.restore();
 ctx.fillStyle='#fff';for(const b of bullets){ctx.shadowBlur=12;ctx.shadowColor='#75bfff';ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.vy,b.vx));ctx.beginPath();ctx.moveTo(-16,-4);ctx.lineTo(12,-4);ctx.lineTo(20,0);ctx.lineTo(12,4);ctx.lineTo(-16,4);ctx.closePath();ctx.fill();ctx.restore()}ctx.shadowBlur=0;
 for(const p of particles){ctx.fillStyle='#75ccff';ctx.fillRect(p.x+(Math.random()-0.5)*40,p.y+(Math.random()-0.5)*40,4,4)}ctx.restore();requestAnimationFrame(loop)}
function loop(){update();draw()} 
addEventListener('keydown',e=>{keys[e.key]=true;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.prevent.preventDefault()});addEventListener('keyup',e=>keys[e.key]=false);
document.querySelectorAll('#touch button').forEach(b=>{const k=b.dataset.key;const go=()=>keys[k]=true,stop=()=>keys[k]=false;b.addPointerCapture?.(1);b.addEventListener('pointerdown',go);b.addEventListener('pointerup',stop);b.addEventListener('pointercancel',stop)});
showChoices();updateHud();loop();
