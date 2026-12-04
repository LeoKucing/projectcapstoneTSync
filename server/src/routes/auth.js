import express from 'express';
import { pool, isPostgresConnected, localStore } from '../db.js';
import { hashPassword, verifyPassword, signToken, verifyToken, sanitizeMember } from '../utils/auth.js';

const router = express.Router();

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

export async function findMemberByIdAny(id) {
  if (!id) return null;
  if (isPostgresConnected) {
    try {
      const result = await pool.query('SELECT * FROM members WHERE id = $1 LIMIT 1', [id]);
      if (result.rows[0]) return result.rows[0];
    } catch (err) {
      console.error('[PostgreSQL Error]:', err.message);
    }
  }
  return localStore.findMemberById(id);
}

export async function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  const payload = verifyToken(token);
  if (!payload || !payload.sub) {
    return res.status(401).json({ error: 'Sesi tidak valid atau telah berakhir. Silakan login kembali.' });
  }
  const member = await findMemberByIdAny(payload.sub);
  if (!member) {
    return res.status(401).json({ error: 'Akun pengguna tidak ditemukan.' });
  }
  req.user = sanitizeMember(member);
  next();
}

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email dan password wajib diisi.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  let member = null;

  if (isPostgresConnected) {
    try {
      const result = await pool.query('SELECT * FROM members WHERE LOWER(email) = $1 LIMIT 1', [normalizedEmail]);
      member = result.rows[0] || null;
    } catch (err) {
      console.error('[PostgreSQL Error]:', err.message);
    }
  } else {
    member = localStore.findMemberByEmail(normalizedEmail);
  }

  if (!member) {
    return res.status(401).json({ error: 'Email atau password salah.' });
  }

  const storedHash = member.password_hash || member.passwordHash;
  if (!storedHash || !verifyPassword(password, storedHash)) {
    return res.status(401).json({ error: 'Email atau password salah.' });
  }

  if (isPostgresConnected) {
    try {
      await pool.query('UPDATE members SET last_login = CURRENT_TIMESTAMP WHERE id = $1', [member.id]);
    } catch (err) {
      console.error('[PostgreSQL Error]:', err.message);
    }
  } else {
    localStore.touchMemberLogin(member.id);
  }

  const safeUser = sanitizeMember(member);
  const token = signToken({ sub: safeUser.id, email: safeUser.email, role: safeUser.role });

  res.json({
    token,
    user: safeUser
  });
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, role, department, avatar } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Nama, email, dan password wajib diisi.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password minimal 6 karakter.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const passwordHash = hashPassword(password);

  if (isPostgresConnected) {
    try {
      const existing = await pool.query('SELECT id FROM members WHERE LOWER(email) = $1 LIMIT 1', [normalizedEmail]);
      if (existing.rows.length > 0) {
        return res.status(409).json({ error: 'Email sudah terdaftar. Silakan login.' });
      }
      const id = `mem-${Date.now()}`;
      const avatarUrl = avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
      const result = await pool.query(
        `INSERT INTO members (id, name, email, password_hash, has_account, avatar, role, department, last_login)
         VALUES ($1, $2, $3, $4, true, $5, $6, $7, CURRENT_TIMESTAMP)
         RETURNING *`,
        [id, name.trim(), normalizedEmail, passwordHash, avatarUrl, role || 'Member', department || 'Engineering']
      );
      const safeUser = sanitizeMember(result.rows[0]);
      const token = signToken({ sub: safeUser.id, email: safeUser.email, role: safeUser.role });
      return res.status(201).json({ token, user: safeUser });
    } catch (err) {
      console.error('[PostgreSQL Error]:', err.message);
      return res.status(500).json({ error: 'Gagal mendaftarkan akun.' });
    }
  }

  if (localStore.findMemberByEmail(normalizedEmail)) {
    return res.status(409).json({ error: 'Email sudah terdaftar. Silakan login.' });
  }

  const created = localStore.addMember({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role,
    department,
    avatar
  });
  localStore.touchMemberLogin(created.id);

  const safeUser = sanitizeMember(created);
  const token = signToken({ sub: safeUser.id, email: safeUser.email, role: safeUser.role });
  res.status(201).json({ token, user: safeUser });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// POST /api/auth/change-password
router.post('/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Password lama dan password baru wajib diisi.' });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ error: 'Password baru minimal 6 karakter.' });
  }

  const member = await findMemberByIdAny(req.user.id);
  const storedHash = member?.password_hash || member?.passwordHash;
  if (!member || !verifyPassword(currentPassword, storedHash)) {
    return res.status(401).json({ error: 'Password saat ini tidak sesuai.' });
  }

  const nextHash = hashPassword(newPassword);
  if (isPostgresConnected) {
    try {
      await pool.query('UPDATE members SET password_hash = $1, has_account = true WHERE id = $2', [nextHash, member.id]);
    } catch (err) {
      console.error('[PostgreSQL Error]:', err.message);
      return res.status(500).json({ error: 'Gagal memperbarui password.' });
    }
  } else {
    localStore.updateMemberPassword(member.id, nextHash);
  }

  res.json({ message: 'Password berhasil diperbarui.' });
});

export default router;
