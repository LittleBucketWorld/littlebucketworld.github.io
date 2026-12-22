const titles=['Safety First!','Wash Your Hands!','Helper Certificate'],pics=['safe','wash','award']
pages.innerHTML=titles.map((t,n)=>'<button onclick="reader('+n+')"><img alt="" src="'+pics[n]+'.webp">'+t+'</button>').join('')
for(let [x,y] of [[2,12],[37,15],[2,76],[35,84],[95,68],[90,12]]){
let b=document.createElement('i'),s=20+Math.random()*36
b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+s+'px;height:'+s+'px;animation-delay:-'+Math.random()*6+'s'
b.onclick=()=>b.animate([{scale:1},{scale:1.7,opacity:0},{scale:0,opacity:0},{scale:1}],900)
bubbles.append(b)}
const modal=document.querySelector('dialog')
function show(html){
 panel.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function reader(n){
 const descriptions=['Ask a grown-up for help. Use a soft cloth. Leave cleaning products to grown-ups. Wash your hands when you finish.','Wet your hands and add soap. Scrub for 20 seconds, rinse and dry with a clean towel.','A printable Little Bucket Helper certificate with spaces for a name, date and parent signature.']
 show('<h2>'+titles[n]+'</h2><div class="sheet"><img onclick="this.classList.toggle(\'zoom\')" src="'+pics[n]+'.webp" alt="'+descriptions[n]+'"></div><small>Page '+[10,11,16][n]+' · Tap the page to zoom</small><div class=row>'+(n?'<button onclick="reader('+(n-1)+')">Previous</button>':'')+'<button class=yellow onclick="window.print()">Print</button>'+(n<2?'<button onclick="reader('+(n+1)+')">Next page</button>':'<button onclick="game()">Play I Spy</button>')+'</div>')
}
function adults(){
 show('<h2>Reading Together</h2><p>Start with the safety page. Ask your little helper, “Which job could we do together? Which one is just for me?”</p><p>Try a cleanup challenge in Mary’s playroom, then pick one toy at home and put it away together. Print the certificate and write in your helper’s name.</p><div class=row><button onclick="reader(0)">Read together</button><button class=yellow onclick="reader(2)">Get certificate</button></div>')
}
function dedication(){
 show('<h2>A Dedication</h2><p>In loving memory of my mother, Renee LeJean Pope, whose love and lessons will live on through generations.</p><p>To my children and every little helper with big dreams. Never forget that no dream is too big and no helping hand is too small.</p><p>With love, Mary’L Pope</p>')
}
let stars=new Set()
try{stars=new Set(JSON.parse(localStorage.bucketStars||'[]'))}catch{}
function earn(i){
 if(i!==undefined)stars.add(i)
 try{localStorage.bucketStars=JSON.stringify([...stars])}catch{}
 document.querySelectorAll('.friends button').forEach((b,j)=>b.classList.toggle('won',stars.has(j)))
 score.innerHTML=stars.size===3?'<button style="margin:auto" onclick="reader(2)">All three stars! Get your certificate</button>':stars.size+' of 3 stars earned'
}
earn()
function finish(i){
 earn(i)
 show('<div class="portrait '+(i===1?'mom':'gran')+'"></div><h2>You earned a star!</h2><p>'+stars.size+' of 3 rooms complete</p><div class=row><button onclick="modal.close();location.hash=\'world\'">Choose a room</button><button class=yellow onclick="reader(2)">Certificate</button></div>')
}
function matchGame(){
 show('<div class="portrait mom"></div><h2>Laundry Match</h2><p>Turn over two cards to find a pair.</p><div class=grid></div><p aria-live=polite id=pairs>0 of 4 pairs</p>')
 let deck=Array.from('🧦👕🧤🩳🧦👕🧤🩳'),first,busy=false,count=0
 const status=document.querySelector('#pairs')
 while(deck.length){
 const icon=deck.splice(Math.floor(Math.random()*deck.length),1)[0],b=document.createElement('button')
 b.textContent='?';panel.querySelector('.grid').append(b)
 b.onclick=()=>{
 if(busy||b===first)return
 b.textContent=icon
 if(!first){first=b;return}
 if(first.textContent===icon){
 b.disabled=first.disabled=true;first=null;status.textContent=++count+' of 4 pairs'
 if(count===4)setTimeout(()=>{if(modal.open&&status.isConnected)finish(1)},550)
 }else{busy=true;setTimeout(()=>{first.textContent=b.textContent='?';first=null;busy=false},850)}
 }
 }
}
function scrub(){
 show('<div class="portrait gran"></div><h2>Bubble Countdown</h2><p>Wet your hands and add soap. Ask a grown-up to start the timer. Scrub along with Grandma!</p><div id=seconds>20</div><button id=startScrub>Start scrubbing</button>')
 const clock=document.querySelector('#seconds'),start=document.querySelector('#startScrub')
 start.onclick=()=>{
 start.remove()
 const end=Date.now()+20000
 const timer=setInterval(()=>{
 if(!clock.isConnected||!modal.open){clearInterval(timer);return}
 clock.textContent=Math.ceil((end-Date.now())/1000)
 if(Date.now()>=end){clearInterval(timer);clock.textContent='★';panel.querySelector('p').textContent='Rinse your hands and dry them with a clean towel.';panel.insertAdjacentHTML('beforeend','<button onclick="finish(2)">All done!</button>')}
 },150)
 }
}

for(const [key,label] of [['direct','Buy direct'],['amazon','Buy on Amazon']]){
 const a=document.createElement('a')
 a.textContent=label
 if(shop[key].startsWith('https://')) a.href=shop[key]
 else a.textContent+=' · Coming soon'
 document.querySelector('#store').append(a)
}
function intro(){
 show('<div class=opening><h2>The Little Bucket Series</h2><div class=cast><b></b><b></b><b></b></div><button class=yellow onclick="modal.close()">Let’s explore!</button></div>')
 modal.classList.add('intro')
 const cast=panel.querySelector('.cast')
 let timer,finished=false
 function play(){
   if(finished||document.hidden)return
   cast.classList.add('playing')
   timer=setTimeout(()=>modal.close(),4500)
 }
 function visibility(){
   clearTimeout(timer)
   if(!document.hidden)play()
 }
 modal.addEventListener('close',()=>{
   finished=true
   clearTimeout(timer)
   document.removeEventListener('visibilitychange',visibility)
   modal.classList.remove('intro')
 },{once:true})
 const art=new Image()
 art.src='stickers.png'
 Promise.race([art.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,5000))]).then(()=>{
   if(finished)return
   document.addEventListener('visibilitychange',visibility)
   play()
 })
}
intro()
function game(){
 show('<h2>Room Rescue</h2><div id=task aria-live=polite>Drag each item home or tap it, then its box.</div><div id=board></div><strong id=points>0 / 11</strong>')
 const board=document.querySelector('#board'),task=document.querySelector('#task')
 let selected,total=0
 function add(kind,x,y,t){
 const b=document.createElement('button')
 b.className=kind;b.style.left=x+'%';b.style.top=y+'%';b.textContent=t;board.append(b);return b
 }
 function done(b){
 b.remove();selected=null
 points.textContent=++total+' / 11'
 task.textContent=total<9?'Great job! Keep sorting.':'Rub or tap each muddy spot to wipe it away.'
 if(total===9)for(const x of [30,70]){
 let spot=add('mud',x,80,'🐾'),count=0
 function wipe(){spot.style.opacity=1-++count*.23;if(count===3)done(spot)}
 spot.onclick=wipe;spot.onpointermove=e=>{if(e.buttons&&spot.isConnected)wipe()}
 }
 if(total===11){
 earn(0)
 show('<div class=winner></div><h2>You did it!</h2><p>Eleven jobs done. Mary’s room is sparkling clean!</p><div class=row><button onclick="game()">Play again</button><button class=yellow onclick="reader(2)">Certificate</button></div>')
 }
 }
 const bins=['Toys','Books','Laundry'].map((t,i)=>{
 const bin=add('bin',17+33*i,46,t)
 bin.onclick=()=>{
 if(!selected)return
 if(selected.typeId!==i){task.textContent='Try '+['the toy box','the bookshelf','the laundry basket'][selected.typeId]+'!';return}
 bin.animate([{scale:1},{scale:1.12},{scale:1}],350)
 const saved=document.createElement('div')
 saved.className='saved'
 const [x,y,w,cut]=[[10,37,14,11],[24,40,15,24],[54,41,11,0],[49,51,13,0],[77,36,14,19],[90,36,11,21],[18,38,12,12],[84,34,14,12],[61,51,11,0]][+selected.dataset.sprite]
 saved.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;clip-path:inset(0 0 '+cut+'% 0);background-position:'+selected.style.backgroundPosition
 saved.style.backgroundImage=selected.style.backgroundImage;board.append(saved)
 done(selected)
 }
 return bin
 })
 const items=Array.from('🧸🚗📕📚👕🧦')
 items.push('toy','clothes','notebook')
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 const sprites=[0,1,2,3,4,5,pick([6,7,8]),pick([9,10]),11]
 const spots=[[9,65],[30,71],[47,64],[69,69],[90,63],[14,87],[39,89],[58,83],[84,88]]
 let positions=spots.map((_,i)=>i)
 items.forEach((icon,j)=>{
 let n=positions.splice(Math.floor(Math.random()*positions.length),1)[0]
 const b=add('thing',spots[n][0]+Math.random()*3-1.5,spots[n][1]+Math.random()*3-1.5,icon)
 b.typeId=[0,0,1,1,2,2,0,2,1][j];const sprite=sprites[j];if(sprite>5)b.style.backgroundImage='url(extra.png)'
 b.setAttribute('aria-label',['Teddy bear','Toy car','Storybook','Books','Shirt','Socks','Ball','Rubber duck','Toy plane','Shorts','Towel','Notebook'][sprite])
 b.textContent=''
 b.dataset.sprite=j
 b.style.backgroundPosition=(sprite%3*50)+'% '+(sprite%6<3?0:100)+'%'
 b.style.width=n<5?'16%':'20%'
 b.style.height=b.style.width
 let start
 function choose(){selected?.classList.remove('chosen');selected=b;b.classList.add('chosen');task.textContent='Where does this go? '+b.getAttribute('aria-label')}
 b.onclick=e=>{if(e.detail===0)choose()}
 b.onpointerdown=e=>{if(!e.isPrimary)return;choose();start=e;b.setPointerCapture(e.pointerId)}
 b.onpointermove=e=>{if(!start)return;b.style.transform='translate('+(e.clientX-start.clientX)+'px,'+(e.clientY-start.clientY)+'px)'}
 b.onpointercancel=()=>{start=null;b.style.transform=''}
 b.onpointerup=e=>{
 if(!start)return
 b.onpointercancel()
 bins.find(bin=>{const r=bin.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom})?.click()
 }
 })
}
function renderShop(data){applyExtras(data.extra);
 const header=document.querySelector('#book h2'),description=document.querySelector('#book p'),notice=document.querySelector('.soon')
 if(data.title)header.textContent=data.title
 if(data.description)description.textContent=data.description
 else if(data.direct||data.amazon)description.textContent='By Mary’L Pope · Preview three pages below.'
 if(data.direct||data.amazon)notice.textContent='★  Get the book'
 if(data.notice)notice.textContent=data.notice
 if(data.introduction)document.querySelector('article p').textContent=data.introduction
 document.querySelectorAll('#store a').forEach((a,i)=>{
 const url=i?data.amazon:data.direct
 if(url&&url.startsWith('https://')){a.href=url;a.textContent=i?'Buy on Amazon':'Buy direct'}
 })
}
if(location.protocol==='https:')fetch('https://little-bucket-mary-pope.meztheprod.chatgpt.site/settings',{credentials:'omit'}).then(r=>r.json()).then(renderShop).catch(()=>{})


const candleButton=document.querySelector('#light')
candleButton.addEventListener('click',()=>{
 const lit=document.querySelector('#memory').classList.toggle('lit')
 candleButton.setAttribute('aria-pressed',String(lit))
 candleButton.querySelector('.words').textContent=lit?'Lit in memory of Renee':'Light a candle for Renee'
})

