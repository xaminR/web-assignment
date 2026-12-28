import { useContext } from 'react';
import { Ban, Check, Plus } from 'lucide-react';
import { CartContext } from '../context/CartContext';

export default function MenuCard({ dish }) {
  const { addToCart, isInCart } = useContext(CartContext);

  const added = isInCart(dish.id);
  const isSoldOut = !dish.available;

  return (
    <div className="bg-white border border-[#E8DFD3] rounded-xl overflow-hidden flex flex-col justify-between">
      <div>
        {dish.image_url ? (
          <img
            src={dish.image_url}
            alt={dish.name}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="w-full h-44 object-cover bg-[#F2ECE4]"
          />
        ) : (
          <div className="w-full h-44 bg-[#F2ECE4] flex items-center justify-center text-xs font-bold uppercase tracking-wider text-[#78716C]">
            {dish.category}
          </div>
        )}

        <div className="p-5 pb-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#FAF6F0] text-[#78350F] border border-[#E8DFD3]">
              {dish.category}
            </span>
            {isSoldOut && (
              <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-[#FEE2E2] text-[#991B1B]">
                Sold Out
              </span>
            )}
          </div>

          <h3 className="font-display text-xl font-bold text-[#1C1917] mb-1.5">
            {dish.name}
          </h3>
          <p className="text-sm text-[#57534E] leading-relaxed mb-4">
            {dish.description}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 flex items-center justify-between border-t border-[#F2ECE4]">
        <span className="font-display text-xl font-bold text-[#1C1917]">
          Rs. {dish.price}
        </span>

        {isSoldOut ? (
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#E7E5E4] text-[#78716C] cursor-not-allowed"
          >
            <Ban className="w-4 h-4" />
            Sold Out
          </button>
        ) : added ? (
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC] cursor-not-allowed"
          >
            <Check className="w-4 h-4" />
            Added
          </button>
        ) : (
          <button
            type="button"
            onClick={() => addToCart(dish)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#C83E2B] text-white hover:bg-[#A83222] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add to Order
          </button>
        )}
      </div>
    </div>
  );
}
