const templates={
 pairs:['Matching pairs','Enter 2–6 different words or emoji, one per line.','🧸\n🚗\n🧦\n📚','Toy Match'],
 order:['Put in order','Enter 2–8 steps in the right order, one per line.','Wet hands\nAdd soap\nScrub for 20 seconds\nRinse\nDry','Wash Day'],
 quiz:['Quiz','One question per line. Separate answers with | and put the correct answer first.','Where do socks go? | Hamper | Bookshelf | Toy box\nWhere do books go? | Bookshelf | Hamper','Where does it go?']
}
const make=(tag,parent,str,cls)=>{
 const e=document.createElement(tag);parent.append(e)
 if(str!==undefined)e.textContent=str
 if(cls)e.className=cls
 if(tag==='button')e.type='button'
 return e
}
const lines=g=>g.items.split('\n').map(x=>x.trim()).filter(Boolean)
function problem(g){
 const a=lines(g)
 if(!g.title.trim())return 'Give the game a name.'
 if(g.type==='quiz')return !a.length||a.length>12||a.some(x=>{let parts=x.split('|').map(y=>y.trim());return parts.length<3||parts.length>6||parts.includes('')||new Set(parts.slice(1)).size!==parts.length-1})?'Add 1–12 questions with 2–5 different answers each.':''
 return a.length<2||a.length>(g.type==='order'?8:6)||new Set(a).size!==a.length||a.some(x=>x.length>(g.type==='pairs'?18:100))?'Check the number of items and remove duplicates. Use up to '+(g.type==='pairs'?18:100)+' characters per line.':''
}
function mix(items){
 let a=items.slice()
 for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function playCustom(g){
 const d=make('dialog',document.body,undefined,'bonus')
 const close=make('button',d,'×','close');close.setAttribute('aria-label','Close');close.onclick=()=>d.close()
 d.onclose=()=>d.remove()
 make('h2',d,g.title)
 const msg=make('p',d);msg.role='status'
 const grid=make('div',d,undefined,'choices')
 d.showModal()
 let a=lines(g),n=0,first,busy=false
 function win(){
 grid.replaceChildren();msg.textContent='★ You did it! Great work!'
 make('button',grid,'Play again').onclick=()=>{d.close();playCustom(g)}
 make('button',grid,'Done','yellow').onclick=()=>d.close()
 }
 if(g.type==='pairs'){
 grid.classList.add('pairs');msg.textContent='Find the matching pairs.'
 for(const value of mix([...a,...a])){
 const b=make('button',grid,'?')
 b.onclick=()=>{
 if(busy||b===first)return
 b.textContent=value
 if(!first){first=b;return}
 if(first.textContent===value){first.disabled=b.disabled=true;first=null;msg.textContent=++n+' of '+a.length+' pairs';if(n===a.length)setTimeout(win,500)}
 else{busy=true;setTimeout(()=>{b.textContent=first.textContent='?';first=null;busy=false},900)}
 }
 }
 }else if(g.type==='order'){
 msg.textContent='Which step comes first?'
 for(const value of mix(a)){
 const b=make('button',grid,value)
 b.onclick=()=>{if(value!==a[n]){msg.textContent='Try a different step.';return}
 b.disabled=true;b.textContent=++n+'. '+value
 if(n===a.length)win();else msg.textContent='What comes next?'}
 }
 }else{
 function ask(){
 grid.replaceChildren()
 const [q,...answers]=a[n].split('|').map(x=>x.trim())
 msg.textContent=q
 for(const v of mix(answers)){
 const b=make('button',grid,v)
 b.onclick=()=>{if(v!==answers[0]){b.disabled=true;msg.textContent=q+' Try again.';return}
 if(++n===a.length)win();else ask()}
 }
 }
 ask()
 }
}
function applyExtras(x){
 if(!x)return
 const set=(sel,key)=>{if(x[key])document.querySelector(sel).textContent=x[key]}
 const hero=document.querySelector('h1')
 if(x.line1)hero.firstChild.nodeValue=x.line1
 set('h1 span','line2');set('#author p','bio');set('#family h2','family');set('#memory blockquote','tribute');set('#world h2','zone')
 for(const [k,sel] of Object.entries({family:'#family img',author:'#author img',play:'#play img',portrait:'#memory img',logo:'.brand img,footer .login img'})){
 const v=x.photos?.[k];if(!v)continue
 document.querySelectorAll(sel).forEach(img=>{
 img.src=v.src;img.style.objectFit=v.fit==='contain'?'contain':'cover';img.style.objectPosition='50% '+Number(v.y)+'%'
 if(k==='logo'){img.style.clipPath='none';img.style.height='74px';img.style.objectFit='contain'}
 if(k==='play')img.style.aspectRatio='16/9'
 if(k==='family')img.style.aspectRatio='3/2'
 if(k==='portrait')img.style.aspectRatio='4/5'
 })
 }
 const banner=x.photos?.hero
 if(banner){
 const image=document.createElement('img')
 image.className='ownerHero';image.alt='';image.src=banner.src
 image.style.objectFit=banner.fit==='contain'?'contain':'cover'
 image.style.objectPosition='center '+Number(banner.y)+'%'
 document.querySelector('main').prepend(image)
 }
 const games=x.games?.filter(g=>!g.hidden&&!problem(g))
 if(games?.length){
 const section=document.querySelector('#world')
 make('h2',section,'More games','moreTitle')
 const list=make('div',section,undefined,'gameList')
 games.forEach(g=>{
 const b=make('button',list,g.title);make('small',b,templates[g.type][0]);b.onclick=()=>playCustom(g)
 })
 }
}
