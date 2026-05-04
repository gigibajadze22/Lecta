import * as SQLite from 'expo-sqlite';

// ბაზის გახსნა
const database = SQLite.openDatabaseSync('lecta.db');

export const initDatabase = async () => {
  try {
    // 1. იძულებითი წაშლა (მხოლოდ ამჯერად), რომ სვეტების ერორი გასწორდეს
    database.execSync(`DROP TABLE IF EXISTS notes;`);
    database.execSync(`DROP TABLE IF EXISTS folders;`);
    
    // 2. ცხრილების თავიდან შექმნა სწორი სვეტებით (folderId)
    database.execSync(`
      PRAGMA journal_mode = WAL;
      
      CREATE TABLE folders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        server_id TEXT
      );

      CREATE TABLE notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        folderId INTEGER, 
        title TEXT,
        content TEXT,
        server_id TEXT,
        createdAt TEXT,
        FOREIGN KEY (folderId) REFERENCES folders (id)
      );
    `);
    
    console.log("✅ Database structure has been RESET and Initialized");
  } catch (error) {
    console.error("❌ DB Init Error:", error);
  }
};

// --- FOLDERS ---
export const insertFolder = (name, serverId = null) => {
  try {
    return database.runSync('INSERT INTO folders (name, server_id) VALUES (?, ?)', [name, serverId]);
  } catch (error) {
    console.error("❌ Insert Folder Error:", error);
  }
};

export const getFolders = () => {
  try {
    return database.getAllSync('SELECT * FROM folders');
  } catch (error) {
    console.error("❌ Get Folders Error:", error);
    return [];
  }
};

// --- NOTES ---
export const insertNote = (folderId, title, content, serverId = null) => {
  try {
    return database.runSync(
      'INSERT INTO notes (folderId, title, content, server_id, createdAt) VALUES (?, ?, ?, ?, ?)',
      [folderId, title, content, serverId, new Date().toISOString()]
    );
  } catch (error) {
    console.error("❌ Insert Note Error:", error);
    throw error;
  }
};

export const getNotesByFolder = (folderId) => {
  try {
    return database.getAllSync('SELECT * FROM notes WHERE folderId = ?', [folderId]);
  } catch (error) {
    console.error("❌ Get Notes Error:", error);
    return [];
  }
};

export const updateNote = (id, title, content) => {
  try {
    return database.runSync(
      'UPDATE notes SET title = ?, content = ? WHERE id = ?',
      [title, content, id]
    );
  } catch (error) {
    console.error("❌ Update Note Error:", error);
    throw error;
  }
};

export const deleteNote = (id) => {
  try {
    return database.runSync('DELETE FROM notes WHERE id = ?', [id]);
  } catch (error) {
    console.error("❌ Delete Note Error:", error);
    throw error;
  }
};