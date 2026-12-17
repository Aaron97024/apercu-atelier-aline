'use strict'
const $=id=>document.getElementById(id)
const all=selector=>Array.from(document.querySelectorAll(selector))
const menu=$('menu')
function toggle(on){menu.setAttribute('aria-expanded',String(on));$('links').classList.toggle('open',on)}
menu.onclick=()=>toggle(!($('links').classList.contains('open')))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const slides=all('#photos img'),dots=all('#dots button')
let active=0,swipe
function slide(n){
 active=(n+slides.length)%slides.length
 slides.forEach((s,i)=>{s.classList.toggle('shown',active===i);s.setAttribute('aria-hidden',String(active!==i));dots[i].setAttribute('aria-pressed',String(active===i))})
 $('caption').textContent=['Gâteau aux fruits rouges','Plateau de mignardises','Petits fours salés'][active]
}
slide(0)
dots.forEach((d,i)=>d.onclick=()=>slide(i))
$('photos').addEventListener('touchstart',e=>{swipe=e.touches[0].clientX},{passive:true})
$('photos').addEventListener('touchend',e=>{const diff=e.changedTouches[0].clientX-swipe;if(Math.abs(diff)>44)slide(active+(diff<0?1:-1))})
const pieces=[
 ['plateau','Assortiment gourmand',1],['mariage','Pièce montée fleurie',2],['sale','Mini-burgers',3],
 ['coeur','Cœur aux fruits rouges',2],['citron','Tartelettes meringuées',1],['bagels','Bouchées salées',3],
 ['choux','Petits choux garnis',1],['anniversaire','Gâteau chiffre',2],['dejeuner','Pause déjeuner',3],
 ['fraises','Bouchées aux fraises',1],['fraisier','Fraisier',2],['buffet','Buffet de réception',3],
 ['soleil','Douceurs citronnées',1],['baies','Couronne de fruits rouges',2],['rouge','Petits entremets',1]
]
const filters=all('#filters button')
let filter=0,expanded=false,photo=''
function gallery(){
 const list=pieces.filter(p=>!filter||p[2]===filter)
 $('gallery').innerHTML=list.slice(0,expanded?list.length:6).map(([id,name])=>'<button class="card" data-pic="'+id+'" aria-label="Agrandir · '+name+'"><span class="pic"><img loading="lazy" src="assets/'+id+'.jpeg" alt="'+name+'"></span><span class="line">'+name+'<svg aria-hidden="true"><use href="#plus"/></svg></span></button>').join('')
 filters.forEach((f,i)=>f.setAttribute('aria-pressed',String(i===filter)))
 $('more').hidden=list.length<=6;$('more').textContent=expanded?'Réduire la galerie':'Voir plus de créations'
}
filters.forEach((f,i)=>f.onclick=()=>{filter=i;expanded=false;gallery()})
$('more').onclick=()=>{expanded=!expanded;gallery();if(expanded)all('.card')[6].focus({preventScroll:true});else $('creations').scrollIntoView()}
gallery()
$('gallery').onclick=e=>{
 const b=e.target.closest('[data-pic]');if(!b)return
 const [id,name,cat]=pieces.find(p=>p[0]===b.dataset.pic)
 $('large').src='assets/'+id+'.jpeg';$('large').alt=$('viewName').textContent=name
 $('fromPhoto').textContent=cat===1?'Composer mon plateau':'M’inspirer de cette création'
 $('fromPhoto').onclick=()=>{$('viewer').close();start(['','plateau','gateau','buffet'][cat],name)}
 $('viewer').showModal()
}
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
all('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom||e.clientY<r.top)d.close()}))
const products=[['Macarons','macarons'],['Choux garnis','choux'],['Tartelettes aux fruits','fraises'],['Tartelettes au chocolat','chocolat'],['Tartelettes au citron','citron']]
$('products').innerHTML=products.map(([title,img],i)=>'<div class="product"><img loading="lazy" src="assets/'+img+'.jpeg" alt=""><div><b>'+title+'</b><small id="state'+i+'">Non sélectionné</small></div><div class="stepper"><button aria-label="Retirer · '+title+'">−</button><input type="number" step="1" min="0" inputmode="numeric" value="0" aria-label="'+title+'"><button aria-label="Ajouter · '+title+'">+</button></div></div>').join('')
const numbers=all('.stepper input')
let step=1
const counts=()=>numbers.map(f=>f.valueAsNumber)
const sum=()=>counts().reduce((s,n)=>s+n,0)
function check(){
 const total=sum(),q=counts(),valid=Number.isSafeInteger(total)&&q.every(n=>n>=0&&Number.isSafeInteger(n)),missing=[]
 numbers.forEach((f,i)=>{
  const n=q[i],s=$('state'+i),bad=n>0&&n<6
  if(bad)missing.push((6-n)+' '+['macaron','chou','tartelette aux fruits','tartelette au chocolat','tartelette au citron'][i].replace(/^(macaron|chou|tartelette)/,word=>word+(n===5?'':i===1?'x':'s')))
  f.previousElementSibling.disabled=n===0
  f.setAttribute('aria-invalid',String(bad||!Number.isSafeInteger(n)||n<0))
  s.textContent=!Number.isSafeInteger(n)||n<0?'Quantité invalide':bad?'Ajouter '+(6-n)+' ou retirer':n>=6?'Minimum atteint':'Non sélectionné'
  s.classList.toggle('missing',bad||!Number.isSafeInteger(n)||n<0)
 })
 const pass=valid&&total>=12&&!missing.length
 $('qty').textContent=valid?String(total):'–'
 $('quantity').textContent=valid?total+' pièce'+(total===1?'':'s'):'Quantités à vérifier'
 $('progress').value=valid?Math.min(total,12):0
 $('feedback').textContent=!valid?'Saisissez des quantités entières positives ou nulles.':missing.length?'Il manque '+missing.join(', ')+' pour atteindre 6 par variété.':total<12?'Encore '+(12-total)+' pièce'+(total===11?'':'s')+' pour atteindre le minimum.':'Votre plateau respecte les deux minimums.'
 $('feedback').classList.toggle('good',pass)
 const extra=Math.max(12-total,q.reduce((acc,n)=>acc+(n>0&&n<6?6-n:0),0))
 $('repair').hidden=!valid||pass||!total
 if(!$('repair').hidden){
  $('repair').textContent='Compléter à '+(total+extra)+' pièces'
  $('repair').onclick=()=>{numbers.forEach((f,i)=>f.value=q[i]===0?0:Math.max(q[i],6));if(sum()<12)numbers.find(f=>+f.value>0).value=12;check()}
 }
 if(step===1)$('next').disabled=!pass
 return pass
}
numbers.forEach(f=>{
 f.oninput=check;f.onblur=()=>{if(f.value===''){f.value=0;check()}}
 f.nextElementSibling.onclick=()=>{f.value=f.valueAsNumber>0?Math.floor(f.valueAsNumber)+1:6;check()}
 f.previousElementSibling.onclick=()=>{f.value=Math.max(0,Math.floor(f.valueAsNumber||0)-1);check()}
})
$('clear').onclick=()=>{numbers.forEach(f=>f.value=0);check()}
$('mix').onclick=()=>{numbers.forEach((f,i)=>f.value=i<2?6:0);check()}
const date=$('date'),mode=$('mode'),type=$('type')
function today(){
 const t=new Date()
 return new Date(t.getTime()-t.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
function updateDate(){
 date.min=today()
 const short=date.value&&date.value>=date.min&&Date.parse(date.value)-Date.parse(date.min)<14*86400000
 $('delay').textContent=short?'Cette date est dans moins de deux semaines. Aline devra vérifier sa disponibilité.':'Pour un événement, prévoyez si possible deux semaines d’avance.'
}
date.onchange=date.oninput=updateDate
function fields(){
 const workshop=type.value==='pro',deliver=mode.selectedIndex===1&&!workshop
 $('way').hidden=workshop;$('destination').hidden=!deliver;$('town').required=deliver
 $('town').pattern='.*\\S.*'
 $('recap').textContent=[type.value==='plateau'?sum()+' mignardises':'',photo?'Inspiration · '+photo:''].filter(Boolean).join(' — ')
 updateDate()
}
mode.onchange=fields
type.onchange=()=>{photo='';if(type.value==='plateau')go(1);else fields()}
function lines(){
 const dateFr=new Date(date.value+'T12:00:00').toLocaleDateString('fr-FR',{year:'numeric',month:'long',day:'numeric'})
 return ['L’Atelier d’Aline · Demande à confirmer',type.selectedOptions[0].textContent,
  photo?'Inspiration · '+photo:'',
  'Date souhaitée · '+dateFr,$('guests').value?'Nombre de personnes · '+$('guests').value:'',
  type.value==='pro'?'Lieu à définir avec Aline':mode.value+(mode.selectedIndex?' · '+$('town').value.trim():''),
  type.value==='plateau'?'\nPlateau de '+sum()+' pièces\n'+counts().map((n,i)=>n?'• '+products[i][0]+' × '+n:'').filter(Boolean).join('\n'):'',
  $('wish').value.trim()?'\nPrécisions\n'+$('wish').value.trim():'',
  '\nMerci de me confirmer la disponibilité et de me proposer un devis.'].filter(Boolean).join('\n')
}
function go(n){
 step=n
 for(const i of [1,2,3])$('step'+i).hidden=i!==n
 $('title').textContent=['','Mon plateau','Mon événement','Ma demande'][n]
 $('countArea').hidden=n!==1
 $('back').hidden=n===1||(n===2&&type.value!=='plateau')
 $('back').textContent=n===3?'Modifier':'Mon plateau'
 $('next').disabled=false
 $('next').textContent=['','Continuer','Voir le récapitulatif','Terminer'][n]
 if(n===1)check()
 if(n===2)fields()
 if(n===3){$('paper').textContent=lines();$('status').textContent=''}
 document.querySelector('.scroll').scrollTop=0;$('builder').scrollTop=0
 $('title').focus({preventScroll:true})
}
function start(kind,ref=''){
 type.value=kind;photo=ref;$('builder').showModal();go(kind==='plateau'?1:2)
}
all('[data-order]').forEach(b=>b.onclick=()=>start(b.dataset.order))
$('back').onclick=()=>go(step-1)
function next(){
 if(step===1){if(check())go(2);return}
 if(step===2){
  if(type.value==='plateau'&&!check()){go(1);return}
  updateDate()
  if($('details').reportValidity())go(3)
  return
 }
 $('builder').close()
}
$('next').onclick=next
$('details').onsubmit=e=>{e.preventDefault();next()}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('paper').textContent);$('status').textContent='Texte copié.'}
 catch{const r=document.createRange();r.selectNodeContents($('paper'));getSelection().removeAllRanges();getSelection().addRange(r);$('status').textContent='Texte sélectionné. Utilisez la fonction Copier de votre appareil.'}
}
$('download').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([$('paper').textContent],{type:'text/plain;charset=utf-8'}))
 link.download='Demande-Atelier-Aline.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
$('print').onclick=()=>window.print()
check()
