import { useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, ShoppingBag, Trash2 } from 'lucide-react';
import { CartContext } from '../context/CartContext';

export default function OrderPanel({ apiBaseUrl }) {
  const { cartItems, removeFromCart, clearCart, totalAmount } = useContext(CartContext);
  const [customerName, setCustomerName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderMessage, setOrderMessage] = useState('');
  const [orderError, setOrderError] = useState('');

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setOrderMessage('');
    setOrderError('');

    if (!customerName.trim()) {
      setOrderError('Please enter your name before placing the order.');
      return;
    }

    if (cartItems.length === 0) {
      setOrderError('Your order is empty. Add at least one dish.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiBaseUrl}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          items: cartItems.map((item) => ({
            id: item.id,
            quantity: 1,
            price: item.price,
          })),
          total: totalAmount,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not place order.');
      }

      clearCart();
      setCustomerName('');
      setOrderMessage(data.message || `Order #${data.orderId} placed!`);
    } catch (err) {
      setOrderError(err.message || 'Server error while placing order.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <aside
      id="order-panel"
      className="bg-white border border-[#E8DFD3] rounded-xl p-5 h-fit"
    >
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E8DFD3]">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-[#C83E2B]" />
          <h2 className="font-display text-2xl font-bold text-[#1C1917]">
            My Order
          </h2>
        </div>
        <span className="text-xs font-bold uppercase px-2.5 py-1 rounded bg-[#FAF6F0] text-[#1C1917] border border-[#E8DFD3]">
          {cartItems.length} {cartItems.length === 1 ? 'Item' : 'Items'}
        </span>
      </div>

      {orderMessage && (
        <div className="mb-4 p-3 rounded-lg bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{orderMessage}</span>
        </div>
      )}

      {orderError && (
        <div className="mb-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-sm font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{orderError}</span>
        </div>
      )}

      {cartItems.length === 0 ? (
        <p className="text-sm text-[#57534E] py-6 text-center">
          Your tray is empty. Select burgers or sliders from the menu to start.
        </p>
      ) : (
        <ul className="divide-y divide-[#F2ECE4] mb-4">
          {cartItems.map((item) => (
            <li
              key={item.id}
              className="py-3 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-semibold text-[#1C1917]">
                  {item.name}
                </p>
                <p className="text-xs text-[#57534E]">Rs. {item.price}</p>
              </div>
              <button
                type="button"
                onClick={() => removeFromCart(item.id)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#991B1B] hover:underline cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between py-3 border-t border-b border-[#E8DFD3] mb-4">
        <span className="text-sm font-semibold text-[#57534E]">Total</span>
        <span className="font-display text-2xl font-bold text-[#1C1917]">
          Rs. {totalAmount}
        </span>
      </div>

      <form onSubmit={handlePlaceOrder} className="space-y-3">
        <div>
          <label
            htmlFor="customer-name"
            className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1"
          >
            Customer Name
          </label>
          <input
            id="customer-name"
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Ali Raza"
            className="w-full px-3 py-2 rounded-lg border border-[#D6CFC7] text-sm text-[#1C1917] bg-[#FAF6F0] focus:outline-none focus:border-[#C83E2B]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || cartItems.length === 0}
          className={`w-full py-2.5 rounded-lg text-sm font-bold text-white ${
            submitting || cartItems.length === 0
              ? 'bg-[#D6CFC7] text-[#78716C] cursor-not-allowed'
              : 'bg-[#C83E2B] hover:bg-[#A83222] cursor-pointer'
          }`}
        >
          {submitting ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </aside>
  );
}
