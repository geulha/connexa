const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./db');
const bcrypt = require('bcrypt');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Helper to run SQL as promise
const run = (sql, params=[]) => new Promise((resolve,reject)=>{
  db.run(sql, params, function(err){ if(err) reject(err); else resolve(this); });
});
const get = (sql, params=[]) => new Promise((resolve,reject)=>{
  db.get(sql, params, (err,row)=> err?reject(err):resolve(row));
});
const all = (sql, params=[]) => new Promise((resolve,reject)=>{
  db.all(sql, params, (err,rows)=> err?reject(err):resolve(rows));
});

// Register
app.post('/api/register', async (req, res) => {
  try {
    const { nome, email, senha, pergunta_seg, resposta_seg, curso = '', periodo = '' } = req.body;
    if(!email || !senha || !nome || !pergunta_seg || !resposta_seg) return res.status(400).json({error:'missing fields'});
    const hash = await bcrypt.hash(senha, 10);
    const respHash = await bcrypt.hash(resposta_seg, 10);
    const info = await run('INSERT INTO usuarios (nome,email,senha,pergunta_seg,resposta_seg,curso,periodo) VALUES (?,?,?,?,?,?,?)', [nome, email, hash, pergunta_seg, respHash, curso, periodo]);
    res.status(201).json({ id: info.lastID || info.lastInsertRowid, nome, email });
  } catch(e) {
    if(e && e.message && e.message.includes('UNIQUE')) return res.status(400).json({error:'email_exists'});
    res.status(500).json({error:e.message});
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if(!email || !password) return res.status(400).json({error:'missing'});
    const user = await get('SELECT id,nome,email,senha,curso,periodo FROM usuarios WHERE email = ?', [email]);
    if(!user) return res.status(401).json({error:'invalid'});
    const match = await bcrypt.compare(password, user.senha);
    if(!match) return res.status(401).json({error:'invalid'});
    delete user.senha;
    res.json({ user });
  } catch(e){ res.status(500).json({error: e.message}); }
});

// Get groups (supports optional ?q= query to search by name or subject)
app.get('/api/groups', async (req, res) => {
  try {
    const q = req.query.q || '';
    let rows;
    if (q) {
      rows = await all(
        'SELECT id, name, subject, meeting_type, created_at FROM study_groups WHERE name LIKE ? OR subject LIKE ? ORDER BY created_at DESC',
        [`%${q}%`, `%${q}%`]
      );
    } else {
      rows = await all(
        'SELECT id, name, subject, meeting_type, created_at FROM study_groups ORDER BY created_at DESC'
      );
    }
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get group by id
app.get('/api/groups/:id', async (req,res)=>{
  try{
    const id = req.params.id;
    const g = await get('SELECT * FROM study_groups WHERE id = ?', [id]);
    if(!g) return res.status(404).json({error:'not_found'});
    res.json(g);
  }catch(e){ res.status(500).json({error:e.message}); }
});

// Search groups
app.get('/api/groups/search', async (req,res)=>{
  try{
    const q = req.query.q || '';
    const rows = await all('SELECT id,name,subject,meeting_type FROM study_groups WHERE name LIKE ? OR subject LIKE ? ORDER BY created_at DESC', ['%'+q+'%','%'+q+'%']);
    res.json(rows);
  }catch(e){ res.status(500).json({error:e.message}); }
});

// Create group
app.post('/api/groups', async (req, res) => {
  try {
    const { name, subject, meeting_type, tags, goal } = req.body;
    if (!name || !subject) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes.' });
    }
    const created_at = new Date().toISOString();
    const popularity = 0;
    const info = await run(
      'INSERT INTO study_groups (name, subject, goal, meeting_type, tags, created_at, popularity) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, subject, goal || '', meeting_type || '', tags || '', created_at, popularity]
    );
    const id = info.lastID || info.lastInsertRowid;
    res.status(201).json({ id, name, subject, meeting_type, tags, created_at });
  } catch (err) {
    console.error('Erro ao criar grupo:', err);
    res.status(500).json({ error: 'Erro interno ao criar grupo' });
  }
});

// Delete user (only user record)
app.delete('/api/users/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const info = await run('DELETE FROM usuarios WHERE id = ?', [id]);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Erro ao excluir usuário:', err);
    res.status(500).json({ error: 'Erro interno ao excluir usuário' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Server listening on', PORT));
