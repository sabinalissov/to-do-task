require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const express = require('express');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const path = require('path');
const pool = require('../db');
const authRoutes = require('./routes/auth');

const app = express();
const port = 3000;

pool
  .query('SELECT NOW()')
  .then((res) => {
    console.log('Connected to Postgres! Server time:', res.rows[0].now);
  })
  .catch((err) => {
    console.error('Database connection error:', err.message);
  });

function parseId(param) {
  if (!/^\d+$/.test(param)) return null;
  return parseInt(param, 10);
}
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}
app.use(express.json());
app.use(
  session({
    store: new pgSession({
      pool: pool,
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 24 * 60 * 60 * 1000, 
    },
  })
);
app.use('/api/auth', authRoutes);
app.use('/api/todos', requireAuth);
app.use(express.static(path.join(__dirname, '../public')));
app.get('/api/todos', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM todos WHERE user_id = $1 ORDER BY id ASC ' ,
      [req.session.userId]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    next(err);
  }
});

app.post('/api/todos', async (req, res, next) => {
  const { text } = req.body;
  if (!text || typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({ error: 'Text is required' });
  }

  try {
    const result = await pool.query('INSERT INTO todos (text,user_id) VALUES ($1,$2) RETURNING *', 
      [text.trim(),req.session.userId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

app.patch('/api/todos/:id', async (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Invalid todo ID' });
  }

  const { text, done } = req.body;
  let cleanText = null;
  let cleanDone = null;

  if (text !== undefined) {
    if (typeof text !== 'string' || text.trim() === '') {
      return res.status(400).json({ error: 'Text cannot be empty' });
    }
    cleanText = text.trim();
  }

  if (done !== undefined) {
    if (typeof done !== 'boolean') {
      return res.status(400).json({ error: 'Done must be a boolean' });
    }
    cleanDone = done;
  }

  try {
    const result = await pool.query(
      `UPDATE todos
       SET text = COALESCE($1, text),
           done = COALESCE($2, done)
       WHERE id = $3 AND user_id=$4
       RETURNING *`,
      [cleanText, cleanDone, id,req.session.userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    res.status(200).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/todos/:id', async (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Invalid todo ID' });
  }

  try {
    const result = await pool.query('DELETE FROM todos WHERE id = $1 AND user_id=$2 RETURNING *', 
      [id, req.session.userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
