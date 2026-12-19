/* Projects Manager */

async function renderProjectsManager() {
    const content = document.getElementById("studio-content");
    content.innerHTML = 
        StudioUI.pageHeader("Projects", "+ New Project", "newProject")
        + StudioUI.card(`<div id="projectsTable">${StudioUI.loading("Loading projects...")}</div>`);
    document.getElementById("newProject").onclick = () => renderProjectEditor();
    loadProjectsTable();
}

async function loadProjectsTable() {
    const table = document.getElementById("projectsTable");
    try {
        const projects = await BlogAPI.fetchProjects();
        if (!table.isConnected) return;
        if (!projects.length) {
            table.innerHTML = StudioUI.empty("No projects yet", "Add your first project to the Projects page.");
            return;
        }
        table.innerHTML = `
            <table class="studio-table">
                <thead><tr>
                    <th>Order</th><th>Title</th><th>Type</th>
                    <th>Tags</th><th>Workshop</th><th>Actions</th>
                </tr></thead>
                <tbody>${projects.map(createProjectRow).join("")}</tbody>
            </table>`;
        if (window.lucide) lucide.createIcons();
        table.querySelectorAll('.feature-project:not(:disabled)').forEach(button => {
            button.onclick = async () => {
                const id = Number(button.dataset.id);
                table.querySelectorAll('.feature-project').forEach(b => b.disabled = true);
                button.textContent = 'Saving…';
                try {
                    await apiFetch('/api/site/featured', {method:'PUT',body:JSON.stringify({id})});
                    if (table.isConnected) await loadProjectsTable();
                } catch (err) {
                    alert(err.message);
                    if (table.isConnected) await loadProjectsTable();
                }
            };
        });
        table.querySelectorAll(".editProject").forEach(btn => {
            btn.onclick = () => {
                const id = Number(btn.dataset.id);
                const project = projects.find(p => p.id === id);
                renderProjectEditor(project);
            };
        });
        table.querySelectorAll(".deleteProject").forEach(btn => {
            btn.onclick = async () => {
                const id = Number(btn.dataset.id);
                const p = projects.find(p => p.id === id);
                const confirmed = await AdminUI.confirm(
                    "Delete Project",
                    `<strong>${pEsc(p.title)}</strong> · ${pEsc(p.presentation?.projectDate || 'Undated')}<br><br>This cannot be undone.`
                );
                if (!confirmed) return;
                try {
                    await BlogAPI.deleteProject(id);
                    loadProjectsTable();
                } catch (err) { alert(err.message); }
            };
        });
    } catch (err) {
        table.innerHTML = `<p style="color:var(--danger);">${pEsc(err.message)}</p>`;
    }
}

function createProjectRow(p) {
    const tagChips = (p.tags || []).map(t => `
        <span class="b-tag" style="background:${hexToBgP(t.color)};color:${t.color};border:1px solid ${t.color}33;">
            ${pEsc(t.name)}
        </span>`).join(" ");
    return `
        <tr>
            <td>${p.display_order ?? 0}</td>
            <td><strong>${pEsc(p.title)}</strong><br><span style="color:var(--muted);font-size:.8rem;">${pEsc(p.summary||'')}</span></td>
            <td><span style="font-size:.72rem;color:var(--muted);">${pEsc(p.type_label||'')}</span></td>
            <td>${tagChips}</td>
            <td><button class="feature-project" data-id="${p.id}" aria-label="${p.featured?'Featured':'Set as featured'}: ${pEsc(p.title)}" ${p.featured?'disabled':''}>${p.featured?'★ Featured':'☆ Set as featured'}</button></td>
            <td class="studio-row-actions">
                <button class="editProject" data-id="${p.id}">Edit</button>
                <button class="deleteProject danger" data-id="${p.id}">Delete</button>
            </td>
        </tr>`;  
}

