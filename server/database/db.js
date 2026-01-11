import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, 'menu.json');

// Default data structure
const defaultData = {
  categories: [],
  products: [],
  settings: [
    { key: 'restaurant_name', value: 'Gümüş Pastanesi' },
    { key: 'restaurant_description', value: 'Taze ve lezzetli pastalar' },
    { key: 'currency', value: '₺' },
    { key: 'theme_color', value: '#8B7355' }
  ],
  users: []
};

// Initialize database
const adapter = new JSONFile(dbPath);
const db = new Low(adapter, defaultData);

// Load existing data or initialize with defaults
await db.read();

// Ensure default admin exists
const adminExists = db.data.users.find(u => u.username === 'admin');
if (!adminExists) {
  const hash = bcrypt.hashSync('gumus123', 10);
  db.data.users.push({
    id: 1,
    username: 'admin',
    password_hash: hash,
    created_at: new Date().toISOString()
  });
  await db.write();
  console.log('Default admin created: admin / gumus123');
}

// Helper functions
export function getNextId(collection) {
  if (db.data[collection].length === 0) return 1;
  return Math.max(...db.data[collection].map(item => item.id)) + 1;
}

export async function save() {
  await db.write();
}

export default db;
