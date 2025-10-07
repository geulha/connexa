PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT,
  email TEXT UNIQUE,
  senha TEXT,
  pergunta_seg TEXT,
  resposta_seg TEXT,
  curso TEXT,
  periodo TEXT
);

CREATE TABLE IF NOT EXISTS study_groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  subject TEXT,
  goal TEXT,
  meeting_type TEXT,
  tags TEXT,
  created_at DATETIME,
  popularity INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS group_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id INTEGER,
  user_id INTEGER,
  FOREIGN KEY(group_id) REFERENCES study_groups(id),
  FOREIGN KEY(user_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id INTEGER,
  title TEXT,
  date DATE,
  time TIME,
  location TEXT,
  created_by INTEGER,
  created_at DATETIME
);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  type TEXT,
  message TEXT,
  read INTEGER DEFAULT 0,
  created_at DATETIME
);