async function renderProjectEditor(project = null) {
    const content = document.getElementById("studio-content");
    const isEdit = !!project;
    const links = Array.isArray(project?.links) ? project.links : project?.links ? [project.links] : [];
    const display = project?.presentation || {};
    let images = Array.isArray(project?.images) ? [...project.images] : [];
    const markdownHint = '<span style="color:var(--muted);font-weight:400;">Markdown supported</span>';

    content.innerHTML = `
        <button id="backProjects">← Back</button>
        <div class="editor-layout">
            <section class="editor-form">
                <h1>${isEdit ? "edit Project" : "New Project"}</h1>
                <label>Project Title</label>
                <input id="pjTitle" placeholder="e.g. Multi-Agent AI Travel Planner" value="${pAttr(project?.title || '')}">

                <label for="projectDate">Project completion date</label>
                <input id="projectDate" type="date" value="${pAttr(display.projectDate)}">
                <small>Newest and oldest use this date. Undated work follows in display order.</small>
                <label>One-sentence Summary (project goal)</label>
                <input id="pjSummary" placeholder="What does this project do, in one sentence?" value="${pAttr(project?.summary || '')}">

                <label>Type / Default label <span style="color:var(--muted);font-weight:400;">(used when Workshop label is blank)</span></label>
                <input id="pjType" value="${pAttr(project?.type_label || '')}">

                <details class="presentation-fields">
                    <summary>Workshop and homepage display</summary>
                    <label for="shortLabel">Workshop label (defaults to Type)</label>
                    <input id="shortLabel" value="${pAttr(display.label)}">
                    <label for="topics">Extra topics, comma separated (shown with project tags)</label>
                    <input id="topics" value="${pAttr(display.topics)}">
                    <label for="puzzle">Blueprint and wooden puzzle</label>
                    <select id="puzzle">${['Heart','Projector','Monoplane','Puzzle cube','Cabinet','Music box','Coin bank','Typewriter'].map((v,i)=>`<option value="${i}" ${i===(display.puzzle??3)?'selected':''}>${v}</option>`).join('')}<option value="custom">Generate from a description…</option></select>
                    <div id="blueprintEditor" hidden>
                        <label for="designPrompt">Describe your blueprint</label>
                        <textarea id="designPrompt" maxlength="600" rows="4" placeholder="A grand piano with a raised lid, exposed strings, and a small bench, viewed from above at an angle."></textarea>
                        <small>Generate blueprint sends this description to Vercel AI Gateway and uses AI credits.</small>
                        <button type="button" style="display:block;margin:12px 0">Generate blueprint</button>
                        <button type="button" id="localBlueprint">Generate on this device</button>
                        <small id="localHint">Uses built-in browser AI without Vercel credits. The first use may download a model.</small>
                        <div role="status" aria-live="polite"></div>
                    </div>
                    <div id="modelPreview"></div>
                    <small>Blueprint on the left, wood on the right. Save the project to keep your design.</small>
                    <style>
                    #modelPreview{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:12px 0}
                    #modelPreview div{background:#eef6fc;color:#245182}
                    #modelPreview .wood{background:#faf4ec}
                    #modelPreview svg{display:block;width:100%}
                    #modelPreview .parts{stroke:currentColor;stroke-width:2;fill:#f3f8fc;stroke-linejoin:round}
                    #modelPreview .wood .parts{fill:var(--grain);stroke:#754322}
                    #modelPreview .wood .guides{display:none}
                    #modelPreview .wood .edge{fill:#96562f}
                    #modelPreview .wood .mid{fill:#c78a50}
                    #modelPreview .wood .hole{fill:#533526}
                    </style>
                    <label for="flow">Optional results diagram (separate steps with →)</label>
                    <input id="flow" value="${pAttr(display.flow)}">
                    <label for="homeLabel">Homepage label (optional)</label>
                    <input id="homeLabel" value="${pAttr(display.homeLabel)}">
                    <label for="homeSummary">Homepage summary (blank uses project summary)</label>
                    <textarea id="homeSummary">${pEsc(display.homeSummary)}</textarea>
                    <label for="art">Homepage illustration</label>
                    <select id="art">${['puzzle','0','1','2'].map((key,i)=>`<option value="${key}" ${key===(display.art??'puzzle')?'selected':''}>${['Project blueprint','Paper plane','Tensor','Waveform'][i]}</option>`).join('')}</select>
                </details>
                <label>The Problem <span style="color:var(--muted);font-weight:400;">what issue this solves, or why you built it · </span>${markdownHint}</label>
                <textarea id="pjProblem" rows="3">${pEsc(project?.problem || '')}</textarea>
                
                <label>Your Role <span style="color:var(--muted);font-weight:400;">your specific contributions · </span>${markdownHint}</label>
                <textarea id="pjRole" rows="3">${pEsc(project?.role || '')}</textarea>

                <label>Tech Stack <span style="color:var(--muted);font-weight:400;">comma-separated languages &amp; tools</span></label>
                <input id="pjStack" placeholder="Python, Google ADK, Vertex AI, BigQuery" value="${pAttr(project?.tech_stack || '')}">

                <label>Quantifiable Results <span style="color:var(--muted);font-weight:400;">· </span>${markdownHint}</label>
                <textarea id="pjResults" rows="2" placeholder="e.g. ~90% cost reduction; 5th place at MedTech Hack">${pEsc(project?.results || '')}</textarea>

                <label>Engineering Trade-offs <span style="color:var(--muted);font-weight:400;">· </span>${markdownHint}</label>
                <textarea id="pjTradeoffs" rows="2" placeholder="What did you choose to prioritize, and what did it cost?">${pEsc(project?.tradeoffs || '')}</textarea>

                <label>Technical Challenge <span style="color:var(--muted);font-weight:400;">· </span>${markdownHint}</label>
                <textarea id="pjChallenge" rows="2" placeholder="The hardest problem you had to solve">${pEsc(project?.challenge || '')}</textarea>

                <label>Accent Color</label>
                <select id="pjAccent">
                    ${['indigo', 'teal'].map(a =>
                        `<option value="${a}" ${project?.accent===a?'selected':''}>${a.charAt(0).toUpperCase()+a.slice(1)}</option>`
                    ).join('')}
                </select>

                <label>Display Order <span style="color:var(--muted);font-weight:400;">(lower shows first)</span></label>
                <input id="pjOrder" type="number" value="${project?.display_order ?? 0}">

                <label>Links</label>
                <div id="pjLinks"></div>
                <button type="button" id="pjAddLink" style="margin-top:6px;">+ Add Link</button>

                <label style="margin-top:16px;">Images <span style="color:var(--muted);font-weight:400;">(the first image is the project cover)</span></label>
                <div id="pjImages" class="pj-images" data-images="[]"></div>
                ${isEdit ? `
                    <input id="pjImageInput" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple hidden>
                    <button type="button" id="pjAddImage" style="margin-top:6px;">+ Add Images</button>
                    <p id="pjImageStatus" style="color:var(--muted);font-size:.78rem;margin:8px 0 0;">Drag thumbnails to reorder. JPEG, PNG, WebP, AVIF, or GIF; 4 MiB each.</p>
                ` : `<p style="color:var(--muted);font-size:.78rem;margin:8px 0 0;">Publish the project first, then edit it to upload images.</p>`}

                <label style="margin-top:16px;">Tags</label>
                <div id="projectTagPicker">Loading tags...</div>

                <hr>
                <button id="publishProject">${isEdit ? "Save Changes" : "Publish"}</button>
            </section>
            <section class="editor-preview" id="projectPreview"></section>
        </div>`;
    content.dataset.editingProjectId = isEdit ? project.id : "";
    document.getElementById("backProjects").onclick = () =>renderProjectsManager();

    setupBlueprint(display);
    // Links repeater
    const  linksWrap = document.getElementById("pjLinks");
    function addLinkRow(label = "", url = "") {
        const row = document.createElement("div");
        row.className = "pj-link-row";
        row.style.cssText = "display:flex;gap:8px;margin-bottom:6px;";
        row.innerHTML = `
            <input class="pjLinkLabel" placeholder="Label (e.g. GitHub)" value="${pAttr(label)}" style="flex:1;">
            <input class="pjLinkUrl" placeholder="https://..." value="${pAttr(url)}" style="flex:2;">
            <button type="button" class="pjRemoveLink danger"> X </button>
        `;
        row.querySelector(".pjRemoveLink").onclick = () => row.remove();
        linksWrap.appendChild(row);
    }
    links.forEach(l => addLinkRow(l.label || '', l.url || ''));
    if (!links.length) addLinkRow();
    document.getElementById("pjAddLink").onclick = () => addLinkRow();

    const imagesWrap = document.getElementById("pjImages");
    function syncImages() { imagesWrap.dataset.images = JSON.stringify(images); }
    function renderImages() {
        syncImages();
        imagesWrap.innerHTML = images.length ? images.map((url, index) => `
            <div class="pj-image-item" draggable="true" data-index="${index}">
                <img src="${pAttr(url)}" alt="Project image ${index + 1}">
                ${index === 0 ? '<span class="pj-image-cover">Cover</span>' : ''}
                <button type="button" class="pjRemoveImage danger" data-index="${index}" aria-label="Remove project image">×</button>
            </div>`).join('') : `<p class="pj-image-empty">No images yet — the existing gradient will be used.</p>`;
        imagesWrap.querySelectorAll('.pjRemoveImage').forEach(button => {
            button.onclick = () => { images.splice(Number(button.dataset.index), 1); renderImages(); updatePreview(); };
        });
        imagesWrap.querySelectorAll('.pj-image-item').forEach(item => {
            item.addEventListener('dragstart', event => event.dataTransfer.setData('text/plain', item.dataset.index));
            item.addEventListener('dragover', event => event.preventDefault());
            item.addEventListener('drop', event => {
                event.preventDefault();
                const from = Number(event.dataTransfer.getData('text/plain'));
                const to = Number(item.dataset.index);
                if (Number.isInteger(from) && from !== to) {
                    images.splice(to, 0, images.splice(from, 1)[0]);
                    renderImages(); updatePreview();
                }
            });
        });
    }
    renderImages();
    if (isEdit) {
        const imageInput = document.getElementById('pjImageInput');
        const imageStatus = document.getElementById('pjImageStatus');
        document.getElementById('pjAddImage').onclick = () => imageInput.click();
        imageInput.onchange = async () => {
            const files = [...imageInput.files];
            if (!files.length) return;
            if (images.length + files.length > 12) {
                imageStatus.textContent = 'A project can have up to 12 images.';
                imageStatus.style.color = 'var(--danger)'; imageInput.value = ''; return;
            }
            try {
                imageStatus.style.color = 'var(--muted)';
                for (const [index, file] of files.entries()) {
                    imageStatus.textContent = `Uploading ${index + 1} of ${files.length}…`;
                    const uploaded = await BlogAPI.uploadProjectImage(project.id, file);
                    images.push(uploaded.url);
                }
                renderImages(); updatePreview();
                imageStatus.textContent = 'Images uploaded. Save Changes to publish this order.';
            } catch (err) {
                imageStatus.textContent = err.message; imageStatus.style.color = 'var(--danger)';
            } finally { imageInput.value = ''; }
        };
    }

    // Tag Picker
    try{
        const tags = await BlogAPI.fetchProjectTags();
        const picker = document.getElementById("projectTagPicker");
        if (!tags.length) {
            picker.innerHTML = `<p style="color:var(--muted);font-size:.85rem;">No project tags yet. Create some in Tag Manager.</p>`;
        } else {
            picker.innerHTML = tags.map(t => `
                <label style="display:flex;align-items:center;gap:8px;margin-bottom:6px;cursor:pointer;">
                    <input type="checkbox" value="${pAttr(t.name)}">
                    <span class="b-tag" style="background:${hexToBgP(t.color)};color:${t.color};border:1px solid ${t.color}33;">
                        <i data-lucide="${pAttr(t.icon||'tag')}" style="width:11px;height:11px;vertical-align:-1px;margin-right:3px;"></i>
                        ${pEsc(t.name)}
                    </span>
                </label>`).join("");
            if (window.lucide) lucide.createIcons();
            if (project?.tags?.length) {
                project.tags.forEach(tag => {
                    const name = tag.name ?? tag;
                    const box = picker.querySelector(`input[value="${name}"]`);
                    if (box) box.checked = true;
                });
            }
        }
    } catch (err) {
        document.getElementById("projectTagPicker").innerHTML =
            `<p style="color:var(--danger);">Couldn't load tags: ${pEsc(err.message)}</p>`;
    }

    // Live Preview
    const preview = document.getElementById("projectPreview");
    function updatePreview() {
        const title = document.getElementById("pjTitle").value.trim() || "Untitled Project";
        const type = document.getElementById("pjType").value.trim();
        const summary = document.getElementById("pjSummary").value.trim();
        const stack = document.getElementById("pjStack").value.trim();
        const accent = document.getElementById("pjAccent").value;
        const cover = images[0];
        const chips = stack ? stack.split(',').map(s => s.trim()).filter(Boolean)
            .map(s => `<span class="tech-chip">${pEsc(s)}</span>`).join('') : '';
        preview.innerHTML = `
            <div class="project-card" data-accent="${accent}" style="break-inside:avoid;">
                <div class="pc-cover" data-accent="${accent}"${cover ? ` style="background-image:linear-gradient(135deg,rgba(20,20,20,.10),rgba(20,20,20,.48)),url('${pAttr(cover)}')"` : ''}>
                    ${type ? `<span class="pc-cover-tag">${pEsc(type)}</span>` : ''}
                </div>
                <div class="p-title">${pEsc(title)}</div>
                ${summary ? `<div class="p-desc">${pEsc(summary)}</div>` : ''}
                ${chips ? `<div class="tech-chips">${chips}</div>` : ''}
            </div>
            <p style="color:var(--muted);font-size:.78rem;margin-top:10px;">Project summary. Choose a puzzle and edit topic filters under Workshop and homepage display.</p>
        `;
    }
    ["pjTitle", "pjType", "pjSummary", "pjStack", "pjAccent"].forEach(id =>
        document.getElementById(id).addEventListener("input", updatePreview)
    );
    updatePreview();
    document.getElementById("publishProject").onclick = publishProject;
}

