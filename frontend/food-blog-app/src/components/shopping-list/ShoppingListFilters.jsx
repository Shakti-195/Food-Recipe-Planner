
const FILTERS = [
    { label: "All Items", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Purchased", value: "purchased" }
];

const ShoppingListFilters = ({
    activeFilter = "all",
    onFilterChange,
    counts = {}
}) => {
    return (
        <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter shopping items"
        >
            {FILTERS.map((filter) => {
                const isActive = activeFilter === filter.value;

                return (
                    <button
                        key={filter.value}
                        type="button"
                        onClick={() => onFilterChange?.(filter.value)}
                        aria-pressed={isActive}
                        className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                            isActive
                                ? "border-emerald-500 bg-emerald-500 text-white shadow-sm"
                                : "border-gray-200 bg-white text-gray-600 hover:border-emerald-300 hover:bg-emerald-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                        }`}
                    >
                        <span>{filter.label}</span>

                        <span
                            className={`rounded-full px-2 py-0.5 text-xs ${
                                isActive
                                    ? "bg-white/20 text-white"
                                    : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                            }`}
                        >
                            {counts[filter.value] ?? 0}
                        </span>
                    </button>
                );
            })}
        </div>
    );
};

export default ShoppingListFilters;
