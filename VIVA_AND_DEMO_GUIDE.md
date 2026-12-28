# Demo Checklist & Viva Answers — SmashCraft (Assignment 1)

---

## Part 1: How the Demo Will Be Checked (4 Steps)

### 1. `localhost:4000/api/menu` and `localhost:4000/api/menu/99`
- **What happens:**
  - Opening `http://localhost:4000/api/menu` in the browser hits `GET /api/menu` in `server/server.js`, which runs `SELECT * FROM dishes ORDER BY id ASC` and returns all dishes from MySQL as raw JSON.
  - Opening `http://localhost:4000/api/menu/99` hits `GET /api/menu/:id` (`SELECT * FROM dishes WHERE id = ?`). Since ID `99` does not exist, Express returns HTTP `404` with `{"error":"Dish not found"}`.

### 2. Adding a New Dish Directly in MySQL & Refreshing
- **What happens:**
  - Example SQL the instructor can run in MySQL:
    ```sql
    USE foodhub;
    INSERT INTO dishes (name, description, price, category, available)
    VALUES ('Fiery Naga Zinger', 'Extra spicy chicken zinger with garlic sauce.', 790, 'Zinger Burgers', 1);
    ```
  - Refreshing `http://localhost:5173` causes `App.jsx` (`useEffect` -> `fetchMenu()`) to fetch `/api/menu` again. The new card appears immediately without changing any code, and `MenuCard.jsx` shows a clean category fallback if `image_url` is `NULL`.

### 3. Adding 3 Dishes, Removing 1, Placing Order & Checking MySQL
- **What happens:**
  - Clicking **Add to Order** on 3 cards updates `cartItems` in `CartContext.jsx`, updates the `Navbar` badge to `3`, and calculates the `Rs.` total with `cartItems.reduce(...)`.
  - Clicking **Remove** on 1 item in `OrderPanel.jsx` updates the badge to `2` and recalculates the total.
  - Entering a customer name and clicking **Place Order** sends `POST http://localhost:4000/api/orders`, clears the cart, and shows `Order #N placed!`.
  - To show the saved order in MySQL:
    ```sql
    USE foodhub;
    SELECT * FROM orders;
    SELECT * FROM order_items;
    ```

### 4. Stopping the Express Server & Refreshing
- **What happens:**
  - When `server/server.js` is stopped and the browser is refreshed, `fetch('http://localhost:4000/api/menu')` in `App.jsx` throws a network error, which is caught in `try/catch` and sets the `error` state.
  - `MenuList.jsx` renders a friendly **Unable to Load Menu** error box with a **Retry Connection** button — no crash and no blank page.

---

## Part 2: Viva Pool Questions & Answers

### Q1. Why does the cart live in Context while the menu lives in MySQL? What dies on refresh, what survives a restart?
- **Answer:**
  - The **menu** is shared, permanent store data that must be the same for every user and editable in one place, so it lives in **MySQL** (`dishes` table).
  - The **cart** (`cartItems` in `CartContext.jsx`) is temporary, per-user session state while the customer is still choosing items before checkout, so it lives in **React Context** in browser memory.
  - **What dies on refresh:** The React Context cart (`cartItems`) and any unsaved form input reset to empty when the page refreshes or the tab closes.
  - **What survives a restart:** All `dishes`, placed `orders`, and `order_items` stored in **MySQL** survive browser refreshes, Express restarts, and computer restarts.

---

### Q2. Trace one Place Order click from the button to the "Order #N placed!" message — name every station on the way (React → Express → MySQL → back).
- **Answer:**
  1. **React (`OrderPanel.jsx`):** User clicks **Place Order**. `handlePlaceOrder` validates the customer name and cart items, then sends an HTTP `POST` request to `http://localhost:4000/api/orders` with JSON `{ customer_name, items, total }`.
  2. **Express (`server/server.js`):** The `app.post('/api/orders', ...)` route receives the request, validates `customer_name` and `items`, and gets a connection from the `mysql2` pool (`server/db.js`).
  3. **MySQL (`foodhub` database):** Express starts a transaction, runs `INSERT INTO orders (customer_name, total) VALUES (?, ?)` to create the order row, gets the generated `insertId`, and runs `INSERT INTO order_items (order_id, dish_id, quantity, price) VALUES (?, ?, ?, ?)` for each item, then commits.
  4. **Back to Express → React:** Express sends HTTP `201` JSON `{ orderId, message: "Order #N placed!" }`. `OrderPanel.jsx` receives the response, calls `clearCart()` to empty the Context cart, clears the name input, and displays `"Order #N placed!"`.

---

### Q3. Where does the "Order #N" number come from — who generates it: React, Express, or MySQL?
- **Answer:**
  - **MySQL** generates it.
  - In `database/schema.sql`, the `orders.id` column is defined as `INT AUTO_INCREMENT PRIMARY KEY`. When Express inserts a new row into `orders`, MySQL automatically assigns the next sequential ID and returns it to Express as `orderResult.insertId`. Express sends that `orderId` back to React to display `Order #N placed!`.

---

### Q4. Why must React never talk to MySQL directly — why does every request pass through Express?
- **Answer:**
  1. **Security (Credentials):** React runs in the user's browser, where all code is public. Putting MySQL host, username, and password in React would expose the database to anyone inspecting the browser. Express keeps credentials hidden in `server/.env`.
  2. **Validation & Access Control:** A user in the browser can modify frontend JavaScript, but Express validates incoming data (`customer_name`, `items`), runs safe parameterized SQL (`?` placeholders) to prevent SQL injection, and controls exactly which queries are allowed.
  3. **Protocol & Architecture:** Browsers speak HTTP/JSON, not MySQL's binary TCP protocol. Express acts as the API bridge between HTTP requests from React and SQL queries to MySQL.
