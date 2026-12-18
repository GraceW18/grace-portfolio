const Workshop = (() => {
  const host = document.querySelector('#page-projects');
  const root = host.querySelector('.workshop');
  const styles = [
    [20, 'Health tech · Android', 'Heart', ['Apps']],
    [7, 'Full-stack · Django', 'Projector', ['Apps']],
    [14, 'AI · Google', 'Monoplane', ['AI']],
    [15, 'Research · Georgia Tech', 'Puzzle cube', ['Research','Systems']],
    [16, 'Systems · Java', 'Cabinet', ['Systems']],
    [17, 'Hardware · MedTech Hack', 'Music box', ['Hardware']],
    [18, 'Web app · AI', 'Coin bank', ['Apps','AI']],
    [19, 'Research · Policy', 'Typewriter', ['Research']]
  ];
  const escape = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const modelFor = p => styles.findIndex(style => style[0] === p.id);
  const label = p => styles[modelFor(p)]?.[1] || p.type_label || 'Project';
  function topics(p) {
    if (p.id === 19) return ['Research'];
    const assigned = (p.tags || []).map(t => t.name).filter(Boolean);
    const defaults = styles[modelFor(p)]?.[3] || (p.type_label || '').split(/[·/]/).map(s => s.trim()).filter(Boolean);
    return [...new Set([...defaults, ...assigned])];
  }
  let data, pending, category = 'All work', query = '', lastScroll = 0;
  let saved = false;
  function board(p) {
    const i = modelFor(p);
    return `<figure class="board"><div class="legend"><span>Fig. ${String(data.indexOf(p)+1).padStart(2,'0')} / ${styles[i]?.[2] || 'Puzzle cube'}</span><span>Assembly drawing</span></div>
      ${drawPuzzle(i < 0 ? 3 : i)}
      <figcaption class="legend"><span class="mode">Blueprint</span><button aria-pressed="false">Show wood</button></figcaption></figure>`;
  }
  function wire() {
    const el = root.querySelector('.board');
    if (!el) return;
    const btn = el.querySelector('button');
    let fixed = false, hover = false;
    function paint() {
      el.classList.toggle('wood',fixed || hover);
      el.querySelector('.mode').textContent = fixed || hover ? 'Birch plywood' : 'Blueprint';
      btn.textContent = fixed ? 'Show blueprint' : hover ? 'Keep wood' : 'Show wood';
      btn.setAttribute('aria-pressed',fixed);
    }
    el.querySelector('svg').onpointerenter = e => { if (e.pointerType === 'mouse') { hover = true; paint(); } };
    el.onpointerleave = () => { hover = false; paint(); };
    btn.onclick = () => { fixed = !fixed; hover = false; paint(); };
  }
  const link = p => '#project-' + p.id;
  function archive() {
    const lead = data.find(p => p.id === 14) || data[0];
    const filters = ['All work', ...new Set(data.flatMap(topics))];
    if (!filters.includes(category)) category = 'All work';
    root.innerHTML = `<div class="title flex"><h1>The <em>Workshop</em></h1>
      <label class="search"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><input type="search" aria-label="Search projects" placeholder="Search projects"></label></div>
      <div class="tools" role="group" aria-label="Filter by topic">${filters.map(t => '<button>'+escape(t)+'</button>').join('')}</div>
      ${saved ? '<p>Showing saved projects while the live collection is unavailable.</p>' : ''}
      <div id="lead">${lead ? `<div class="feature">${board(lead)}<div>
      <div class="tag">Featured build / ${escape(label(lead))}</div><h2>${escape(lead.title)}</h2>
      <p>${escape(lead.summary)}</p><div class="stack">${escape(lead.tech_stack?.split(',').join(' ·'))}</div>
      <a class="primary" href="${link(lead)}">View case study ↗</a></div></div>` : ''}</div>
      <div class="archive flex"><h2>All builds</h2><span class="mono" role="status"></span></div><div id="builds"></div>`;
    wire();
    const input = root.querySelector('input');
    input.value = query;
    input.oninput = () => { query = input.value; filter(); };
    root.querySelectorAll('.tools button').forEach(b => b.onclick = () => { category = b.textContent; filter(); });
    filter();
  }
  function filter() {
    const all = category === 'All work' && !query.trim();
    root.querySelector('#lead').hidden = !all;
    root.querySelector('.archive h2').textContent = all ? 'All builds' : 'Results';
    root.querySelectorAll('.tools button').forEach(b => b.setAttribute('aria-pressed',b.textContent === category));
    const found = data.filter(p => (category === 'All work' || topics(p).includes(category)) &&
      [p.title,p.summary,p.role,p.problem,p.results,p.tech_stack,p.type_label,label(p),...topics(p)].join(' ').toLowerCase().includes(query.toLowerCase().trim()));
    root.querySelector('[role=status]').textContent = found.length + (found.length === 1 ? ' project' : ' projects');
    root.querySelector('#builds').innerHTML = found.map(p => `<a class="row" href="${link(p)}">
      ${drawPuzzle(modelFor(p)<0 ? 3 : modelFor(p),true)}<strong>${escape(p.title)}</strong>
      <span>${escape(label(p))}</span><i aria-hidden="true">↗</i></a>`).join('') ||
      '<div id="empty">No matching projects. <button>Clear filters</button></div>';
    const clear = root.querySelector('#empty button');
    if (clear) clear.onclick = () => { category='All work'; query=''; archive(); root.querySelector('input').focus(); };
  }

  function prose(value) {
    const text = (value || '').trim();
    if (!text) return '<p>Not provided.</p>';
    if (window.marked && window.DOMPurify) return DOMPurify.sanitize(marked.parse(text));
    return '<p>'+escape(text).replaceAll('\n','<br>')+'</p>';
  }
  function results(p) {
    const text = (p.results || '').replace(/^GT Movies Store Description:\s*/i,'');
    const parts = text.split(/^\d+\.\s+/m);
    if (parts.length < 2) return prose(text);
    const intro = parts.shift().trim().replace(/\s+-$/,':');
    return (intro ? prose(intro) : '') + '<ol>' + parts.map(item => {
      const colon = item.indexOf(':');
      return '<li>' + (colon > 0 && colon < 65
        ? '<strong>'+escape(item.slice(0,colon+1))+'</strong> '+escape(item.slice(colon+1).trim())
        : prose(item)) + '</li>';
    }).join('') + '</ol>';
  }
  function projectLinks(p) {
    const links = (Array.isArray(p.links) ? p.links : [p.links]).filter(Boolean);
    return links.map(l => /^https?:\/\//i.test(l.url || '')
      ? `<a href="${escape(l.url)}" target="_blank" rel="noopener noreferrer">${escape(l.label || 'Visit project')} ↗</a>`
      : escape(l.label)).filter(Boolean).join(' ') || 'No public links available.';
  }
  function detail(p) {
    const next = data[(data.indexOf(p)+1)%data.length];
    const section = (name,html) => `<section class="body"><h2>${name}</h2><div>${html}</div></section>`;
    const stack = (p.tech_stack || '').split(',').map(s=>s.trim()).filter(Boolean);
    const pictures = (p.images || []).filter(url => /^(?:https?:\/\/|\/api\/projects\/images\/|data:image\/(?:png|jpeg);base64,)/i.test(url));
    const gallery = pictures.map((url,i) => {
      const src = url.startsWith('/api/') && typeof BASE_URL !== 'undefined' ? BASE_URL + url : url;
      return `<button type="button" aria-haspopup="dialog"><img alt="${escape(p.title)} interface, screenshot ${i+1}" src="${escape(src)}"></button>`;
    }).join('');
    const diagram = p.id === 14 ? '<div class="agent-path"><span>Travel preferences</span><span aria-hidden="true">→</span><strong>Activities agent<br>Dining agent</strong><span aria-hidden="true">→</span><strong>Itinerary agent</strong></div>' : '';
    root.innerHTML = `<div class="case"><a class="back" href="#projects">← Back to the workshop</a>
      <div class="feature"><div><div class="tag">${escape(label(p))}</div>
      <h1>${escape(p.title)}</h1><div class="intro" aria-label="Description">${prose(p.summary)}</div></div>${board(p)}</div>
      ${section('The problem',prose(p.problem))}
      ${section('My role',prose(p.role?.replace(/^Process Description:\s*/i,'').replaceAll(' -> ',' → ')))}
      ${section('Tech stack',stack.length ? '<ul class="technologies">'+stack.map(s=>'<li>'+escape(s)+'</li>').join('')+'</ul>' : 'Not provided.')}
      ${section('Results',results(p)+diagram+(gallery ? '<div class="gallery">'+gallery+'</div>' : ''))}
      ${section('Trade-offs',prose(p.tradeoffs))}
      ${section('Technical challenge',prose(p.challenge))}
      ${section('Links','<div class="links">'+projectLinks(p)+'</div>')}
      <div class="flex foot"><a href="#projects">← All builds</a>${next!==p ? `<a href="${link(next)}">Next: ${escape(next.title)} →</a>` : ''}</div></div>`;
    root.querySelectorAll('.gallery button').forEach(button => {
      button.onclick = () => {
        const dialog = document.createElement('dialog');
        dialog.setAttribute('aria-label',p.title+' screenshot');
        dialog.innerHTML = '<button autofocus>Close ×</button>';
        dialog.append(button.querySelector('img').cloneNode());
        dialog.onclick = e => { if (e.target.tagName !== 'IMG') dialog.close(); };
        dialog.onclose = () => dialog.remove();
        root.append(dialog);
        dialog.showModal();
      };
    });
    wire();
  }
  root.addEventListener('click',e => {
    if (e.target.closest('a[href^="#project-"]') && !root.querySelector('.case')) lastScroll = scrollY;
  });
  async function load() {
    if (!data || saved) {
      pending ||= apiFetch('/api/projects').then(rows => {
        data = rows;
        saved = false;
      }).catch(() => {
        data = portfolioData.projects;
        saved = true;
      }).finally(() => { pending = null; });
      await pending;
    }
    if (!host.classList.contains('active')) return;
    const p = data.find(item => link(item) === location.hash);
    if (p) detail(p);
    else archive();
    root.querySelector('h1').tabIndex = -1;
    root.querySelector('h1').focus({preventScroll:true});
    window.scrollTo({top:p ? 0 : lastScroll,behavior:'instant'});
  }
  return {load};
})();
