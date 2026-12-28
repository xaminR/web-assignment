export default function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
}) {
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {categories.map((category) => {
        const isActive = selectedCategory === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelectCategory(category)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold border cursor-pointer ${
              isActive
                ? 'bg-[#C83E2B] text-white border-[#C83E2B]'
                : 'bg-white text-[#1C1917] border-[#E8DFD3] hover:border-[#1C1917]'
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
