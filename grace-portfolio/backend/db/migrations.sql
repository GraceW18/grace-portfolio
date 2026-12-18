-- Empty portfolio schema. Seed data is separate from live transfers.
-- Blog posts
CREATE TABLE IF NOT EXISTS posts (
  id         SERIAL PRIMARY KEY,
  title      TEXT    NOT NULL,
  date       TEXT    NOT NULL,          -- display date, e.g. "Jul 2026"
  tag        TEXT    NOT NULL,          -- ai | policy | research | hardware
  excerpt    TEXT    DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Library reviews
CREATE TABLE IF NOT EXISTS reviews (
  id         SERIAL PRIMARY KEY,
  title      TEXT    NOT NULL,
  author     TEXT    DEFAULT '',
  type       TEXT    NOT NULL,          -- book | paper | article
  accent     TEXT    DEFAULT 'indigo',  -- indigo | teal | amber
  genre      TEXT    DEFAULT '',        -- comma-separated
  rating     TEXT    DEFAULT '',        -- e.g. ★★★★★
  status     TEXT    DEFAULT '',        -- e.g. Essential / Rereading
  review     TEXT    DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects (Masonry Flat layout)
CREATE TABLE IF NOT EXISTS projects (
  id        SERIAL PRIMARY KEY,
  title     TEXT    NOT NULL,
  summary   TEXT    DEFAULT '',         -- one-sentence goal
  problem   TEXT    DEFAULT '',
  role      TEXT    DEFAULT '',
  tech_stack TEXT   DEFAULT '',
  results   TEXT    DEFAULT '',
  tradeoffs TEXT    DEFAULT '',
  challenge TEXT    DEFAULT '',
  type_label TEXT   DEFAULT '',
  accent    TEXT    DEFAULT 'indigo',
  links     JSONB   DEFAULT '[]',
  images    JSONB   DEFAULT '[]',       -- ordered project image URLs
  display_order INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Contact form submissions
CREATE TABLE IF NOT EXISTS contact_messages (
  id         SERIAL PRIMARY KEY,
  name       TEXT    NOT NULL,
  email      TEXT    NOT NULL,
  message    TEXT    NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tags
CREATE TABLE IF NOT EXISTS tags (
  id         SERIAL PRIMARY KEY,
  name       TEXT    NOT NULL UNIQUE,
  color      TEXT    DEFAULT '#2563eb',
  icon       TEXT    DEFAULT 'tag',
  scope      TEXT    DEFAULT 'post',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE tags ADD COLUMN IF NOT EXISTS icon  TEXT DEFAULT 'tag';
ALTER TABLE tags ADD COLUMN IF NOT EXISTS scope TEXT DEFAULT 'post';

CREATE TABLE IF NOT EXISTS project_tags (
  project_id  INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  tag_id      INTEGER NOT NULL REFERENCES tags(id)     ON DELETE CASCADE,
  PRIMARY KEY (project_id, tag_id)
);

CREATE TABLE IF NOT EXISTS post_tags (
  post_id    INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  tag_id     INTEGER NOT NULL REFERENCES tags(id)  ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);


ALTER TABLE posts ADD COLUMN IF NOT EXISTS content TEXT DEFAULT '';
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS cover_url TEXT DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]';
CREATE TABLE IF NOT EXISTS about_page (
  id INTEGER PRIMARY KEY DEFAULT 1,
  data JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS review_tags (
  review_id INTEGER NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (review_id, tag_id)
);
CREATE TABLE IF NOT EXISTS project_images (
  path TEXT PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  mime TEXT NOT NULL,
  bytes BYTEA NOT NULL CHECK (octet_length(bytes) BETWEEN 1 AND 4194304)
);
