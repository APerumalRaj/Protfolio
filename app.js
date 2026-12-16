const $=s=>document.querySelector(s)
const paths={
arrow:'M5 19L19 5M6 5H19V18',down:'M12 3V21M5 14L12 21L19 14',download:'M12 2V15M7 10L12 15L17 10M3 15V21H21V15',
mail:'M2 4H22V20H2ZM2 5L12 13L22 5',pin:'M12 22Q-3 6 12 2Q27 6 12 22ZM9 10a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
linkedin:'M2 2H22V22H2ZM7 10V18M7 6V7M11 10V18M11 14C11 9 18 8 18 14V18',
github:'M9 22V19Q9 17 10 17C3 16 2 10 5 7L5 3L9 4Q12 3 15 4L19 3V7C22 10 21 16 14 17Q15 17 15 19V22M9 20C4 22 5 17 2 17',
code:'M7 6L1 12L7 18M17 6L23 12L17 18M14 3L10 21',bolt:'M14 2L3 14H11L10 22L21 10H13Z',
db:'M3 6a9 4 0 1 0 18 0a9 4 0 1 0-18 0V18a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0',
stack:'M12 2L1 8L12 14L23 8ZM1 12L12 18L23 12M1 16L12 22L23 16',play:'M6 3L21 12L6 21Z',pause:'M8 5V19M16 5V19'}
function icon(key){return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>'}
document.querySelectorAll('i').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const projects=[
['ResearchOS','AI research · TypeScript / Supabase','An AI research workspace with conversation history, downloadable PDF reports and usage analytics. The chat service streams agent events and refunds credits when a run fails or produces an empty response.','micromanus-v1-backup'],
['ATOM V2','Activity tracking · Spring Boot / Kafka','An event-driven activity platform with JWT authentication and OpenAPI documentation. Redis and PostgreSQL support the backend, while Prometheus and Grafana expose system behavior.'],
['LogStream','Distributed logs · Partitions / Offsets','An append-only log engine inspired by Kafka. Producers write to partitions while consumers track their own read positions. Retention policies control how long messages remain available.'],
['Loan Risk Management','Risk scoring · Java / RabbitMQ','A prototype developed for my GSoC 2025 application. A scoring service loads risk parameters from a repository. RabbitMQ publishers and consumers handle asynchronous assessments.','Loan-Risk-Management-v_1'],
['JobLens','Job matching · Java / Gmail','A pipeline for extracting openings from email. It matches skills and experience ranges, then removes duplicate listings before presenting the results.','JobLens'],
['Policy transactions','Oracle · JTA / XA','A transaction coordinator asks every participating database to prepare. Only unanimous approval lets the policy go through. Try the simplified failure scenario in the lab.']]
function show(i){
 const [name,tech,story,repo]=projects[i]
 $('article').innerHTML='<small>'+tech+'</small><h2>'+name+'</h2><p>'+story+'</p>'+(repo?'<a class="btn" href="https://github.com/APerumalRaj/'+repo+'">View source ↗</a>':i===5?'<a class="btn" href="#lab" onclick="this.closest(\'dialog\').close()">Try the lab ↓</a>':'')
 $('dialog').showModal()
}
projects.slice(0,5).forEach(([name,tech],i)=>{
 const row=document.createElement('button')
 row.innerHTML='<span>0'+(i+1)+'</span>'+name+'<small>'+tech+'</small><i>'+icon('arrow')+'</i>'
 row.onclick=()=>show(i)
 $('#list').append(row)
})
function highlight(){
 let current='home'
 document.querySelectorAll('section').forEach(s=>{if(s.getBoundingClientRect().top<180)current=s.id})
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+current))
}
onscroll=highlight;highlight()
const nodes=['Policy','Risk','Reinsurance','Accounting']
function paint(state,reject=false){$('#nodes').innerHTML=nodes.map((name,i)=>'<div>'+name+'<span>'+(reject&&i===2?'Rejected':state)+'</span></div>').join('')}
paint('Idle')
$('#run').onclick=()=>{
 const fail=$('#fail').checked
 $('#run').disabled=$('#fail').disabled=true
 paint('Preparing');$('#result').textContent='Requesting a vote from each database…'
 setTimeout(()=>paint('Prepared',fail),650)
 setTimeout(()=>{
 paint(fail?'Rolled back':'Committed',fail)
 $('#result').textContent=fail?'Reinsurance rejected the write. The other three rolled back. No policy was created.':'All four databases voted yes. The coordinator committed the policy.'
 $('#run').disabled=$('#fail').disabled=false
 },1750)
}
