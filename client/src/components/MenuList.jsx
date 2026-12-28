import { AlertTriangle, RefreshCw } from 'lucide-react';
import MenuCard from './MenuCard';

export default function MenuList({ dishes, loading, error, onRetry }) {
  if (loading) {
    return (
      <div className="bg-white border border-[#E8DFD3] rounded-xl p-10 text-center">
        <div className="w-8 h-8 border-4 border-[#E8DFD3] border-t-[#C83E2B] rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-semibold text-[#57534E]">
          Loading menu from kitchen...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl p-6 text-center">
        <AlertTriangle className="w-8 h-8 text-[#991B1B] mx-auto mb-2" />
        <h3 className="font-display text-xl font-bold text-[#991B1B] mb-1">
          Unable to Load Menu
        </h3>
        <p className="text-sm text-[#7F1D1D] mb-4">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#991B1B] text-white hover:bg-[#7F1D1D] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Connection
        </button>
      </div>
    );
  }

  if (dishes.length === 0) {
    return (
      <div className="bg-white border border-[#E8DFD3] rounded-xl p-8 text-center text-[#57534E]">
        No dishes found in this category.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {dishes.map((dish) => (
        <MenuCard key={dish.id} dish={dish} />
      ))}
    </div>
  );
}
