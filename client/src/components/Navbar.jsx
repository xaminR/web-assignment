import { useContext } from 'react';
import { ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { CartContext } from '../context/CartContext';

export default function Navbar() {
  const { cartItems } = useContext(CartContext);

  return (
    <header className="bg-[#1C1917] text-[#FAF6F0] border-b-4 border-[#C83E2B]">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-[#C83E2B] p-2 rounded-lg text-white">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display text-2xl md:text-3xl font-bold tracking-wide text-[#FAF6F0]">
              SMASH<span className="text-[#E09F3E]">CRAFT</span>
            </span>
            <p className="text-xs uppercase tracking-widest text-[#D6CFC7]">
              Burgers &amp; Sliders
            </p>
          </div>
        </div>

        <a
          href="#order-panel"
          className="flex items-center gap-2 bg-[#292524] border border-[#44403C] px-4 py-2 rounded-lg text-sm font-semibold text-[#FAF6F0] hover:border-[#E09F3E]"
        >
          <ShoppingBag className="w-4 h-4 text-[#E09F3E]" />
          <span>My Order</span>
          <span className="bg-[#C83E2B] text-white text-xs font-bold px-2 py-0.5 rounded-full">
            {cartItems.length}
          </span>
        </a>
      </div>
    </header>
  );
}
