-- Public portfolio content. One foreign key enforces a single featured project.
ALTER TABLE projects ADD COLUMN IF NOT EXISTS presentation JSONB;
CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY CHECK (id=1),
  featured_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  content JSONB NOT NULL
);
INSERT INTO site_settings(id, featured_id, content) VALUES (1, (SELECT id FROM projects WHERE id=14), '{"name": "Grace Wang", "initials": "GW", "discipline": "Computer Science / Georgia Tech", "intro": "I build intelligent systems that close the gap between what technology can do and what it should do.", "badge": "Open", "availability": "to Summer 2027 internships in SWE, AI/ML, or Data", "heroImage": "", "heroAlt": "A paper crane folded from shades of aubergine", "caption": "Fig. 01 / Paper crane", "hobbies": "Origami, Hiking, Reading, AI / ML, Music, Nature, Policy, Research", "selected": [14, 15, 17], "post": "latest", "workTitle": "Selected work", "essayLabel": "From the blog", "workshop": "The Workshop", "aboutTitle": "Who I am.", "education": "2nd year · Georgia Tech · Expected Fall 2028", "blogTitle": "Blog.", "blogIntro": "Notes on software, AI, research, and things I''m thinking about.", "libraryTitle": "What I''m reading.", "libraryIntro": "Books, papers, and articles that stuck with me + my honest takes.", "contactTitle": "Let''s talk.", "contactIntro": "I''m open to internships, research collaborations, and interesting conversations about AI, policy, or anything in between.", "email": "gwang426@gatech.edu", "github": "https://github.com/GraceW18", "linkedin": "https://linkedin.com/in/grace-wang-sy", "footer": "Atlanta, GA · Georgia Institute of Technology", "workButton": "View my work", "writingButton": "Read my writing", "allButton": "All projects ↗", "caseButton": "View case study ↗", "archiveTitle": "All builds", "homeNav": "Home", "aboutNav": "About", "projectsNav": "Projects", "blogNav": "Blog", "libraryNav": "Library", "contactNav": "Contact", "currentlyTitle": "Currently...", "timelineTitle": "Experience", "hobbyTitle": "Outside of code", "languages": "Languages", "frameworks": "Frameworks & Libraries", "tools": "Tools & Platforms", "reading": "Reading", "listening": "Listening to", "watching": "Watching", "working": "Working On", "writingLabel": "Writing", "send": "Send message", "sent": "Message sent — I''ll get back to you soon.", "featureLabel": "Featured build"}'::jsonb)
ON CONFLICT (id) DO NOTHING;
UPDATE projects AS p SET presentation=initial.config FROM (VALUES
  (20, '{"label": "Health tech · Android", "puzzle": 0, "topics": "Apps"}'::jsonb),
  (7, '{"label": "Full-stack · Django", "puzzle": 1, "topics": "Apps"}'::jsonb),
  (14, '{"label": "AI · Google", "puzzle": 2, "topics": "AI", "homeLabel": "Google · AI engineering", "homeSummary": "I shipped three agents for activities, dining and itinerary planning, with memory that keeps travel preferences across sessions.", "art": "0", "flow": "Travel preferences → Activities agent / Dining agent → Itinerary agent"}'::jsonb),
  (15, '{"label": "Research · Georgia Tech", "puzzle": 3, "topics": "Research, Systems", "homeLabel": "Georgia Tech · Research", "homeSummary": "I rewrote CP-ALS to work on nonzero entries. Reconstruction error stayed below 10% in tests on 20 × 20 × 20 rank-3 tensors.", "art": "1"}'::jsonb),
  (16, '{"label": "Systems · Java", "puzzle": 4, "topics": "Systems"}'::jsonb),
  (17, '{"label": "Hardware · MedTech Hack", "puzzle": 5, "topics": "Hardware", "homeLabel": "MedTech Hack · Hardware", "homeSummary": "In 36 hours, I built the Flask backend and live sensor dashboard for a TMJ wearable. Our team placed fifth.", "art": "2"}'::jsonb),
  (18, '{"label": "Web app · AI", "puzzle": 6, "topics": "Apps, AI"}'::jsonb),
  (19, '{"label": "Research · Policy", "puzzle": 7, "topics": "Research"}'::jsonb)
) AS initial(id,config) WHERE p.id=initial.id AND p.presentation IS NULL;
