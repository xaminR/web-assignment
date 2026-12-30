import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ClipboardList,
  DollarSign,
  LogOut,
  Pencil,
  PlusCircle,
  RefreshCw,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';

const CATEGORY_OPTIONS = [
  'Zinger Burgers',
  'Beef Smash',
  'Chicken Cheese',
  'Mini Sliders',
  'Sides & Drinks',
];

export default function AdminDashboard({
  apiBaseUrl,
  dishes,
  menuLoading,
  menuError,
  onMenuChange,
  adminUser,
  onLogout,
}) {
  // Orders state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  // Add dish form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editAvailable, setEditAvailable] = useState(1);

  async function fetchOrders() {
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const response = await fetch(`${apiBaseUrl}/api/orders`);
      if (!response.ok) {
        throw new Error('Could not load orders from server.');
      }
      const data = await response.json();
      setOrders(data);
    } catch (err) {
      setOrdersError(
        'Could not load orders. Make sure Express and MySQL are running.'
      );
    } finally {
      setOrdersLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  // Dashboard summary numbers
  const totalDishes = dishes.length;
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.total),
    0
  );

  // CREATE: Add new dish
  async function handleAddDish(e) {
    e.preventDefault();
    setActionMessage('');
    setActionError('');

    if (!name.trim() || !category.trim() || !price) {
      setActionError('Please enter dish name, category, and price.');
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/api/menu`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          category,
          price: Number(price),
          description: description.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to add dish.');
      }

      setName('');
      setPrice('');
      setDescription('');
      setActionMessage(`Added "${name.trim()}" to the menu.`);
      onMenuChange();
    } catch (err) {
      setActionError(err.message || 'Server error while adding dish.');
    }
  }

  // Start editing a row
  function startEdit(dish) {
    setEditingId(dish.id);
    setEditPrice(String(dish.price));
    setEditAvailable(dish.available ? 1 : 0);
    setActionMessage('');
    setActionError('');
  }

  // UPDATE: Save edited price & availability
  async function handleSaveEdit(id) {
    setActionMessage('');
    setActionError('');

    try {
      const response = await fetch(`${apiBaseUrl}/api/menu/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          price: Number(editPrice),
          available: editAvailable === 1,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update dish.');
      }

      setEditingId(null);
      setActionMessage('Dish updated successfully.');
      onMenuChange();
    } catch (err) {
      setActionError(err.message || 'Server error while updating dish.');
    }
  }

  // DELETE: Confirm and delete dish
  async function handleDeleteDish(dish) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${dish.name}"?`
    );
    if (!confirmed) return;

    setActionMessage('');
    setActionError('');

    try {
      const response = await fetch(`${apiBaseUrl}/api/menu/${dish.id}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete dish.');
      }

      setActionMessage(`Deleted "${dish.name}".`);
      onMenuChange();
    } catch (err) {
      setActionError(err.message || 'Server error while deleting dish.');
    }
  }

  // BONUS: Toggle order status between pending and delivered
  async function handleToggleOrderStatus(order) {
    const nextStatus = order.status === 'delivered' ? 'pending' : 'delivered';
    setOrdersError('');

    try {
      const response = await fetch(`${apiBaseUrl}/api/orders/${order.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update order status.');
      }

      fetchOrders();
    } catch (err) {
      setOrdersError(err.message || 'Could not update order status.');
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1C1917]">
            Restaurant Admin Dashboard
          </h1>
          <p className="text-sm text-[#57534E]">
            Signed in as <span className="font-semibold">{adminUser?.username}</span> ({adminUser?.role})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onMenuChange();
              fetchOrders();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-white border border-[#E8DFD3] text-[#1C1917] hover:border-[#1C1917] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Data
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#1C1917] text-[#FAF6F0] hover:bg-[#292524] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* 3 Live Dashboard Numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E8DFD3] rounded-xl p-5 flex items-center gap-4">
          <div className="bg-[#FAF6F0] border border-[#E8DFD3] p-3 rounded-lg text-[#C83E2B]">
            <Utensils className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
              Total Dishes
            </p>
            <p className="font-display text-3xl font-bold text-[#1C1917]">
              {totalDishes}
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E8DFD3] rounded-xl p-5 flex items-center gap-4">
          <div className="bg-[#FAF6F0] border border-[#E8DFD3] p-3 rounded-lg text-[#E09F3E]">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
              Total Orders
            </p>
            <p className="font-display text-3xl font-bold text-[#1C1917]">
              {totalOrders}
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E8DFD3] rounded-xl p-5 flex items-center gap-4">
          <div className="bg-[#FAF6F0] border border-[#E8DFD3] p-3 rounded-lg text-[#15803D]">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
              Total Revenue
            </p>
            <p className="font-display text-3xl font-bold text-[#1C1917]">
              Rs. {totalRevenue}
            </p>
          </div>
        </div>
      </div>

      {/* Feedback Messages */}
      {actionMessage && (
        <div className="p-3 rounded-lg bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-sm font-semibold">
          {actionMessage}
        </div>
      )}
      {actionError && (
        <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-sm font-semibold">
          {actionError}
        </div>
      )}

      {/* CREATE: Add Dish Form */}
      <section className="bg-white border border-[#E8DFD3] rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <PlusCircle className="w-5 h-5 text-[#C83E2B]" />
          <h2 className="font-display text-2xl font-bold text-[#1C1917]">
            Add New Dish
          </h2>
        </div>

        <form
          onSubmit={handleAddDish}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1">
              Dish Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Spicy Zinger Wrap"
              className="w-full px-3 py-2 rounded-lg border border-[#D6CFC7] bg-[#FAF6F0] text-sm text-[#1C1917]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D6CFC7] bg-[#FAF6F0] text-sm text-[#1C1917]"
            >
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1">
              Price (Rs.)
            </label>
            <input
              type="number"
              min="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 690"
              className="w-full px-3 py-2 rounded-lg border border-[#D6CFC7] bg-[#FAF6F0] text-sm text-[#1C1917]"
            />
          </div>

          <div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg text-sm font-bold bg-[#C83E2B] text-white hover:bg-[#A83222] cursor-pointer"
            >
              Add Dish
            </button>
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1">
              Description (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description of the burger or slider"
              className="w-full px-3 py-2 rounded-lg border border-[#D6CFC7] bg-[#FAF6F0] text-sm text-[#1C1917]"
            />
          </div>
        </form>
      </section>

      {/* READ / UPDATE / DELETE: Menu Management Table */}
      <section className="bg-white border border-[#E8DFD3] rounded-xl p-6">
        <h2 className="font-display text-2xl font-bold text-[#1C1917] mb-4">
          Menu Management
        </h2>

        {menuLoading ? (
          <p className="text-sm text-[#57534E] py-4">Loading menu...</p>
        ) : menuError ? (
          <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-lg p-4 text-sm text-[#991B1B] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{menuError}</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E8DFD3] text-xs uppercase text-[#57534E]">
                  <th className="py-3 pr-4">Dish</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Price (Rs.)</th>
                  <th className="py-3 pr-4">Availability</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE4]">
                {dishes.map((dish) => {
                  const isEditing = editingId === dish.id;
                  return (
                    <tr key={dish.id}>
                      <td className="py-3 pr-4 font-semibold text-[#1C1917]">
                        {dish.name}
                      </td>
                      <td className="py-3 pr-4 text-[#57534E]">
                        {dish.category}
                      </td>
                      <td className="py-3 pr-4">
                        {isEditing ? (
                          <input
                            type="number"
                            min="1"
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            className="w-24 px-2 py-1 rounded border border-[#D6CFC7] bg-[#FAF6F0]"
                          />
                        ) : (
                          <span className="font-semibold">Rs. {dish.price}</span>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        {isEditing ? (
                          <select
                            value={editAvailable}
                            onChange={(e) =>
                              setEditAvailable(Number(e.target.value))
                            }
                            className="px-2 py-1 rounded border border-[#D6CFC7] bg-[#FAF6F0]"
                          >
                            <option value={1}>Available</option>
                            <option value={0}>Sold Out</option>
                          </select>
                        ) : dish.available ? (
                          <span className="text-xs font-bold px-2.5 py-1 rounded bg-[#DCFCE7] text-[#15803D]">
                            Available
                          </span>
                        ) : (
                          <span className="text-xs font-bold px-2.5 py-1 rounded bg-[#FEE2E2] text-[#991B1B]">
                            Sold Out
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right space-x-2 whitespace-nowrap">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(dish.id)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#E7E5E4] text-[#1C1917] text-xs font-semibold cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEdit(dish)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#FAF6F0] border border-[#E8DFD3] text-[#1C1917] text-xs font-semibold hover:border-[#1C1917] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDish(dish)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#FEE2E2] text-[#991B1B] text-xs font-semibold hover:bg-[#FECACA] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ORDERS LIST: Customer Orders (Newest First + Status Toggle Bonus) */}
      <section className="bg-white border border-[#E8DFD3] rounded-xl p-6">
        <h2 className="font-display text-2xl font-bold text-[#1C1917] mb-4">
          Customer Orders (Newest First)
        </h2>

        {ordersLoading ? (
          <p className="text-sm text-[#57534E] py-4">Loading orders...</p>
        ) : ordersError ? (
          <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-lg p-4 text-sm text-[#991B1B] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{ordersError}</span>
          </div>
        ) : orders.length === 0 ? (
          <p className="text-sm text-[#57534E] py-4">
            No customer orders placed yet.
          </p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isDelivered = order.status === 'delivered';
              return (
                <div
                  key={order.id}
                  className="border border-[#E8DFD3] rounded-xl p-4 bg-[#FAF6F0]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E8DFD3]">
                    <div>
                      <span className="font-display text-lg font-bold text-[#1C1917]">
                        Order #{order.id} — {order.customer_name}
                      </span>
                      <p className="text-xs text-[#57534E]">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-bold uppercase px-2.5 py-1 rounded ${
                          isDelivered
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : 'bg-[#FEF3C7] text-[#92400E]'
                        }`}
                      >
                        {order.status || 'pending'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleOrderStatus(order)}
                        className="px-3 py-1 rounded-lg text-xs font-semibold bg-white border border-[#D6CFC7] text-[#1C1917] hover:border-[#1C1917] cursor-pointer"
                      >
                        {isDelivered ? 'Mark Pending' : 'Mark Delivered'}
                      </button>
                    </div>
                  </div>

                  <ul className="text-sm text-[#1C1917] space-y-1 mb-3">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between">
                        <span>{item.dish_name}</span>
                        <span className="text-[#57534E]">Rs. {item.price}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex justify-between items-center pt-2 border-t border-[#E8DFD3] font-bold text-[#1C1917]">
                    <span className="text-sm">Total Bill</span>
                    <span className="font-display text-lg">
                      Rs. {order.total}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
