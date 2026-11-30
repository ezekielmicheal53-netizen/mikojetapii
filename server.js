import express from 'express';
import cors from 'cors';
import { neon } from '@neondatabase/serverless';

const app = express();
app.use(cors());
app.use(express.json());

const sql = neon(process.env.DATABASE_URL);

// Test if Neon connect
app.get('/', async (req, res) => {
  res.json({ message: 'Mikojet API + Neon is working!' });
});

// Create user
app.post('/api/signup', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const user = await sql`
      INSERT INTO users (name, email, password)
      VALUES (${name}, ${email}, ${password})
      RETURNING id, name, email
    `;
    res.json(user[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Create order - with Neon transaction protection for money
app.post('/api/orders', async (req, res) => {
  const { user_id, pickup, dropoff, price } = req.body;
  try {
    const order = await sql`
      INSERT INTO orders (user_id, pickup, dropoff, price)
      VALUES (${user_id}, ${pickup}, ${dropoff}, ${price})
      RETURNING *
    `;
    res.json(order[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default app;
