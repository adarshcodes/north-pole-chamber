'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], key='npccc-demo-v1'
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const icon=n=>`<svg aria-hidden="true"><use href="#${n}"/></svg>`, arrow=icon('arrow')
const btn=(title,action,id='',cls='link')=>`<button class="${cls}" data-act="${action}" data-id="${esc(id)}">${title}</button>`
const uid=()=>crypto.randomUUID(), dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
function alaska(){return new Date(new Date().toLocaleString('en-US',{timeZone:'America/Anchorage'}))}
function offset(n){let d=alaska();d.setDate(d.getDate()+n);return dateKey(d)}
const pretty=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
function hour(s){let [h,m]=s.split(':');return (+h%12||12)+':'+m+(+h<12?' AM':' PM')}
function fresh(){
 const directory=[
 ['Ship Alaska','Shipping','Packing, mailboxes, shipping, printing and notary services.','ship-alaska'],
 ['2ST Gallery','Arts & crafts','Work by local artists, including prints, jewelry and fiber art.','2st-gallery'],
 ['AK Warm Hello','Arts & crafts','Handmade accessories and gifts featuring Alaskan fabrics.','ak-warm-hello'],
 ['Alaska Testing Logistic LLC','Health','Drug and alcohol testing services for individuals and employers.','alaska-testing-logistic-llc'],
 ['Alaskan Village Arts','Arts & crafts','Local artisan and Chamber member.','alaskan-village-arts'],
 ['Beads and Bowls','Arts & crafts','Local artisan and Chamber member.','beads-and-bowls'],
 ['Armstrong’s Acre Farm','Local business','Listed in the Chamber’s local business directory.','armstrongs-acre-farm'],
 ['Aquatic Pisces Services LLC','Local business','Listed in the Chamber’s local business directory.','aquatic-pisces-services-llc']
 ].map(([name,category,description,slug])=>({id:uid(),name,category,description,url:'https://northpolechamber.us/members/'+slug+'/',status:'Published'}))
 const events=[
 ['Member meet & greet',5,'12:00','North Pole','Meet fellow members over lunch and introduce your business.'],
 ['Winter makers market',10,'10:00','Santa Claus Lane','Browse work from local artists and craftspeople.'],
 ['Chamber open house',18,'17:30','Welcome Center','Learn about member benefits and the new Welcome Center project.'],
 ['Small business workshop',36,'15:00','North Pole','Bring your questions about building a local business listing.'],
 ['Community coffee hour',12,'09:00','North Pole','An informal gathering for residents and business owners.']
 ].map(([name,days,time,place,description],i)=>({name,date:offset(days),time,place,description,id:uid(),status:i===4?'In review':'Published',url:''}))
 const news=[['Help build the Welcome Center','Follow the Chamber’s plans for the Welcome Center and learn how to get involved.','welcome-center/'],['2025 annual award recipients','Meet the businesses and neighbors recognized by the Chamber.','2026/01/18/announcing-the-2025-annual-award-recipients/']].map(([name,description,path])=>({name,description,url:'https://northpolechamber.us/'+path,id:uid(),status:'Published'}))
 const applications=['Casey Lake','Morgan Reed','Alex West','Robin Hill'].map((name,i)=>({id:'NP-'+alaska().getFullYear()+'-000'+(4-i),name,email:name.split(' ')[0].toLowerCase()+'@example.org',org:['Spruce Studio','Winter Workshop','Lake Print Co.',''][i],notes:'Sample request for the community project.',date:offset(-i-1),type:i===1?'Membership':'Project',status:i===1?'In review':'Pending Signature'}))
 return {directory,events,news,applications,next:5,question:'What would you like the Chamber to know about your project?'}
}
let db=JSON.parse(localStorage.getItem(key)||'null')||fresh()
const save=()=>localStorage.setItem(key,JSON.stringify(db))
save()
const modal=$('#modal'),inside=$('#inside'),actions={}
function popup(title,html){
 inside.innerHTML='<h2 id="dialogTitle">'+esc(title)+'</h2>'+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;$('#modal .close').focus()
}
let timer
function notice(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',3500)}
actions.close=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
document.addEventListener('click',async e=>{
 const target=e.target.closest('[data-act]')
 if(target){try{await actions[target.dataset.act](target.dataset.id,target)}catch(err){console.error(err);notice('Unable to complete that action. Check browser storage and try again.')}}
 if(e.target.closest('a[href^="#"]')){modal.close();toggleMenu(false)}
})
function toggleMenu(open){$('header').classList.toggle('open',open);$('#burger').setAttribute('aria-expanded',open)}
$('#burger').onclick=()=>toggleMenu(!$('.open'))
addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)})
$('#footbrand').innerHTML=$('.brand').outerHTML
const web=(url,label)=>/^https?:\/\//i.test(url||'')?`<a class="link" target="_blank" rel="noopener" href="${esc(url)}">${label} ↗</a>`:''
let limit=4
const published=k=>db[k].filter(x=>x.status==='Published')
function directory(){
 const q=$('#find').value.trim().toLowerCase(),cat=$('#categoryFilter').value
 const rows=published('directory').filter(x=>(!cat||x.category===cat)&&[x.name,x.description,x.category].join(' ').toLowerCase().includes(q))
 $('#businesses').innerHTML='<small aria-live="polite">'+rows.length+' listings in this preview</small>'+rows.slice(0,limit).map(x=>`<button class="row" data-act="directory" data-id="${x.id}"><b>${esc(x.name)}</b><span>${esc(x.category)}</span>${arrow}</button>`).join('')+(rows.length>limit?btn('View all '+rows.length+' listings','more'):'')+(!rows.length?btn('Clear filters','clear'):'')
}
actions.more=()=>{limit=Infinity;directory()}
actions.clear=()=>{$('#find').value=$('#categoryFilter').value='';directory()}
$('#find').oninput=$('#categoryFilter').onchange=()=>{limit=4;directory()}
const events=()=>published('events').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
function eventRows(list){return list.map(x=>`<button class="row event" data-act="events" data-id="${x.id}"><span class="date">${pretty(x.date).slice(0,3)}<strong>${x.date.slice(-2)}</strong></span><span><b>${esc(x.name)}</b><small>${hour(x.time)} · ${esc(x.place)}</small></span>${arrow}</button>`).join('')||'<p>No upcoming events.</p>'}
function refresh(){
 const val=$('#categoryFilter').value,cats=[...new Set(published('directory').map(x=>x.category))].sort()
 $('#categoryFilter').innerHTML='<option value="">All categories</option>'+cats.map(c=>'<option>'+esc(c)+'</option>').join('')
 if(cats.includes(val))$('#categoryFilter').value=val
 directory()
 $('#eventRows').innerHTML=eventRows(events().filter(x=>x.date>=offset(0)).slice(0,3))
 $('#newsRows').innerHTML=published('news').map(x=>btn('<b>'+esc(x.name)+'</b>'+arrow,'news',x.id,'row')).join('')||'No announcements yet.'
}
for(const type of ['directory','events','news']) actions[type]=id=>{
 let x=db[type].find(r=>r.id===id)
 popup(x.name,`<p class="sub">${type==='events'?pretty(x.date)+' · '+hour(x.time)+' AK · '+esc(x.place):esc(x.category||'Chamber news')}</p><p>${esc(x.description)}</p><div class="actions">${web(x.url,type==='events'?'Registration':'Read more')}${type==='events'?btn('Save to calendar','ics',x.id,'btn dark'):''}</div>`)
}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
actions.ics=id=>{
 let e=db.events.find(x=>x.id===id),safe=x=>x.replace(/[\\,;]/g,s=>'\\'+s).replace(/[\r\n]/g,' ')
 let stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 download(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NPCCC//Preview//EN','BEGIN:VEVENT','UID:'+id+'@example.org','DTSTAMP:'+stamp,'DTSTART;TZID=America/Anchorage:'+e.date.replaceAll('-','')+'T'+e.time.replace(':','')+'00','SUMMARY:Demo - '+safe(e.name),'LOCATION:'+safe(e.place),'END:VEVENT','END:VCALENDAR'].join('\r\n')],{type:'text/calendar'}),'sample-event.ics')
}
let cal=new Date(offset(0).slice(0,7)+'-01T12:00')
actions.calendar=delta=>{
 if(!delta)cal=new Date(offset(0).slice(0,7)+'-01T12:00')
 else cal.setMonth(cal.getMonth()+Number(delta))
 const month=dateKey(cal).slice(0,7),n=new Date(cal.getFullYear(),cal.getMonth()+1,0).getDate(),list=events().filter(x=>x.date.startsWith(month))
 popup('Event calendar',`<div class="months">${btn('← Previous','calendar','-1')}<b>${cal.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</b>${btn('Next →','calendar','1')}</div><div class="days">${[...'SMTWTFS'].map(d=>'<b>'+d+'</b>').join('')}${'<i></i>'.repeat(cal.getDay())}${Array.from({length:n},(_,i)=>list.some(x=>Number(x.date.slice(-2))===i+1)?btn(i+1,'day',i+1,'marked'):'<span>'+(i+1)+'</span>').join('')}</div><small>Sample events · Alaska time</small><div id="agenda">${eventRows(list)}</div>`)
}
actions.day=d=>{$('#agenda').innerHTML=eventRows(events().filter(x=>x.date===dateKey(cal).slice(0,8)+d.padStart(2,'0')))+btn('Show full month','calendar','0')}
actions.guide=()=>popup('Visit North Pole',`<h3>Santa Claus Lane</h3><p>Find the Chamber at 441 N Santa Claus Lane, North Pole, AK 99705.</p>${web('https://www.google.com/maps/search/?api=1&query=441+N+Santa+Claus+Lane+North+Pole+AK','Get directions')}<h3>Chena Lake Recreation Area</h3><p>Check local park information and conditions before you set off.</p>${web('https://www.google.com/maps/search/?api=1&query=Chena+Lake+Recreation+Area+AK','Open map')}<div class="actions"><a class="btn dark" href="#directory">Find local businesses</a></div>`)

function tick(){$('#clocktime').textContent=new Date().toLocaleTimeString('en-US',{timeZone:'America/Anchorage',hour:'numeric',minute:'2-digit'})}
tick();setInterval(tick,15000)
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),snow=$('#snow'),ctx=snow.getContext('2d')
let summer=false,paused=reduce.matches,raf=0,last=0,visible=true
const flakes=Array.from({length:86},()=>({x:Math.random(),y:Math.random(),z:Math.random(),phase:Math.random()*6}))
function paint(t){
 raf=0;if(!visible||summer||paused||document.hidden)return
 if(t-last>32){const dt=Math.min(60,t-last);last=t;ctx.clearRect(0,0,snow.width,snow.height)
 for(const f of flakes){
 f.y=(f.y+dt*(.000013+.00004*f.z))%1
 ctx.beginPath();ctx.fillStyle='rgba(255,255,255,'+(.15+f.z*.45)+')';ctx.arc(f.x*snow.width+Math.sin(t/2900+f.phase)*14,f.y*snow.height,.4+1.1*f.z,0,7);ctx.fill()
 }}
 raf=requestAnimationFrame(paint)
}
function sync(){
 cancelAnimationFrame(raf);ctx.clearRect(0,0,snow.width,snow.height)
 $('#home').classList.toggle('summer',summer)
 $('#seasonLabel').textContent=summer?'Summer':'Winter'
 $('#winter').setAttribute('aria-pressed',!summer);$('#summer').setAttribute('aria-pressed',summer)
 $('#pause').style.visibility=summer?'hidden':'visible'
 $('#pause').textContent=paused?'▷':'Ⅱ';$('#pause').setAttribute('aria-label',paused?'Play snow':'Pause snow');raf=requestAnimationFrame(paint)
}
$('#winter').onclick=()=>{summer=false;sync()};$('#summer').onclick=()=>{summer=true;sync()};$('#pause').onclick=()=>{paused=!paused;sync()}
reduce.onchange=()=>{paused=reduce.matches;sync()}
new ResizeObserver(()=>{snow.width=snow.clientWidth;snow.height=snow.clientHeight;sync()}).observe(snow)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(snow)
document.addEventListener('visibilitychange',sync)
function scrollPage(){
 $('header').classList.toggle('solid',scrollY>40)
 if(visible&&!reduce.matches)$('.scenery').style.transform='translateY('+scrollY*.15+'px)'
}
addEventListener('scroll',scrollPage,{passive:true})
const observer=new IntersectionObserver(entries=>{for(let e of entries)if(e.isIntersecting){if(!reduce.matches)e.target.animate([{opacity:.1,transform:'translateY(17px)'},{opacity:1,transform:'none'}],{duration:580,easing:'ease-out'});observer.unobserve(e.target)}})
all('section h2,.block .label').forEach(x=>observer.observe(x))
refresh()
