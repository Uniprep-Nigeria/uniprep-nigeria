const demoUniversities=[];
let universities=[], filter='All';
const grid=document.querySelector('#universityGrid');
const search=document.querySelector('#search');
const uniSelect=document.querySelector('#uniSelect');
const hasSupabase=!!(window.supabase && window.SUPABASE_URL && window.SUPABASE_KEY);
const client=hasSupabase ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_KEY) : null;

function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function escapeAttr(v){return String(v??'').replace(/\\/g,'\\\\').replace(/'/g,"\\'");}
function setStatus(text, bad=false){
  let n=document.querySelector('.connection-notice');
  if(!n){n=document.createElement('div');n.className='connection-notice';grid.parentNode.insertBefore(n,grid);}
  n.textContent=text;
  n.style.cssText=`margin:12px 0;padding:12px 14px;border-radius:10px;background:${bad?'#fee2e2':'#e8f5ee'};color:${bad?'#991b1b':'#166534'};border:1px solid ${bad?'#fecaca':'#bbf7d0'};font-size:13px;`;
}

async function loadUniversities(){
  grid.innerHTML='<p>Loading universities…</p>';
  if(!client){setStatus('Supabase configuration was not loaded.',true);universities=[];render();return;}
  try{
    // Query universities directly. Do not use a nested states() join here because
    // a missing relationship/RLS policy on states can make the whole query fail.
    const {data,error}=await client.from('universities')
      .select('id,name,short_name,ownership,university_type,state_id,location,official_website,is_active')
      .eq('is_active',true)
      .order('name',{ascending:true});
    if(error) throw error;
    universities=(data||[]).map(u=>({id:u.id,name:u.name,short:u.short_name||'',type:u.ownership,stateId:u.state_id||'',location:u.location||'',website:u.official_website||''}));
    if(!universities.length){setStatus('Supabase connected, but no active universities were returned. Check that is_active is true.',true);}
    else setStatus(`${universities.length} universities loaded from Supabase.`);
    render();
  }catch(error){
    console.error('UniPrep university query failed:',error);
    universities=[];
    setStatus(`Could not load universities from Supabase: ${error.message||'Unknown error'}`,true);
    render();
  }
}

function render(){
  if(!grid)return;
  const q=(search?.value||'').trim().toLowerCase();
  const filtered=universities.filter(u=>(filter==='All'||u.type===filter)&&(`${u.name} ${u.short} ${u.location}`).toLowerCase().includes(q));
  grid.innerHTML=filtered.map(u=>`<article class="uni"><span class="tag">${escapeHtml(u.type)}</span><h3>${escapeHtml(u.name)}</h3><p>${escapeHtml(u.short)}${u.location?' • '+escapeHtml(u.location):''}</p><p>Question bank ready for yearly expansion</p><button class="btn" onclick="chooseUni('${escapeAttr(u.id)}')">Practice →</button></article>`).join('')||'<p>No university found.</p>';
  if(uniSelect) uniSelect.innerHTML=universities.map(u=>`<option value="${escapeAttr(u.id)}">${escapeHtml(u.short)} — ${escapeHtml(u.name)}</option>`).join('');
}

function chooseUni(id){if(uniSelect)uniSelect.value=id;location.hash='mock';}

document.querySelectorAll('.filters button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.filter;render();}));
if(search)search.addEventListener('input',render);

async function startDemo(){
  const selected=universities.find(u=>u.id===uniSelect?.value);
  if(!selected){alert('Please select a university.');return;}
  if(!client){alert('Supabase is not connected.');return;}
  const {data,error}=await client.from('questions').select('id,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation').eq('university_id',selected.id).eq('is_published',true).limit(1);
  if(error){alert(`Connected to Supabase, but questions could not be read: ${error.message}`);return;}
  if(!data?.length){alert(`${selected.short||selected.name} is connected. No published questions have been added yet.`);return;}
  alert('CBT database connection works! A published question was found.');
}
window.startDemo=startDemo; window.chooseUni=chooseUni;
loadUniversities();
