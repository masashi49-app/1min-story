'use strict'
const $=id=>document.getElementById(id), key='1min-story.data.v1', modal=$('modal')
const names=['ダイヤモンド','ゆびわ','まほうのかがみ','ユニコーン','まほうのつえ','おうごんのかぎ','まほうのちょうちょ','プリンセスのドレス','ティアラ','まほうのおしろ']
const icons=['💎','💍','🪞','🦄','🪄','🗝️','🦋','👗','<svg width="1.2em" height="1.2em" viewBox="0 0 100 100"><path fill="#ffe59d" stroke="#dc9a32" stroke-width="4" d="M12 36Q40 64 50 14Q60 64 88 36L80 77Q50 68 20 77Z"/><path fill="#ef8fb3" stroke="white" stroke-width="2" d="M50 35L61 52L50 65L39 52Z"/><g fill="#ffc34b"><circle cx="12" cy="34" r="6"/><circle cx="88" cy="34" r="6"/><circle cx="50" cy="13" r="7"/></g></svg>','🏰']
const pad=n=>String(n).padStart(2,'0'), date=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-'), today=()=>date(new Date()), parse=k=>new Date(k+'T12:00:00')
const valid=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&date(parse(k))===k
function check(s){
 if(s?.version!==1||typeof s.name!=='string'||s.name.length>12||!s.days||typeof s.days!=='object'||Array.isArray(s.days)||!Array.isArray(s.awards))throw Error()
 for(const [k,n] of Object.entries(s.days))if(!valid(k)||!Number.isSafeInteger(n)||n<0)throw Error()
 if(!Number.isSafeInteger(Object.values(s.days).reduce((x,y)=>x+y,0))||s.awards.some(d=>typeof d!=='string'||!valid(d))||s.awards.length!==Math.floor(Object.keys(s.days).length/10))throw Error()
 return {version:1,name:s.name,days:s.days,awards:s.awards}
}
let state={version:1,name:'',days:{},awards:[]}, raw=null,broken=false
function load(){
 try{raw=localStorage.getItem(key);state=raw===null?{version:1,name:'',days:{},awards:[]}:check(JSON.parse(raw));broken=false}
 catch{broken=true;alert('保存データを開けません。設定からバックアップを復元してください。')}
}
load()
let timer,day=today(),month=parse(day),round=0,page='home'
function toast(t){clearTimeout(timer);$('toast').textContent=t;timer=setTimeout(()=>$('toast').textContent='',2000)}
function commit(s,restore=false){
 try{
 if(broken&&!restore)throw Error()
 if(localStorage.getItem(key)!==raw){load();modal.close();render();alert('別の画面で変更がありました。もう一度お試しください。');return false}
 const value=JSON.stringify(check(s));localStorage.setItem(key,value);raw=value;state=s;broken=false;modal.close();render();return true
 }catch{alert('保存できませんでした。空き容量やブラウザの設定をご確認ください。');return false}
}
let shelfPage=0,bookTimer
const totalBooks=()=>Object.values(state.days).reduce((sum,n)=>sum+n,0)
function record(k,n){
 if(k>today()||!valid(k))return alert('日付を確認してください。')
 const before=totalBooks(),after=before-(state.days[k]||0)+(n||0)
 if(!Number.isSafeInteger(after))return alert("冊数をご確認ください。")
 const days={...state.days}
 if(n===null)delete days[k];else days[k]=n
 const count=Math.floor(Object.keys(days).length/10),awards=state.awards.slice(0,count),won=count>awards.length
 if(won)awards.push(today())
 if(count<state.awards.length&&!confirm('この訂正で、最後のたからものは未獲得に戻ります。訂正しますか？'))return
 if(commit({...state,days,awards})){
 if(after>before)bookParty(before,after,won?count-1:null)
 else if(won)gift(count-1)
 else toast(n===null?'きろくを なおしたよ':n?'📚 このひは '+n+'さつ！':'💎 いっしょに よめたね！')
 }
}
function render(){
 day=today()
 const a=Object.values(state.days),d=a.length,t=state.days[day]
 $('who').textContent=state.name?state.name+'さんの':'わたしの'
 $('who').style.fontSize=Math.min(6.6,49/($('who').textContent.length))+'cqw'
 $('days').textContent=d;$('books').textContent=a.reduce((x,y)=>x+y,0)
 for(const id of ['days','books'])$(id).style.fontSize=Math.min(11,42/$(id).textContent.length)+'cqw'
 $('left').textContent=10-d%10
 $('bar').innerHTML=Array.from({length:10},(_,i)=>'<i class="'+(i<d%10?'on':'')+'"></i>').join('')
 $('today').textContent=(t===undefined?'きょうの きろく':('💎 きょう　'+(t?t+'さつ':'よんだよ')))+'　✎'
 let streak=0,c=parse(day)
 if(t===undefined)c.setDate(c.getDate()-1)
 while(state.days[date(c)]!==undefined){streak++;c.setDate(c.getDate()-1)}
 $('streak').textContent=streak?'いま '+streak+'にち つづいているよ':'すこしだけでも いいよ'
 if(page==='calendar')calendar()
 if(page==="shelf")paintShelf()
 if(page==='collection')collection()
 if(page==='settings')$('name').value=state.name
}
function go(id){
 page=id
 if(id==="shelf")shelfPage=Math.floor(Math.max(0,totalBooks()-1)/50)
 if(id==='collection')round=Math.floor(Math.max(0,state.awards.length-1)/10)
 if(id==='calendar')month=parse(today())
 document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==id)
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.go===id))
 render();window.scrollTo(0,0)
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))
$('read').onclick=()=>{const k=today();if(state.days[k]===undefined)record(k,0);else toast('💎 きょうも よめたね！')}
$('done').onclick=()=>{const k=today();record(k,(state.days[k]||0)+1)}
$('today').onclick=()=>edit(today())
function calendar(){
 const y=month.getFullYear(),m=month.getMonth(),start=new Date(y,m,1).getDay(),end=new Date(y,m+1,0).getDate()
 $('month').textContent=y+'ねん '+(m+1)+'がつ'
 $('grid').innerHTML=[...'日月火水木金土'].map(s=>'<div>'+s+'</div>').join('')+'<div></div>'.repeat(start)
 for(let i=1;i<=end;i++){
 const k=date(new Date(y,m,i)),n=state.days[k],b=document.createElement('button')
 b.innerHTML='<span class="'+(k===today()?'current':'')+'">'+i+'</span><sub>'+(n===undefined?'':'💎'+(n||''))+'</sub>'
 b.disabled=k>today();b.onclick=()=>edit(k);b.setAttribute('aria-label',k+(n===undefined?'':' 読書 '+n+'冊'));$('grid').append(b)
 }
}
for(const [id,delta] of [['prev',-1],['next',1]])$(id).onclick=()=>{month.setDate(1);month.setMonth(month.getMonth()+delta);calendar()}
$('now').onclick=()=>go('calendar')
function show(html){
 modal.className='';modal.innerHTML=html+'<div><button id="close">とじる</button></div>'
 $('close').onclick=()=>modal.close();modal.showModal()
}
function edit(k){
 const n=state.days[k]
 show('<h3>'+k.replace('-','ねん ').replace('-','がつ ')+'にち</h3>よみおわった ほん<div><button id="minus">−</button><input aria-label="冊数" type="number" inputmode="numeric" min="0" value="'+(n||0)+'" id="num"><button id="plus">＋</button></div><p>とちゅうまでの ひは 0さつで いいよ</p><button class="primary" id="keep">よんだ ひに する</button>'+(n===undefined?'':'<button id="remove">きろくを けす</button>'))
 const num=$('num')
 $('minus').onclick=()=>num.value=Math.max(0,+num.value-1);$('plus').onclick=()=>num.value=+num.value+1
 $('keep').onclick=()=>{if(!num.value||!num.checkValidity()||!Number.isSafeInteger(+num.value))return alert('0以上の整数を入力してください');record(k,+num.value)}
 if($('remove'))$('remove').onclick=()=>{if(confirm('この日の記録を消しますか？'))record(k,null)}
}
function collection(){
 const a=state.awards;round=Math.min(round,Math.floor(a.length/10))
 $('round').textContent=(round+1)+'しゅうめ';$('back').disabled=!round;$('forward').disabled=a.length<(round+1)*10
 $('gifts').replaceChildren()
 names.forEach((name,i)=>{
 const j=round*10+i,b=document.createElement('button')
 b.innerHTML='<span>'+(a[j]?icons[i]:'<b class="box"></b>')+'</span>'+((j+1)*10)+'にち<br>'+(a[j]?name:'？')
 b.onclick=()=>a[j]?gift(j):toast('あと '+((j+1)*10-Object.keys(state.days).length)+' にち');$('gifts').append(b)
 })
}
$('back').onclick=()=>{round--;collection()};$('forward').onclick=()=>{round++;collection()}
function gift(j){
 const i=j%10,big=i===9
 show('<h2>'+(j+1)*10+'にち おめでとう！</h2><div class="stage"><div class="lid"></div><div class="base"></div><div class="prize">'+icons[i]+'</div></div><h2>'+names[i]+'</h2>'+(big?'いっしょに よんだ ひとつひとつが<br>すてきな たからものだね！':'いっしょに よめて うれしいね！')+'<p>もらった ひ　'+state.awards[j].replaceAll('-','.')+'</p>')
 modal.className=big?'grand':'normal'
 for(let n=0;n<(big?72:22);n++){
 const star=document.createElement('i'),angle=n*2.4,r=80+Math.random()*150
 star.textContent=['✦','★','✧','♥'][n%4]
 star.style.cssText='--x:'+Math.cos(angle)*r+'px;--y:'+(Math.sin(angle)*r-60)+'px;color:'+['#f6b310','#f38897','#61cbd9','#af73e9'][n%4]+';animation-delay:'+(0.7+Math.random()*(big?1.9:.35))+'s'
 modal.querySelector('.stage').append(star)
 }
}
$('save').onclick=()=>{if(commit({...state,name:$('name').value.trim()}))go('home')}
$('export').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([broken?raw:JSON.stringify(state,null,2)],{type:'application/json'}));a.download='1min-story-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value=''
 try{
 const s=check(JSON.parse(await f.text()))
 if(Object.keys(s.days).some(k=>k>today()))throw Error()
 if(confirm((s.name||'名前なし')+'／'+Object.keys(s.days).length+'日分で現在のデータを置き換えます。復元しますか？')&&commit(s,true)){go('home');toast('復元しました')}
 }catch{alert('復元できません。ファイルの内容や端末の日付をご確認ください。')}
}
function refresh(){if(today()!==day){if(page==='calendar')month=parse(today());render()}}
setInterval(refresh,15000);window.addEventListener('pageshow',refresh);document.addEventListener('visibilitychange',refresh)
window.addEventListener('storage',e=>{if(e.key===key){modal.close();load();render()}})
initShelf();go("home")
$('offline').textContent='オフラインの準備中です。オンラインで開いてください。'
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('offline').textContent='✓ オフラインで使えます').catch(()=>{})
function initShelf(){
 const panel=$('books').closest('article')
 panel.setAttribute('role','button');panel.tabIndex=0
 panel.onclick=()=>go('shelf')
 panel.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go('shelf')}}
 $('older').onclick=()=>{shelfPage--;paintShelf()}
 $('newer').onclick=()=>{shelfPage++;paintShelf()}
}
function friends(){
 return [[5,'🐣','ひよこ'],[10,'🐰','うさぎ'],[20,'🐿️','りす'],[30,'🐻','くま'],[40,'🦊','きつね'],[50,'🏡','もりのおうち'],[60,'🦉','ふくろう'],[70,'🦌','しか'],[80,'🌈','にじ'],[90,'🦄','ユニコーン'],[100,'🏰','えほんのとしょかん']]
}
function milestone(n){
 const offset=Math.floor((n-1)/100)*100
 const f=friends().find(a=>a[0]===n-offset)
 return f&&[n,f[1],f[2]]
}
function rowOfBooks(start,total,animate=false){
 const colors=['#ed8067','#3eabb0','#ecb343','#9784ca','#da6689','#69ad7a','#518fd1','#ff9c56','#78b5ab','#cf5981']
 const signs=['★','☾','♥','◆','✦','☀','♬','●','★','♥']
 let html='<div class="plank">'
 for(let i=0;i<10;i++){
 const n=start+i,j=(i*7+Math.floor(start/10)*3)%10
 html+=n<=total?'<span class="spine '+(animate&&n===total?'fly':'')+'" style="--paint:'+colors[j]+';height:'+(72+(j*11)%27)+'%">'+signs[j]+'</span>':'<span class="space"></span>'
 }
 return html+'</div>'
}
function paintShelf(){
 const total=totalBooks(),last=Math.floor(Math.max(total-1,0)/50)
 shelfPage=Math.max(0,Math.min(last,shelfPage))
 const base=shelfPage*50
 $('shelfTitle').textContent=(state.name?state.name+'さんの':'わたしの')+' ほんだな'
 $('range').textContent=(base+1)+' 〜 '+(base+50)+' さつ'
 $('older').disabled=!shelfPage;$('newer').disabled=shelfPage>=last
 const next=friends().find(f=>f[0]>total%100)
 $('forest').innerHTML='<strong>'+total+'</strong> さつ　<span>あと '+(next[0]-total%100)+' さつで '+next[1]+'</span>'
 $('case').replaceChildren()
 for(let r=0;r<5;r++){
 const start=base+r*10+1,end=start+9,zone=document.createElement('div')
 zone.className='level'
 zone.innerHTML=rowOfBooks(start,total)+'<div class="pets"></div>'
 for(const n of [start+4,end]){
 const f=milestone(n);if(!f)continue
 const button=document.createElement('button'),earned=n<=total
 button.innerHTML='<span>'+(earned?f[1]:'？')+'</span>'+n+'さつ'
 button.setAttribute('aria-label',n+'さつ '+(earned?f[2]:'あと'+(n-total)+'さつ'))
 button.onclick=()=>earned?friendParty(f):toast('あと '+(n-total)+' さつで '+f[1])
 zone.lastChild.append(button)
 }
 $('case').append(zone)
 }
}
function friendParty([n,icon,name]){
 show('<h2>'+n+'さつ おめでとう！</h2><div class="visitor">'+icon+'</div><h2>'+name+'</h2>'+rowOfBooks(Math.floor((n-1)/10)*10+1,n))
 modal.className=n%100===0?'grand library':'library'
}
function bookParty(before,total,dayGift){
 const latest=total%10<5?total-total%10:total-total%10+5
 let f=milestone(latest)
 if(!f)f=milestone(total-total%10)
 if(!f||f[0]<=before)f=null
 const title=total%10===0?'１だん そろったよ！':'ほんが ふえたよ！'
 show('<h2>'+title+'</h2>'+rowOfBooks(Math.floor((total-1)/10)*10+1,total,true)+'<h3>ぜんぶで '+total+' さつ</h3>'+
 (f?'<div class="visitor">'+f[1]+'</div><h2>'+f[2]+'</h2><p>'+f[0]+'さつ おめでとう！</p>':'')+'<button id="seeShelf" class="primary">📚 ほんだなを みる</button>')
 modal.className=f&&f[0]%100===0?'grand library':'library'
 if(dayGift!==null)$('close').textContent='つぎの たからばこ へ'
 $('seeShelf').onclick=()=>{modal.close();go('shelf')}
 modal.addEventListener('close',function onPartyClose(){
 if(modal.open)return
 modal.removeEventListener('close',onPartyClose)
 clearTimeout(bookTimer)
 if(dayGift!==null&&state.awards[dayGift]&&!modal.open)gift(dayGift)
 })
 if(!f&&dayGift===null&&total%10!==0)bookTimer=setTimeout(()=>modal.close(),1900)
}
