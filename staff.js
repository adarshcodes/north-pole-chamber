'use strict'
const names={overview:'Overview',applications:'Applications',directory:'Businesses',events:'Events',news:'Announcements',settings:'Form settings'}
const icons=['grid','file','shop','date','star','file']
const statuses=['Pending Signature','Complete','In review','Approved','Declined','Published','Draft']
const badge=s=>'<span class="badge b'+statuses.indexOf(s)+'">'+esc(s)+'</span>'
let page='overview', query='', filter='',kind=''
function route(){
 const staff=location.hash.startsWith('#admin')
 modal.close();toggleMenu(false)
 $('#public').hidden=staff;$('#admin').hidden=!staff
 document.title=staff?'Staff portal | North Pole Chamber':'North Pole Community Chamber of Commerce | Alaska'
 if(staff){
 page=location.hash.split('/')[1]||'overview'
 if(!Object.hasOwn(names,page))page='overview'
 query=filter=kind=''
 dashboard();window.scrollTo({top:0,behavior:'instant'})
 }else{
 refresh();const el=document.getElementById(location.hash.slice(1))
 if(el)requestAnimationFrame(()=>el.scrollIntoView({behavior:'instant'}))
 }
}
addEventListener('hashchange',route)
addEventListener('storage',e=>{if(e.key===key&&e.newValue){db=JSON.parse(e.newValue);refresh();if(!$('#admin').hidden)dashboard()}})
function commit(message){
 try{save()}catch(err){db=JSON.parse(localStorage.getItem(key));throw err}
 modal.close();refresh()
 if(!$('#admin').hidden)dashboard()
 notice(message)
}
const jump=(k,label)=>'<a class="link" href="#admin/'+k+'">'+label+' →</a>'
function dashboard(){
 const tabs=Object.keys(names),app=page==='applications',overview=page==='overview'
 const pending=db.applications.filter(a=>a.status==='Pending Signature').length
 const review=db.events.filter(e=>e.status==='In review').length
 const metrics=[['applications','Pending signatures',pending],['applications','Membership requests',db.applications.filter(a=>a.status==='In review').length],['events','Events to review',review],['directory','Listed businesses',published('directory').length]]
 $('#admin').innerHTML=`<aside>${$('.brand').outerHTML}<div class="staffnav">${tabs.map((k,i)=>`<a href="#admin/${k}" ${page===k?'aria-current="page"':''}>${icon(icons[i])}${names[k]}</a>`).join('')}</div><a href="#home" class="back">← Public website</a></aside>
 <main class="desk"><div class="top"><b>Staff portal</b><a href="#home">View website ↗</a></div>
 <div class="local">Demo workspace · Changes stay in this browser. Use sample data only.</div>
 <div class="heading"><h1>${names[page]}</h1><div class="actions">${app?btn('Export CSV','export','','btn ghost'):''}${app||overview?btn('+ New application','choose','','btn dark'):page!=='settings'?btn('+ Add '+({directory:'business',events:'event',news:'announcement'})[page],'edit','','btn dark'):''}</div></div>
 ${overview?`<div class="metrics">${metrics.map(([k,title,n],i)=>`<button data-act="metric" data-id="${i}">${title}<strong>${n}</strong>${arrow}</button>`).join('')}</div>
 <div class="panel"><div class="line"><h2>Recent applications</h2>${jump('applications','View all')}</div>${table('applications',db.applications.slice(0,5))}</div>
 <div class="panel"><div class="line"><h2>Event submissions</h2>${jump('events','Manage events')}</div>${table('events',db.events.filter(x=>x.status==='In review'))}</div>`:
 page==='settings'?`<div class="panel config"><h2>Project application</h2><p>Set the question that applicants answer after their contact information. Existing records keep their original wording.</p><form id="config">${field('question','Required question',db.question,'text',true,100)}<button class="btn dark">Save question</button></form></div><div class="panel config"><h2>Reset preview</h2><p>Restore the initial records and remove local uploads.</p>${btn('Reset demo data','reset')}</div>`:
 `<div class="panel"><div class="tools"><input id="query" type="search" aria-label="Search records" placeholder="${app?'Search by name, email or ID':'Search records'}" value="${esc(query)}">${app?select('kind','All types',['Project','Membership'],kind):''}${select('filter','All statuses',app?statuses.slice(0,5):page==='events'?['Published','In review','Draft']:['Published','Draft'],filter)}</div><div id="records"></div></div>`}
 </main>`
 if($('#records')){
 $('#query').oninput=e=>{query=e.target.value;records()}
 $('#filter').onchange=e=>{filter=e.target.value;records()}
 if(app)$('#kind').onchange=e=>{kind=e.target.value;records()}
 records()
 }
 if($('#config'))$('#config').onsubmit=e=>{e.preventDefault();db.question=$('#question').value.trim()||db.question;commit('Question saved')}
}
function select(id,label,items,val){return `<select id="${id}" aria-label="${label}"><option value="">${label}</option>${items.map(i=>`<option ${i===val?'selected':''}>${i}</option>`).join('')}</select>`}
actions.metric=i=>{const k=['applications','applications','events','directory'][i];location.hash='admin/'+k;addEventListener('hashchange',()=>{filter=['Pending Signature','In review','In review','Published'][i];dashboard()},{once:true})}
function filtered(){return db[page].filter(x=>(!kind||x.type===kind)&&(!filter||x.status===filter)&&[x.id,x.name,x.email,x.org,x.category,x.place,x.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()))}
function records(){$('#records').innerHTML=table(page,filtered())}
function table(k,list){
 const app=k==='applications'
 if(!list.length)return '<p class="empty">No matching records.</p>'
 let headings=app?['Applicant','Type','Received','Status']:k==='events'?['Event','Date','Status']:[k==='news'?'Headline':'Business','Status']
 return `<div class="scroll"><table><thead><tr>${headings.map(x=>'<th>'+x+'</th>').join('')}<th>Action</th></tr></thead><tbody>${list.map(x=>`<tr><td><b>${esc(x.name)}</b><small>${esc(app?x.id:x.category||x.place||'')}</small></td>${app?'<td>'+x.type+'</td>':''}${x.date?'<td>'+pretty(x.date)+'</td>':''}<td>${badge(x.status)}</td><td>${btn(app?'Open':x.status==='In review'?'Review':'Edit',app?'record':'edit',k+':'+x.id)}</td></tr>`).join('')}</tbody></table></div>`
}
function field(id,label,val='',type='text',required=true,max=90){
 const attr=`id="${id}" name="${id}" maxlength="${max}" ${required?'required':''}`
 return `<label>${esc(label)}${!required?' (optional)':''}${type==='textarea'?`<textarea ${attr} rows="3">${esc(val)}</textarea>`:`<input ${attr} type="${type}" value="${esc(val)}" ${type==='url'?'pattern="https?://.+" placeholder="https://"':''}>`}</label>`
}
function form(title,html,submit,handler,note=''){
 popup(title,`${note?'<p class="local">'+esc(note)+'</p>':''}<form id="form">${html}<button class="btn dark" type="submit">${esc(submit)}</button><span role="alert" id="error"></span></form>`)
 $('#form').onsubmit=async e=>{
 e.preventDefault();const f=e.target,values=Object.fromEntries(new FormData(f))
 for(let el of f.elements)if(el.name&&typeof values[el.name]==='string'){
 values[el.name]=values[el.name].trim()
 if(el.required&&!values[el.name]){$('#error').textContent='Please complete the required fields.';el.focus();return}
 }
 e.submitter.disabled=true
 try{await handler(values)}catch(err){$('#error').textContent=err.message||'Unable to save. Please try again.'}finally{e.submitter.disabled=false}
 }
}
actions.edit=(id,el,publicEvent=false)=>{
 let [k,pk]=id?id.split(':'):[page],item=db[k].find(x=>x.id===pk)||{}
 const event=k==='events',directory=k==='directory',thing=event?'event':directory?'business':'announcement'
 let html=field('name',directory?'Business name':event?'Event title':'Headline',item.name)
 if(directory)html+=field('category','Category',item.category,'text',true,40)
 if(event)html+='<div class="pair">'+field('date','Date',item.date||offset(1),'date')+field('time','Alaska time',item.time||'12:00','time')+'</div>'+field('place','Location',item.place)
 html+=field('description','Description',item.description,'textarea',true,500)+field('url',event?'Registration URL':'Website URL',item.url,'url',false,300)
 if(!publicEvent)html+='<label>Visibility<select name="status">'+['Published','Draft',...(item.status==='In review'?['In review']:[])].map(s=>'<option '+(s===item.status?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'
 form(publicEvent?'Submit an event':(pk?'Edit ':'Add ')+thing,html,publicEvent?'Send for review':'Save '+thing,v=>{
 if(publicEvent&&v.date<offset(0))throw Error('Choose today or a later date.')
 if(publicEvent)v.status='In review'
 if(pk)Object.assign(item,v);else db[k].unshift({...v,id:uid()})
 commit(publicEvent?'Event saved for staff review':thing+' saved')
 },publicEvent?'Sample data only. Staff must approve this event before it appears on the calendar.':item.status==='In review'?'Review this submission and set visibility to Published to approve it.':'')
}
actions.suggest=()=>actions.edit('events:',null,true)
actions.choose=()=>popup('New application','<div class="actions">'+btn('Project application','project','','btn dark')+btn('Membership','join','','btn ghost')+'</div>')
actions.project=()=>apply(true)
actions.join=()=>apply(false)
function apply(project){
 const question=project?db.question:'Tell us about your business or community work.'
 form(project?'Project application':'Chamber membership',
 field('name','Full name','','text',true,60)+field('email','Email','','email',true,80)+field('org','Organization','','text',!project,70)+field('notes',question,'','textarea',true,450),
 project?'Submit application':'Request membership',v=>{
 const id='NP-'+alaska().getFullYear()+'-'+String(db.next++).padStart(4,'0')
 db.applications.unshift({...v,id,date:offset(0),type:project?'Project':'Membership',status:project?'Pending Signature':'In review',question})
 commit('Sample saved')
 popup('Application received',`<h3>${id}</h3><p>${project?'Visit the Welcome Center with this reference number. Staff can print your completed form for you to sign in person.':'Your membership request is in the staff review queue. No dues have been collected.'}</p><div class="actions">${btn('Download PDF','pdf',id,'btn dark')}${btn('View in staff portal','handoff',id)}</div>`)
 },'Demo only. Use fictional information. Records are visible to anyone using this browser. Nothing is sent to the Chamber.')
}
actions.handoff=id=>{modal.close();if(location.hash==='#admin/applications'){actions.record('applications:'+id);return}
 addEventListener('hashchange',()=>actions.record('applications:'+id),{once:true});location.hash='admin/applications'}

const getApp=id=>db.applications.find(x=>x.id===id)
function files(op,id,value){
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open('npccc-files',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('pdf')
 req.onerror=()=>reject(Error('Local attachment storage unavailable.'))
 req.onsuccess=()=>{
 const conn=req.result,tx=conn.transaction('pdf','readwrite'),store=tx.objectStore('pdf')
 const job=op==='put'?store.put(value,id):op==='get'?store.get(id):store.clear()
 tx.oncomplete=()=>{conn.close();resolve(job.result)}
 tx.onabort=()=>{conn.close();reject(Error('Attachment could not be saved.'))}
 }
 })
}
const questionOf=x=>x.question||(x.type==='Project'?'What would you like the Chamber to know about your project?':'Organization details')
actions.record=ref=>{
 const id=ref.split(':').pop(),x=getApp(id)
 const info=[['Reference',id],['Submitted',pretty(x.date)],['Email',x.email],['Organization',x.org||'—'],[questionOf(x),x.notes]]
 let html=`<div class="line"><b>${x.type} application</b>${badge(x.status)}</div><dl>${info.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')}</dl><div class="actions">${btn('Download original PDF','pdf',id,'btn ghost')}</div>`
 if(x.type==='Membership'){
 html+='<div class="actions">'+(x.status==='In review'?btn('Approve membership','approve',id,'btn dark')+btn('Decline','decline',id):btn('Return to review','reopen',id))+'</div>'
 }else if(x.file){
 html+='<h3>Signature received</h3><p>'+esc(x.file)+' · '+pretty(x.signedOn)+'</p>'+btn('Download signed copy','signed',id)
 }else{
 html+=`<h3>Record an in-person signature</h3><p>For this demo use a sample PDF or photo only. Never upload a real signature.</p><form id="upload"><label>Sample signed copy · PDF, JPG or PNG up to 5 MB<input type="file" required accept=".pdf,.jpg,.jpeg,.png"></label><label class="confirm"><input type="checkbox" required> Simulate receipt of the handwritten signature</label><button class="btn dark">Upload & mark complete</button><span id="error" role="alert"></span></form>`
 }
 popup(x.name,html)
 if($('#upload'))$('#upload').onsubmit=async e=>{
 e.preventDefault();let file=$('#upload input').files[0],send=e.submitter
 if(!file.size||file.size>5242880||!['application/pdf','image/jpeg','image/png'].includes(file.type)){$('#error').textContent='Choose a PDF, JPEG or PNG up to 5 MB.';return}
 send.disabled=true
 try{await files('put',id,file);Object.assign(x,{status:'Complete',file:file.name,signedOn:offset(0)});commit('Signature recorded · '+id)}catch(err){$('#error').textContent=err.message;send.disabled=false}
 }
}
actions.signed=async id=>{let f=await files('get',id);if(f)download(f,f.name);else notice('File unavailable in this browser.')}
for(let [action,status] of [['approve','Approved'],['decline','Declined'],['reopen','In review']])actions[action]=id=>{getApp(id).status=status;commit('Membership · '+status)}
actions.pdf=id=>{
 const x=getApp(id),pdf=new window.jspdf.jsPDF({unit:'pt',format:'letter'})
 const print=(s,y,size=11,bold=false,x=48)=>{pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(size);pdf.text(s,x,y)}
 pdf.setFillColor(11,40,58);pdf.rect(0,0,612,106,'F');pdf.setTextColor(255,255,255)
 print('NORTH POLE COMMUNITY CHAMBER OF COMMERCE',40,11,true)
 print(x.type+' application',79,24,true)
 pdf.setTextColor(18,48,62);print(id,144,16,true);print('Received '+pretty(x.date),144,11,false,395)
 let y=179
 const check=(need)=>{if(y+need>716){pdf.addPage();print('North Pole Chamber   /   '+id,46,12,true);y=82}}
 for(let [k,v] of [['Full name',x.name],['Email address',x.email],['Organization',x.org||'Not provided'],[questionOf(x),x.notes]]){
 pdf.setFontSize(11);pdf.setFont('helvetica','bold')
 let label=pdf.splitTextToSize(k,508);pdf.setFont('helvetica','normal');pdf.setFontSize(12);let body=pdf.splitTextToSize(v,508)
 check(45+label.length*14)
 for(const l of label){print(l,y,11,true);y+=14}
 y+=4
 for(const l of body){check(16);print(l,y,12);y+=16}
 y+=18
 }
 if(x.type==='Project'){
 check(135);y+=15;print('Sign in person at the Welcome Center',y,14,true)
 print('Bring your reference number. Staff can retrieve and print this application.',y+23)
 pdf.line(48,y+87,380,y+87);pdf.line(411,y+87,562,y+87)
 print('Handwritten signature',y+104,10);print('Date',y+104,10,false,411)
 }
 for(let n=1;n<=pdf.getNumberOfPages();n++){pdf.setPage(n);pdf.setDrawColor(180,195,200);pdf.line(48,742,563,742);print('DEMO ONLY    /    '+id+'    /    No real personal information or signatures',762,9);print(n+' / '+pdf.getNumberOfPages(),762,9,false,536)}
 download(pdf.output('blob'),id+'.pdf')
}
actions.export=()=>{
 const rows=filtered();if(!rows.length){notice('No matching applications');return}
 const cell=v=>{let s=String(v??'');return '"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'}
 const csv=[['ID','Date','Type','Name','Email','Organization','Question','Response','Status','Signature date','File name'],...rows.map(x=>[x.id,x.date,x.type,x.name,x.email,x.org,questionOf(x),x.notes,x.status,x.signedOn,x.file])].map(r=>r.map(cell).join(',')).join('\r\n')
 download(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}),'chamber-applications.csv')
}
actions.reset=()=>popup('Reset the demo?','<p>This removes all applications, uploads and edits made in this demo on this browser.</p><div class="actions">'+btn('Cancel','close')+btn('Reset demo','restore','','btn dark')+'</div>')
actions.restore=async()=>{await files('clear');db=fresh();commit('Demo restored')}
route()
