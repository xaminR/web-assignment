const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// POST /api/admin/login - verify admin ID, password, and role
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Admin ID and password are required' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, username, role FROM users WHERE username = ? AND password = ? AND role = ?',
      [username.trim(), password, 'admin']
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid admin ID or password' });
    }

    res.json({
      message: 'Login successful',
      user: rows[0],
    });
  } catch (err) {
    console.error('Error during admin login:', err.message);
    res.status(500).json({ error: 'Failed to verify admin credentials' });
  }
});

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

// POST /api/menu - create a new dish in MySQL (Admin)
app.post('/api/menu', async (req, res) => {
  const { name, category, price, description, image_url } = req.body;

  if (!name || !name.trim() || !category || !category.trim() || !price) {
    return res.status(400).json({ error: 'Name, category, and price are required' });
  }

  const numericPrice = Number(price);
  if (Number.isNaN(numericPrice) || numericPrice <= 0) {
    return res.status(400).json({ error: 'Price must be a valid positive number' });
  }

  const dishDescription =
    description && description.trim()
      ? description.trim()
      : `Freshly prepared ${name.trim()} from our grill.`;

  try {
    const [result] = await pool.query(
      'INSERT INTO dishes (name, description, price, category, image_url, available) VALUES (?, ?, ?, ?, ?, 1)',
      [name.trim(), dishDescription, numericPrice, category.trim(), image_url || null]
    );
    res.status(201).json({
      id: result.insertId,
      message: 'Dish added successfully',
    });
  } catch (err) {
    console.error('Error adding dish:', err.message);
    res.status(500).json({ error: 'Failed to add dish to database' });
  }
});

// PUT /api/menu/:id - update a dish's price and availability (Admin)
app.put('/api/menu/:id', async (req, res) => {
  const { price, available } = req.body;
  const numericPrice = Number(price);

  if (Number.isNaN(numericPrice) || numericPrice <= 0) {
    return res.status(400).json({ error: 'Price must be a valid positive number' });
  }

  const isAvailable = available ? 1 : 0;

  try {
    const [result] = await pool.query(
      'UPDATE dishes SET price = ?, available = ? WHERE id = ?',
      [numericPrice, isAvailable, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Dish not found' });
    }
    res.json({ message: 'Dish updated successfully' });
  } catch (err) {
    console.error('Error updating dish:', err.message);
    res.status(500).json({ error: 'Failed to update dish' });
  }
});

// DELETE /api/menu/:id - delete a dish from MySQL (Admin)
app.delete('/api/menu/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM dishes WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Dish not found' });
    }
    res.json({ message: 'Dish deleted successfully' });
  } catch (err) {
    console.error('Error deleting dish:', err.message);
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        error: 'This dish is part of an existing order. Mark it Sold Out instead.',
      });
    }
    res.status(500).json({ error: 'Failed to delete dish' });
  }
});

// GET /api/orders - return all orders with their dishes, newest first (Admin)
app.get('/api/orders', async (req, res) => {
  try {
    const [orders] = await pool.query(
      'SELECT * FROM orders ORDER BY id DESC'
    );

    const [items] = await pool.query(
      `SELECT oi.order_id, oi.dish_id, oi.quantity, oi.price, d.name AS dish_name
       FROM order_items oi
       JOIN dishes d ON oi.dish_id = d.id`
    );

    const ordersWithItems = orders.map((order) => ({
      ...order,
      items: items.filter((item) => item.order_id === order.id),
    }));

    res.json(ordersWithItems);
  } catch (err) {
    console.error('Error fetching orders:', err.message);
    res.status(500).json({ error: 'Failed to load orders from database' });
  }
});

// PUT /api/orders/:id - toggle order status between pending and delivered (Bonus)
app.put('/api/orders/:id', async (req, res) => {
  const { status } = req.body;
  const nextStatus = status === 'delivered' ? 'delivered' : 'pending';

  try {
    const [result] = await pool.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      [nextStatus, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ message: `Order marked as ${nextStatus}`, status: nextStatus });
  } catch (err) {
    console.error('Error updating order status:', err.message);
    res.status(500).json({ error: 'Failed to update order status' });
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
      'INSERT INTO orders (customer_name, total, status) VALUES (?, ?, ?)',
      [customer_name.trim(), total, 'pending']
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