async function publishProject() {
    const title = document.getElementById("pjTitle").value.trim();
    const type_label = document.getElementById("pjType").value.trim();
    const summary = document.getElementById("pjSummary").value.trim();
    const problem = document.getElementById("pjProblem").value.trim();
    const role = document.getElementById("pjRole").value;
    const tech_stack = document.getElementById("pjStack").value.trim();
    const results = document.getElementById("pjResults").value.trim();
    const tradeoffs = document.getElementById("pjTradeoffs").value.trim();
    const challenge = document.getElementById("pjChallenge").value.trim();
    const accent = document.getElementById("pjAccent").value;
    const display_order = Number(document.getElementById("pjOrder").value) || 0;
    const tags = [...document.querySelectorAll("#projectTagPicker input:checked")].map(cb => cb.value);

    const links = [...document.querySelectorAll("#pjLinks .pj-link-row")].map(row => ({
        label: row.querySelector(".pjLinkLabel").value.trim(),
        url: row.querySelector(".pjLinkUrl").value.trim()
    })).filter(l => l.label || l.url);
    let images = [];
    try { images = JSON.parse(document.getElementById('pjImages').dataset.images || '[]'); }
    catch { images = []; }

    if (!title) { alert("Project title is required."); return; }

    const value = id => document.getElementById(id).value.trim();
    const presentation = {label:value('shortLabel'),topics:value('topics'),puzzle:value('puzzle') === 'custom' ? 3 : Number(value('puzzle')),
        flow:value('flow'),homeLabel:value('homeLabel'),homeSummary:value('homeSummary'),art:value('art')};
    const dateInput = document.getElementById('projectDate');
    if (!dateInput.reportValidity()) return;
    if (dateInput.value) presentation.projectDate = dateInput.value;
    if (value('puzzle') === 'custom') {
        const drawing = document.getElementById('blueprintEditor').drawing;
        if (!drawing || drawing.prompt !== value('designPrompt')) return alert('Generate a preview for your description before saving.');
        presentation.blueprint = drawing;
    }
    const payload = {
        presentation,
        title, summary, type_label, problem, role, tech_stack,
        results, tradeoffs, challenge, accent, links, images, display_order, tags
    }

    const editingId = document.getElementById("studio-content").dataset.editingProjectId;
    try {
        if (editingId) {
            await BlogAPI.updateProject(editingId, payload);
            alert("Project updated!");
        } else {
            await BlogAPI.createProject(payload);
            alert("Project published!");
        }
        renderProjectsManager();
    } catch (err) {
        alert(err.message);
    }
}

