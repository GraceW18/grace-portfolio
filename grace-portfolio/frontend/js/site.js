// Public pages keep their saved HTML if the content service is offline.
const PortfolioSite = (() => {
  let copy = {workshop:'The Workshop', caseButton:'View case study', archiveTitle:'All builds',featureLabel:'Featured build'};
  const select = selector => document.querySelector(selector);
  function text(selector, value) {
    const el = select(selector);
    if (!el) return;
    el.textContent = value;
    el.hidden = !value;
  }
  function accented(value) {
    const node = document.createElement('span');
    const parts = value.trim().split(/\s+/);
    const last = document.createElement('em');
    last.textContent = parts.pop();
    if (parts.length) node.append(parts.join(' ')+' ');
    node.append(last);
    return node.innerHTML;
  }
  function render({content, selected, post}) {
    copy = {...content};
    for (const key of ['caseButton','allButton']) {
      if (copy[key]) copy[key] = copy[key].replace(/\s*\u2197\uFE0F?/g,'');
    }
    const name = copy.name;
    const logo = select('.nav-logo');
    logo.setAttribute('aria-label',name+' home');
    for (const a of document.querySelectorAll('.nav-links a,.mobile-menu a')) {
      const page = a.dataset.page || a.textContent.trim().toLowerCase();
      if (copy[page+'Nav']) a.textContent = copy[page+'Nav'];
    }
    if (!select('#page-home')) {
      logo.textContent = name;
      document.title = 'Article · '+name;
      return;
    }
    document.title = name;
    logo.textContent = copy.initials;
    select('.opening h1').innerHTML = accented(name);
    const fields = {
      currentlyTitle:'.now-heading',timelineTitle:'.timeline .eyebrow',hobbyTitle:'.hobbies-section .eyebrow',
      writingLabel:'#page-blog .eyebrow',aboutNav:'#page-about .eyebrow',libraryNav:'#page-library .eyebrow',
      contactNav:'#page-contact .eyebrow',sent:'#contactSuccess',
      discipline:'.opening .folio-label', intro:'.opening .intro', caption:'.fold figcaption',
      workButton:'.opening .btn-dark', writingButton:'.opening .btn-outline',
      workTitle:'.selection h2', allButton:'.selection header button',
      education:'#page-about .folio-label', aboutTitle:'#page-about .section-title',
      blogTitle:'#page-blog .section-title', blogIntro:'#page-blog .section-intro',
      libraryTitle:'#page-library .section-title', libraryIntro:'#page-library .section-intro',
      contactTitle:'.contact-big', contactIntro:'.contact-sub'
    };
    for (const [key, selector] of Object.entries(fields)) text(selector,copy[key]);
    document.querySelectorAll('.skills-label').forEach((label,i) => {
      label.textContent=copy[['languages','frameworks','tools'][i]];
    });
    const send = select('.contact-form .form-actions button');
    send.firstChild.textContent=copy.send+' ';
    const img = select('.fold img');
    if (copy.heroImage) {
      img.onerror = () => { img.onerror=null; img.src='crane.svg'; };
      img.src = copy.heroImage;
    }
    img.alt = copy.heroAlt;
    const availability = select('.availability');
    const badge = select('.availability-tag');
    text('.availability-tag',copy.badge);
    availability.replaceChildren(badge,copy.availability);
    availability.hidden = !copy.availability && !copy.badge;
    const track = select('#hobbyTrack');
    const icons = new Map([...track.children].map(node=>[node.textContent.trim(),node.dataset.icon]));
    const items = copy.hobbies.split(',').map(t=>t.trim()).filter(Boolean);
    track.parentElement.hidden = !items.length;
    track.replaceChildren();
    for (const title of [...items,...items]) {
      const item = document.createElement('span');
      item.className = 'hobby-item';
      const icon = document.createElement('i');
      icon.dataset.lucide = hobbyIconMap[icons.get(title)] || 'star';
      icon.style.cssText='width:12px;height:12px;flex-shrink:0';
      item.append(icon,title);
      track.append(item);
    }
    window.lucide?.createIcons();
    text('footer p','© '+new Date().getFullYear()+' '+name+(copy.footer?' · '+copy.footer:''));
    document.querySelectorAll('.c-link').forEach((link,i)=>{
      const value = [copy.email,copy.linkedin,copy.github][i];
      if (!value) { link.remove(); return; }
      const icon = link.firstElementChild;
      link.href = i ? value : 'mailto:'+value;
      link.rel = 'noopener noreferrer';
      link.replaceChildren(icon,value.replace(/^https:\/\//,'').replace(/\/$/,''));
    });
    const work = select('.studies');
    work.replaceChildren();
    select('.selection header').hidden = !selected.length;
    work.hidden = !selected.length;
    for (const p of selected) {
      const display = p.presentation || {};
      const button = document.createElement('button');
      button.className = 'study';
      button.onclick = () => location.hash = 'project-'+p.id;
      const art = document.createElement('span');
      art.setAttribute('aria-hidden','true');
      if (['0','1','2'].includes(display.art)) art.className='plate art'+display.art;
      else {
        art.className = 'plate project-sketch';
        art.innerHTML = drawPuzzle(display.blueprint || display.blocks || (display.puzzle ?? 3),true);
      }
      const label = document.createElement('span');
      label.className='folio-label';
      label.textContent = display.homeLabel || display.label || p.label;
      const title = document.createElement('strong');
      title.textContent=p.title;
      const summary = document.createElement('span');
      summary.textContent=display.homeSummary || p.summary;
      button.append(art,label,title,summary);
      work.append(button);
    }
    const essay = select('.essay');
    essay.hidden = !post;
    if (post) {
      const label = essay.querySelector('span');
      label.textContent = copy.essayLabel;
      essay.replaceChildren(label,post.title+'');
      essay.onclick = () => location.href='article.html?id='+post.id;
    }
    select('.selection').hidden = !post && !selected.length;
  }
  // app.js defines apiFetch and the icon map after this shared script loads.
  const ready = new Promise(resolve => document.addEventListener('DOMContentLoaded',resolve,{once:true}))
    .then(()=>apiFetch('/api/site')).then(render).catch(()=>console.warn('Using saved portfolio copy.'));
  return {ready, get copy(){return copy;}, heading:()=>accented(copy.workshop)};
})();
