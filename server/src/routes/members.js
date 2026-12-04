import express from 'express';
import { pool, isPostgresConnected, localStore } from '../db.js';
import { hashPassword, sanitizeMember } from '../utils/auth.js';

const router = express.Router();

// GET all team members (with their active task counts, without password hashes)
router.get('/', async (req, res) => {
  if (isPostgresConnected) {
    try {
      const result = await pool.query(`
        SELECT m.id, m.name, m.email, m.has_account, m.avatar, m.role, m.department, m.last_login, m.created_at,
               COUNT(t.id) as assigned_tasks,
               COUNT(CASE WHEN t.status = 'done' THEN 1 END) as completed_tasks
        FROM members m
        LEFT JOIN tasks t ON m.id = t.assignee_id
        GROUP BY m.id
        ORDER BY m.name ASC
      `);
      return res.json(result.rows.map(sanitizeMember));
    } catch (err) {
      console.error('[PostgreSQL Error]:', err.message);
    }
  }

  const members = localStore.getMembers().map(m => {
    const assigned = localStore.tasks.filter(t => t.assigneeId === m.id);
    return {
      ...sanitizeMember(m),
      assigned_tasks: assigned.length,
      completed_tasks: assigned.filter(t => t.status === 'done').length
    };
  });
  res.json(members);
});

// CREATE new member (with required login account credentials)
router.post('/', async (req, res) => {
  const { name, email, password, role, department, avatar } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Nama, email, dan password akun wajib diisi.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password akun minimal 6 karakter.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const passwordHash = hashPassword(password);

  if (isPostgresConnected) {
    try {
      const existing = await pool.query('SELECT id FROM members WHERE LOWER(email) = $1 LIMIT 1', [normalizedEmail]);
      if (existing.rows.length > 0) {
        return res.status(409).json({ error: 'Email sudah digunakan oleh akun lain.' });
      }
      const id = `mem-${Date.now()}`;
      const avatarUrl = avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
      const result = await pool.query(
        `INSERT INTO members (id, name, email, password_hash, has_account, role, department, avatar)
         VALUES ($1, $2, $3, $4, true, $5, $6, $7)
         RETURNING *`,
        [id, name.trim(), normalizedEmail, passwordHash, role || 'Member', department || 'Engineering', avatarUrl]
      );
      return res.status(201).json(sanitizeMember(result.rows[0]));
    } catch (err) {
      console.error('[PostgreSQL Error]:', err.message);
      return res.status(500).json({ error: 'Gagal menambahkan anggota dan akun.' });
    }
  }

  if (localStore.findMemberByEmail(normalizedEmail)) {
    return res.status(409).json({ error: 'Email sudah digunakan oleh akun lain.' });
  }

  const newMember = localStore.addMember({
    ...req.body,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash
  });
  res.status(201).json(sanitizeMember(newMember));
});

export default router;
