const form=document.querySelector('form'),out=form.querySelector('output'),save=form.querySelector('button'),password=form.querySelector('input'),fields=document.querySelector('#fields')
const groups={
 Home:{line1:'Headline · first line',line2:'Headline · second line',notice:'Book announcement',introduction:'Welcome paragraph',zone:'Kids’ Zone heading'},
 Book:{title:'Book title',description:'Book description',direct:'Direct checkout URL',amazon:'Amazon listing URL'},
 Family:{family:'Family heading',bio:'About the author',tribute:'Memorial quote'},
 Images:{},Games:{}
}
const defaults=['title','description','direct','amazon','notice','introduction']
let key='',extra,dirty=false,uploads=0
const change=()=>{dirty=true;out.textContent='Unpublished changes'}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}}
function action(p,name,fn){let b=make('button',p,name);b.onclick=fn;return b}
function field(p,name,value,fn,kind='text'){
 const label=make('label',p,name),input=make(kind==='textarea'?'textarea':'input',label)
 if(kind!=='textarea')input.type=kind
 input.value=value||'';input.maxLength=2000
 input.oninput=()=>{fn(input.value.trim());change()}
 return input
}
function games(p){
 make('h3',p,'Game library')
 make('small',p,'Add up to 20 bonus games below the three original adventures. Test games before saving. Hidden games stay in your library.')
 const bar=make('div',p,'','tools'),list=make('div',p)
 function draw(){
 list.replaceChildren()
 extra.games.forEach((g,i)=>{
 const card=make('div',list,'','box')
 make('strong',card,templates[g.type][0])
 field(card,'Game name',g.title,v=>g.title=v).maxLength=60
 field(card,templates[g.type][1],g.items,v=>g.items=v,'textarea').maxLength=1500
 const label=make('label',card),check=make('input',label)
 check.type='checkbox';check.checked=!!g.hidden;label.append('Hide from visitors')
 check.onchange=()=>{g.hidden=check.checked;change()}
 const tools=make('div',card,'','tools')
 action(tools,'Play preview',()=>{const error=problem(g);if(error)alert(error);else playCustom(g)})
 if(i)action(tools,'Move up',()=>{extra.games.splice(i,1);extra.games.splice(i-1,0,g);change();draw()})
 action(tools,'Remove',()=>{if(confirm('Remove this game when you save?')){extra.games.splice(i,1);change();draw()}})
 })
 }
 for(const [type,[label,,items,title]] of Object.entries(templates))action(bar,'+ '+label,()=>{
 if(extra.games.length>=20)return alert('Your library has 20 games.')
 extra.games.unshift({type,title,items});change();draw()
 })
 draw()
}
async function compress(file){
 const image=await createImageBitmap(file)
 const canvas=document.createElement('canvas')
 let ratio=Math.min(1,1600/Math.max(image.width,image.height))
 try{
 for(let n=0;n<8;n++){
 canvas.width=Math.max(1,Math.round(image.width*ratio));canvas.height=Math.max(1,Math.round(image.height*ratio))
 canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
 const url=canvas.toDataURL('image/webp',.87)
 if(url.length<265000)return url
 ratio*=.78
 }
 throw Error()
 }finally{image.close()}
}
function photos(p){
 make('h3',p,'Site images')
 make('small',p,'Choose JPG, PNG or WebP. Photos resize automatically. Use Fill to crop or Fit to show the entire image. Saving publishes your uploads.')
 const list=make('div',p,'','photos')
 for(const [id,name,file,ratio] of [['hero','Homepage banner','home.png','2'],['logo','Header and footer logo','logo.webp','1.9'],['family','Family picture','family.webp','1.5'],['author','Author portrait','mary.webp','1'],['play','Playroom','room.png','1.78'],['portrait','Memorial portrait','renee-clouds.png','0.8']]){
 const card=make('div',list,'','box');make('h3',card,name)
 const img=make('img',card);img.alt=name;img.style.aspectRatio=ratio;img.style.maxWidth=230*Number(ratio)+'px'
 if(id==='author')img.style.borderRadius='50%'
 const fileInput=make('input',card);fileInput.type='file';fileInput.accept='image/jpeg,image/png,image/webp';fileInput.setAttribute('aria-label',name)
 const mode=make('select',card);mode.setAttribute('aria-label','Fit '+name)
 for(const opt of ['cover','contain'])make('option',mode,opt==='cover'?'Fill and crop':'Fit whole image').value=opt
 const y=field(card,'Vertical position',50,()=>update(),'range')
 function display(){
 const v=extra.photos[id]
 img.src=v?.src||'/'+file
 mode.value=v?.fit||(id==='logo'?'contain':'cover');y.value=v?.y??50
 mode.disabled=!v||id==='logo';y.disabled=!v
 img.style.objectFit=mode.value;img.style.objectPosition='50% '+y.value+'%'
 }
 function update(){Object.assign(extra.photos[id],{fit:mode.value,y:Number(y.value)});change();display()}
 mode.onchange=update
 fileInput.onchange=async()=>{
 if(!fileInput.files.length)return
 uploads++;save.disabled=fileInput.disabled=true
 try{extra.photos[id]={src:await compress(fileInput.files[0]),fit:id==='logo'?'contain':'cover',y:50};change();display()}
 catch{alert('Please choose a smaller JPG, PNG or WebP image.')}
 finally{uploads--;fileInput.disabled=false;save.disabled=uploads>0}
 }
 action(card,'Restore original',()=>{if(fileInput.disabled)return;delete extra.photos[id];fileInput.value='';change();display()})
 display()
 }
}
let model={}
function unlock(data){
 model=data;extra=data.extra||{};extra.photos??={};extra.games??=[]
 form.classList.add('unlocked');password.parentElement.hidden=true;password.disabled=true;password.value=''
 fields.hidden=false;document.querySelector('h2').textContent='Website studio'
 const tabs=make('div',fields,'','tabs'),panels=[]
 for(const [name,props] of Object.entries(groups)){
 const p=make('section',fields);p.style.cssText='padding:0;text-align:left'
 const tab=action(tabs,name,()=>{for(const [part,b] of panels){part.hidden=part!==p;b.classList.toggle('active',b===tab)}})
 panels.push([p,tab])
 if(name==='Games')games(p)
 else if(name==='Images')photos(p)
 else{
 make('small',p,name==='Book'?'Use HTTPS links to enable purchases. Clear the link to show Coming soon.':'Leave fields blank to keep the original text.')
 for(const [k,label] of Object.entries(props)){
 const obj=defaults.includes(k)?model:extra
 const el=field(p,label,obj[k],v=>obj[k]=v,['description','introduction','bio','tribute'].includes(k)?'textarea':'text')
 el.name=k;el.maxLength=k.startsWith('line')?20:el.tagName==='TEXTAREA'?1200:500
 }
 }
 }
 panels[0][1].click()
 const actions=make('div',form,'','actions'),view=form.querySelector('a'),logout=document.querySelector('#logout')
 logout.hidden=false;logout.style.display='block';view.target='_blank';view.rel='noopener'
 actions.append(save,view,logout,out);save.textContent='Save changes'
}
form.onsubmit=async e=>{
 e.preventDefault()
 if(uploads)return
 const editing=form.classList.contains('unlocked')
 if(editing){
 for(const g of extra.games)if(problem(g)){out.textContent='Games · '+g.title+' '+problem(g);return}
 for(const k of ['direct','amazon'])if(model[k]&&!model[k].startsWith('https://')){out.textContent='Book · Use HTTPS links.';return}
 }
 const settings=editing?{...Object.fromEntries(defaults.map(k=>[k,model[k]||''])),extra}:null
 save.disabled=true;out.textContent='Working…';fields.inert=true
 try{
 const r=await fetch('https://little-bucket-mary-pope.meztheprod.chatgpt.site/manage',{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:password.value,session:key,settings})})
 if(r.status===403&&key){dirty=false;try{sessionStorage.removeItem('ownerSession')}catch{};location.reload();return}
 if(!r.ok){out.textContent=r.status===403?'Check your password.':'Unable to save. Check links and image sizes.';return}
 const data=await r.json()
 if(!editing){key=data.session;try{sessionStorage.setItem('ownerSession',key)}catch{};delete data.session;unlock(data)}
 dirty=false;out.textContent=editing?'Published. Open View website to check your changes.':''
 }catch{out.textContent='Unable to connect. Please try again.'}finally{save.disabled=false;fields.inert=false}
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})

document.querySelector('#logout').onclick=e=>{
 e.preventDefault()
 if(dirty&&!confirm('Log out and discard unsaved changes?'))return
 dirty=false;key=''
 try{sessionStorage.removeItem('ownerSession')}catch{}
 location.reload()
}
try{key=sessionStorage.getItem('ownerSession')||''}catch{}
if(key){password.required=false;form.onsubmit({preventDefault(){}}).finally(()=>{password.required=true;if(!form.classList.contains('unlocked'))key=''})}
