const Workshop = (() => {
  const host = document.querySelector('#page-projects');
  const root = host.querySelector('.workshop');
  const puzzles = ['Heart','Projector','Monoplane','Puzzle cube','Cabinet','Music box','Coin bank','Typewriter'];
  const modelFor = p => p.presentation?.blocks || (p.presentation?.puzzle ?? 3);
  const dateLabel = p => {
    const date = p.presentation?.projectDate;
    return date ? ' · '+new Date(date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}) : '';
  };
  const label = p => p.presentation?.label || p.type_label || 'Project';
  function topics(p) {
    const assigned = (p.tags || []).map(t => t.name).filter(Boolean);
    const extra = (p.presentation?.topics || '').split(',').map(t => t.trim()).filter(Boolean);
    return [...new Set([...extra, ...assigned])];
  }
  const escape = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  let data, pending, category = 'All work', query = '', lastScroll = 0;
  let saved = false;
  function board(p) {
    const i = modelFor(p);
    return `<figure class="board"><div class="legend"><span>Fig. ${String(data.indexOf(p)+1).padStart(2,'0')} / ${puzzles[i] || 'Block sculpture'}</span><span>Assembly drawing</span></div>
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
  let projectOrder = 'studio';
  function archive() {
    const lead = data.find(p => p.featured) || data[0];
    const filters = ['All work', ...new Set(data.flatMap(topics))];
    if (!filters.includes(category)) category = 'All work';
    root.innerHTML = `<div class="title flex"><h1>${PortfolioSite.heading()}</h1>
      <label class="search"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><input type="search" aria-label="Search projects" placeholder="Search projects"></label></div>
      <div class="tools" role="group" aria-label="Filter by topic">${filters.map(t => '<button>'+escape(t)+'</button>').join('')}</div>
      ${saved ? '<p>Showing saved projects while the live collection is unavailable.</p>' : ''}
      <div id="lead">${lead ? `<div class="feature">${board(lead)}<div>
      <div class="tag">${escape(PortfolioSite.copy.featureLabel)} / ${escape(label(lead))}</div><h2>${escape(lead.title)}</h2>
      <p>${escape(lead.summary)}</p><div class="stack">${escape(lead.tech_stack?.split(',').join(' ·'))}</div>
      <a class="primary" href="${link(lead)}">${escape(PortfolioSite.copy.caseButton)}</a></div></div>` : ''}</div>
      <div class="archive flex"><h2>All builds</h2><label class="sort-control">Sort by <select id="projectSort"><option value="studio">Display order</option><option value="new">Newest first</option><option value="old">Oldest first</option><option value="az">Title A–Z</option><option value="za">Title Z–A</option></select></label><span class="mono" role="status"></span></div><div id="builds"></div>`;
    wire();
    const input = root.querySelector('input');
    const sort = root.querySelector('#projectSort');
    sort.value = projectOrder;
    sort.onchange = () => { projectOrder = sort.value; filter(); };
    input.value = query;
    input.oninput = () => { query = input.value; filter(); };
    root.querySelectorAll('.tools button').forEach(b => b.onclick = () => { category = b.textContent; filter(); });
    filter();
  }
  function filter() {
    const all = category === 'All work' && !query.trim();
    root.querySelector('#lead').hidden = !all;
    root.querySelector('.archive h2').textContent = all ? PortfolioSite.copy.archiveTitle : 'Results';
    root.querySelectorAll('.tools button').forEach(b => b.setAttribute('aria-pressed',b.textContent === category));
    const found = data.filter(p => (category === 'All work' || topics(p).includes(category)) &&
      [p.title,p.summary,p.role,p.problem,p.results,p.tech_stack,p.type_label,label(p),...topics(p)].join(' ').toLowerCase().includes(query.toLowerCase().trim()));
    root.querySelector('[role=status]').textContent = found.length + (found.length === 1 ? ' project' : ' projects');
    root.querySelector('#builds').innerHTML = orderedItems(found, projectOrder, true).map(p => `<a class="row" href="${link(p)}">
      ${drawPuzzle(modelFor(p)<0 ? 3 : modelFor(p),true)}<strong>${escape(p.title)}</strong>
      <span>${escape(label(p))}${dateLabel(p)}</span><i aria-hidden="true">↗</i></a>`).join('') ||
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
    const raw = p.results || '';
    const prefix = p.title + ' Description:';
    const text = raw.startsWith(prefix) ? raw.slice(prefix.length).trim() : raw;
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
    const steps = (p.presentation?.flow || '').split('→').map(s => s.trim()).filter(Boolean);
    const diagram = steps.length ? '<div class="agent-path">' + steps.map(step =>
      '<strong>' + escape(step).replaceAll(' / ', '<br>') + '</strong>').join('<span aria-hidden="true">→</span>') + '</div>' : '';
    root.innerHTML = `<div class="case"><a class="back" href="#projects">← Back to projects</a>
      <div class="feature"><div><div class="tag">${escape(label(p))}${dateLabel(p)}</div>
      <h1>${escape(p.title)}</h1><div class="intro" aria-label="Description">${prose(p.summary)}</div></div>${board(p)}</div>
      ${section('The problem',prose(p.problem))}
      ${section('My role',prose(p.role?.replace(/^Process Description:\s*/i,'').replaceAll(' -> ',' → ')))}
      ${section('Tech stack',stack.length ? '<ul class="technologies">'+stack.map(s=>'<li>'+escape(s)+'</li>').join('')+'</ul>' : 'Not provided.')}
      ${section('Results',results(p)+diagram+(gallery ? '<div class="gallery">'+gallery+'</div>' : ''))}
      ${section('Trade-offs',prose(p.tradeoffs))}
      ${section('Technical challenge',prose(p.challenge))}
      ${section('Links','<div class="links">'+projectLinks(p)+'</div>')}
      <div class="flex foot"><a href="#projects">← ${escape(PortfolioSite.copy.archiveTitle)}</a>${next!==p ? `<a href="${link(next)}">Next: ${escape(next.title)} →</a>` : ''}</div></div>`;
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
    if (!data || saved || location.hash === '#projects') {
      pending ||= apiFetch('/api/projects').then(rows => {
        data = rows;
        saved = false;
      }).catch(() => {
        data = portfolioData.projects;
        saved = true;
      }).finally(() => { pending = null; });
      await Promise.all([pending, PortfolioSite.ready]);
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
