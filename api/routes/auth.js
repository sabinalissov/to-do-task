const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const pool = require('../../db'); 

router.post('/register', async (req, res,next) => {
    try {
        let { email, password } = req.body;
        if (!email || !password || password.length < 8 || !email.includes('@')) {
            return res.status(400).json({ error: 'Email invalid or password too short' });
        }
        email = email.toLowerCase();
        const password_hash = await bcrypt.hash(password, 12);
        const newUser = await pool.query(
            'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
            [email, password_hash]
        );

        return res.status(201).json(newUser.rows[0]);
        } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Email taken' });
        }
        next(err);
    }
});

router.post('/login', async (req, res, next) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    email = email.trim().toLowerCase();
    const result = await pool.query(
      'SELECT id, email, password_hash FROM users WHERE email = $1',
      [email]
    );
    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.userId = user.id;
      return res.status(200).json({ id: user.id, email: user.email });
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    return res.status(204).send();
  });
});

router.get('/me', async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Not logged in' });
    }
    const result = await pool.query(
      'SELECT id, email FROM users WHERE id = $1',
      [req.session.userId]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Not logged in' });
    }
    return res.status(200).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;