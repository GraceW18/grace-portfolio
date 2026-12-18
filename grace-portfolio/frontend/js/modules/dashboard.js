function renderDashboardHome() {
    const content = document.getElementById("studio-content");
    const hour = new Date().getHours();
    let greeting = "Good Evening";
    if (hour < 12) {
        greeting = "Good Morning";
    }
    else if (hour < 18) {
        greeting = "Good Afternoon";
    }
    const today = new Date().toLocaleDateString(
        undefined,
        {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        }
    );
    content.innerHTML = `
        <div class="dashboard-header">
            <h1>${greeting}! </h1>
            <p>${today}</p>
        </div>
        <section class="overview-grid">
            <div class="overview-card">
                <h2 id="stat-posts">--</h2>
                <span>Blog Posts</span>
            </div>
            <div class="overview-card">
                <h2 id="stat-books">--</h2>
                <span>Library Entries</span>
            </div>
            <div class="overview-card">
                <h2 id="stat-projects">--</h2>
                <span>Projects</span>
            </div>
            <div class="overview-card">
                <h2 id="stat-tags">--</h2>
                <span>Tags</span>
            </div>
            <div class="overview-card">
                <h2 id="stat-messages">--</h2>
                <span>Messages</span>
            </div>
        </section>
        <section class="quick-actions">
            <h2>Quick Actions</h2>
            <div class="action-grid">
                <button id="newPostBtn">
                    New Blog Post
                </button>
                <button id="newBookBtn">
                    Add Library Entry
                </button>
                <button id="newProjectBtn">
                    Add Project
                </button>
                <button id="editCurrentBtn">
                    Edit Currently
                </button>
                <button id="manageTagsBtn">
                    Manage Tags
                </button>
            </div>
        </section>
        <section class="recent-section">
            <h2>Workshop</h2>
            <ul id="recentActivity">
                <li>Loading featured project…</li>
            </ul>
        </section>
    `;
    document.getElementById('newProjectBtn').onclick = () => renderProjectEditor();
    document.getElementById('newPostBtn').onclick = () => Blog.renderEditor();
    document.getElementById('newBookBtn').onclick = () => renderReviewEditor();
    document.getElementById('editCurrentBtn').onclick = async () => {
        await AboutEditor.renderAboutEditor();
        document.getElementById('section-currently')?.scrollIntoView();
    };
    document.getElementById('manageTagsBtn').onclick = () => TagManager.renderTagManager();
    loadDashboardStats();
}

async function loadDashboardStats() {
    try {
        const posts = await apiFetch("/api/posts");
        const tags = await apiFetch("/api/tags");
        const books = await apiFetch("/api/reviews");
        const projects = await apiFetch("/api/projects");
        if (!document.getElementById('stat-posts')) return;
        const lead = projects.find(p => p.featured) || projects[0];
        document.querySelector('#recentActivity li').textContent = lead ? 'Featured: '+lead.title : 'No projects yet.';
        document.getElementById("stat-posts").textContent =
            posts.length;
        document.getElementById("stat-books").textContent =
            books.length;
        document.getElementById("stat-projects").textContent = projects.length;
        document.getElementById("stat-tags").textContent =
            tags.length;
        const counter = document.getElementById('stat-messages');
        const messages = await apiFetch('/api/contact');
        counter.textContent = messages.length;
    }
    catch (err) {
        console.error(err);
    }
}

window.Dashboard = {
    renderHome: renderDashboardHome,
    loadStats: loadDashboardStats
};