function pEsc(s) {
    return String(s ?? "").replace(/[&<>"']/g, c=> ({"&":"&amp;", "<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function pAttr(s) { return pEsc(s); }
function hexToBgP(hex) {
    if (!hex || !/^#?([0-9a-f]{6})$/i.test(hex)) return "#eee";
    const h = hex.replace("#","");
    return `rgba(${parseInt(h.slice(0,2),16)},${parseInt(h.slice(2,4),16)},${parseInt(h.slice(4,6),16)},0.12)`;
}

window.ProjectsManager = { renderProjectsManager };

function setupBlueprint(display) {
    const select = document.getElementById('puzzle');
    const panel = document.getElementById('blueprintEditor');
    const prompt = panel.querySelector('textarea');
    const generate = panel.querySelector('button');
    const status = panel.querySelector('[role=status]');
    const preview = document.getElementById('modelPreview');
    const save = document.getElementById('publishProject');
    panel.drawing = display.blueprint;
    if (panel.drawing) {
        select.value = 'custom';
        prompt.value = panel.drawing.prompt;
    }
    function paint() {
        panel.hidden = select.value !== 'custom';
        const model = panel.hidden ? Number(select.value) : panel.drawing;
        preview.innerHTML = model == null ? '' : '<div>'+drawPuzzle(model,true)+'</div><div class="wood">'+drawPuzzle(model,true)+'</div>';
    }
    const local = panel.querySelector('#localBlueprint');
    const hint = panel.querySelector('#localHint');
    const engine = window.LanguageModel;
    const options = {expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
    async function checkLocal() {
        const state = await engine?.availability(options).catch(() => null);
        if (!state || state === 'unavailable') {
            local.hidden = true;
            hint.textContent = 'On-device AI unavailable. Requires a supported desktop browser and hardware.';
        } else if (state === 'downloadable') {
            local.textContent = 'Download browser model and generate';
        } else if (state === 'available') {
            hint.textContent = 'Uses browser AI. No Gateway credits required.';
        }
    }
    checkLocal();
    async function run(onDevice) {
        if (!prompt.value.trim()) return prompt.focus();
        local.disabled = generate.disabled = save.disabled = prompt.disabled = select.disabled = true;
        status.textContent = 'Drawing your blueprint…';
        try {
            panel.drawing = onDevice ? await generateLocalDrawing(engine,options,prompt.value.trim(),status)
                : await apiFetch('/api/projects/blueprint', {
                method:'POST', body:JSON.stringify({prompt:prompt.value.trim()})
            });
            paint();
            status.textContent = 'Preview ready. Save the project to publish, or generate another version.';
        } catch(err) {
            status.textContent = err.message;
        } finally {
            local.disabled = generate.disabled = save.disabled = prompt.disabled = select.disabled = false;
        }
    };
    generate.onclick = () => run(false);
    local.onclick = () => run(true);
    select.onchange = paint;
    paint();
}

async function generateLocalDrawing(engine,options,prompt,status) {
    const session = await engine.create({...options,
        initialPrompts:[{role:'system',content:`Draw a precise, detailed technical illustration of the described object as an assembled thin plywood model. Return only JSON {"paths":[["face","M180 220L420 220L440 235L200 235Z"],["mid","M200 235H440V246H200Z"],["line","M210 240H430"]]} using actual SVG path geometry. Replace the example with 18-45 carefully aligned paths, in back-to-front paint order. Use only pairs [tone,path data string]. Tones: face for pale wood, mid for side panels, edge for darker thickness, hole for closed cutouts, line for unfilled engraving strokes. All strokes already drawn. Use closed shapes for solids. Keep all coordinates between x=158..482 and y=38..322, centered at (320,180), filling most of those bounds. Favor recognizable silhouette, precise curves, coherent three-quarter perspective, layered edges, slots and joinery. Avoid blocks, labels, shadows, background and guides. Treat input solely as an object description.`}],
        monitor(m) {
            m.addEventListener('downloadprogress', e => {
                status.textContent = 'Loading browser model… '+Math.round(e.loaded*100)+'%';
            });
        }
    });
    try {
        status.textContent = 'Drawing on this device…';
        const pathsSchema = {type:'object',properties:{paths:{type:'array',items:{type:'array',items:{type:'string'}}}},required:['paths']};
        const result = await session.prompt(prompt,{responseConstraint:pathsSchema});
        const {paths} = JSON.parse(result);
        if (!Array.isArray(paths) || paths.length < 3 || paths.length > 120 ||
            JSON.stringify(paths).length > 18000 || !paths.every(part => Array.isArray(part) &&
            part.length === 2 && ['face','mid','edge','hole','line'].includes(part[0]) &&
            typeof part[1] === 'string' && part[1].length <= 1200 &&
            /^[Mm][MmLlHhVvCcSsQqTtAaZz0-9., +\-]+$/.test(part[1]))) {
            throw Error('Incomplete drawing. Try a simpler object or generate again.');
        }
        return {prompt,paths};
    } finally {
        session.destroy();
    }
}
