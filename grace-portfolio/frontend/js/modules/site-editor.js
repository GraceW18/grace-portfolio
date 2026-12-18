async function renderSiteEditor() {
  const content = document.getElementById('studio-content');
  const form = document.createElement('form');
  form.className = 'site-editor';
  form.textContent = 'Loading site content…';
  content.replaceChildren(form);
  let site, projects, posts;
  try {
    [site, projects, posts] = await Promise.all(['/api/site','/api/projects','/api/posts'].map(url=>apiFetch(url)));
  } catch (err) {
    form.textContent = 'Cannot load site content. '+err.message;
    return;
  }
  if (!form.isConnected) return;
  const groups = [
    ['Navigation', {homeNav:'Home',aboutNav:'About',projectsNav:'Projects',blogNav:'Blog',libraryNav:'Library',contactNav:'Contact'}],
    ['Identity', {name:'Full name',initials:'Monogram',footer:'Footer after your name'}],
    ['Homepage', {discipline:'Study or professional focus',intro:'Introduction',badge:'Availability badge',availability:'Availability message',workButton:'Projects button',writingButton:'Writing button',heroImage:'Illustration URL (leave empty for the paper crane)',heroAlt:'Illustration alt text',caption:'Illustration caption',hobbies:'Scrolling interests, separated by commas'}],
    ['Selected work', {workTitle:'Heading',allButton:'All projects button',essayLabel:'Blog link label'}],
    ['Projects', {featureLabel:'Featured label',workshop:'Workshop heading',archiveTitle:'Archive heading',caseButton:'Featured project button'}],
    ['About', {aboutTitle:'Heading',education:'Education and graduation line',
      currentlyTitle:'Current activities',timelineTitle:'Experience heading',hobbyTitle:'Hobbies heading',
      languages:'First skills group',frameworks:'Second skills group',tools:'Third skills group',
      reading:'First activity',listening:'Second activity',watching:'Third activity',working:'Fourth activity'}],
    ['Blog and Library', {writingLabel:'Blog section label',blogTitle:'Blog heading',blogIntro:'Blog introduction',libraryTitle:'Library heading',libraryIntro:'Library introduction'}],
    ['Contact', {contactTitle:'Heading',contactIntro:'Invitation',email:'Email',linkedin:'LinkedIn URL',github:'GitHub URL',send:'Send button',sent:'Confirmation message'}]
  ];
  const fields = {};
  form.innerHTML = `<header><h1>Site content</h1><button class="primary" type="submit">Save changes</button></header>
    <p role="status"></p><p>Manage public text and homepage links here. Use Projects for the featured build and About for your bio, skills and timeline.</p>`;
  function makeField(parent,key,label) {
    const wrap = document.createElement('label');
    const input = document.createElement(['intro','availability','contactIntro','blogIntro','libraryIntro','hobbies'].includes(key)?'textarea':'input');
    if (['linkedin','github','heroImage'].includes(key)) input.type='url';
    if (key==='email') input.type='email';
    input.name=key;
    input.required=key.endsWith('Nav') || ['send','sent','initials','name','workshop','caseButton','archiveTitle'].includes(key);
    input.maxLength=4000;
    input.value=site.content[key] || '';
    fields[key]=input;
    wrap.append(label,input);
    parent.append(wrap);
  }
  const slots = document.createElement('div');
  const post = document.createElement('select');
  post.append(new Option('Latest post','latest'),new Option('Hide blog link',''));
  for (const p of posts) post.append(new Option(p.title,p.id));
  post.value = site.content.post;
  if (post.selectedIndex < 0) post.value = '';
  function addSlot(id) {
    const row = document.createElement('div');
    const picker = document.createElement('select');
    picker.setAttribute('aria-label','Homepage project');
    picker.append(new Option('Choose a project',''));
    for (const p of projects) picker.append(new Option(p.title,p.id));
    picker.value = id || '';
    const remove = document.createElement('button');
    remove.type='button';
    remove.textContent='Remove';
    remove.onclick=()=>row.remove();
    row.append(picker,remove);
    slots.append(row);
  }
  for (const [title,labels] of groups) {
    const section = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = title;
    section.append(legend);
    for (const [key,label] of Object.entries(labels)) makeField(section,key,label);
    if (title==='Selected work') {
      const controls = document.createElement('div');
      controls.className='project-slots';
      controls.innerHTML='<p>Homepage projects appear in this order. Change the selections to reorder them. Edit individual summaries and artwork in Projects.</p>';
      const add=document.createElement('button');
      add.type='button';
      add.textContent='+ Add project';
      add.onclick=()=>{ if(slots.children.length<12) addSlot(); };
      for (const id of site.content.selected) if (projects.some(p=>p.id===id)) addSlot(id);
      const blog = document.createElement('label');
      blog.append('Featured writing',post);
      controls.append(slots,add,blog);
      section.append(controls);
    }
    if (title==='Homepage') {
      const note=document.createElement('p');
      note.textContent='Clear both availability fields to hide the message.';
      section.append(note);
    }
    form.append(section);
  }
  const status=form.querySelector('[role=status]');
  form.onsubmit=async event=>{
    event.preventDefault();
    const save = form.querySelector('[type=submit]');
    const values = Object.fromEntries(Object.entries(fields).map(([k,input])=>[k,input.value.trim()]));
    values.selected=Array.from(slots.querySelectorAll('select'),input=>Number(input.value)).filter(Boolean);
    values.post=post.value;
    save.disabled=true;
    status.textContent='Saving…';
    try {
      const result=await apiFetch('/api/site',{method:'PUT',body:JSON.stringify({revision:site.revision,content:values})});
      site.revision=result.revision;
      status.textContent='Saved. Refresh the portfolio to see your changes.';
    } catch (err) { status.textContent=err.message; }
    finally { save.disabled=false; }
  };
}
