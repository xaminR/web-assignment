const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// GET /api/menu - return all dishes from MySQL
app.get('/api/menu', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM dishes ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    console.error('Error fetching menu:', err.message);
    res.status(500).json({ error: 'Failed to load menu from database' });
  }
});

// GET /api/menu/:id - return one dish by id, or 404 if not found
app.get('/api/menu/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM dishes WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Dish not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching dish:', err.message);
    res.status(500).json({ error: 'Failed to fetch dish' });
  }
});

// POST /api/orders - save customer order and order items into MySQL
app.post('/api/orders', async (req, res) => {
  const { customer_name, items, total } = req.body;

  if (!customer_name || !customer_name.trim()) {
    return res.status(400).json({ error: 'Customer name is required' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order must include at least one item' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [orderResult] = await connection.query(
      'INSERT INTO orders (customer_name, total) VALUES (?, ?)',
      [customer_name.trim(), total]
    );
    const orderId = orderResult.insertId;

    for (const item of items) {
      await connection.query(
        'INSERT INTO order_items (order_id, dish_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.id, item.quantity || 1, item.price]
      );
    }

    await connection.commit();
    res.status(201).json({
      orderId,
      message: `Order #${orderId} placed!`,
    });
  } catch (err) {
    await connection.rollback();
    console.error('Error placing order:', err.message);
    res.status(500).json({ error: 'Failed to save order to database' });
  } finally {
    connection.release();
  }
});

app.listen(PORT, () => {
  console.log(`SmashCraft server running at http://localhost:${PORT}`);
});
