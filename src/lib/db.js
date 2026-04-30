import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '../../data/blog.db');

let _db = null;

function getDb() {
  if (_db) return _db;
  _db = new Database(DB_PATH);
  _db.pragma('journal_mode = WAL');

  // Create posts table if it doesn't exist
  _db.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      content TEXT NOT NULL,
      excerpt TEXT,
      coverImage TEXT DEFAULT 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
      published INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `);

  return _db;
}

function generateId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

function generateSlug(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}

// --- CRUD Operations ---

export function getAllPosts() {
  const db = getDb();
  return db.prepare('SELECT * FROM posts ORDER BY createdAt DESC').all();
}

export function getPublishedPosts() {
  const db = getDb();
  return db.prepare('SELECT * FROM posts WHERE published = 1 ORDER BY createdAt DESC').all();
}

export function getPostById(id) {
  const db = getDb();
  return db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
}

export function getPostBySlug(slug) {
  const db = getDb();
  return db.prepare('SELECT * FROM posts WHERE slug = ? AND published = 1').get(slug);
}

export function createPost(data) {
  const db = getDb();
  const id = generateId();
  const now = new Date().toISOString();
  const slug = data.slug || generateSlug(data.title);

  db.prepare(`
    INSERT INTO posts (id, title, slug, content, excerpt, coverImage, published, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.title,
    slug,
    data.content,
    data.excerpt || '',
    data.coverImage || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
    data.published ? 1 : 0,
    now,
    now
  );

  return getPostById(id);
}

export function updatePost(id, data) {
  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE posts
    SET title = ?, slug = ?, content = ?, excerpt = ?, coverImage = ?, published = ?, updatedAt = ?
    WHERE id = ?
  `).run(
    data.title,
    data.slug,
    data.content,
    data.excerpt || '',
    data.coverImage || '',
    data.published ? 1 : 0,
    now,
    id
  );

  return getPostById(id);
}

export function deletePost(id) {
  const db = getDb();
  const result = db.prepare('DELETE FROM posts WHERE id = ?').run(id);
  return result.changes > 0;
}

export default getDb;
