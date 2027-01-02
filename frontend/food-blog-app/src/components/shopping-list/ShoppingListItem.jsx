
const ShoppingListItem = ({
    item,
    onToggle,
    onEdit,
    onDelete,
    disabled = false
}) => {
    const isPurchased = item.isChecked;

    return (
        <div
            className={`flex flex-col gap-3 rounded-xl border p-4 transition sm:flex-row sm:items-center sm:justify-between ${
                isPurchased
                    ? "border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50"
                    : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
            }`}
        >
            {/* Item details */}
            <div className="flex min-w-0 items-center gap-3">

                {/* Purchased checkbox */}
                <input
                    type="checkbox"
                    checked={isPurchased}
                    onChange={() => onToggle?.(item._id)}
                    disabled={disabled}
                    aria-label={`Mark ${item.name} as ${
                        isPurchased ? "pending" : "purchased"
                    }`}
                    className="h-5 w-5 shrink-0 cursor-pointer accent-emerald-500 disabled:cursor-not-allowed"
                />

                {/* Grocery name and details */}
                <div className="min-w-0 flex-1">

                    <h3
                        className={`break-words text-sm font-semibold ${
                            isPurchased
                                ? "text-gray-400 line-through dark:text-gray-500"
                                : "text-gray-800 dark:text-white"
                        }`}
                    >
                        {item.name}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-2">

                        {item.quantity && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                {item.quantity}
                            </span>
                        )}

                        <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                            {item.category}
                        </span>

                    </div>

                    {item.sourceRecipeId && (
                        <p className="mt-1 text-xs text-gray-400">
                            From: {item.sourceRecipeId.title || "Recipe"}
                        </p>
                    )}

                </div>
            </div>

            {/* Status and actions */}
            <div className="flex items-center justify-between gap-3 sm:justify-end">

                <span
                    className={`text-xs font-medium ${
                        isPurchased
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-amber-600 dark:text-amber-400"
                    }`}
                >
                    {isPurchased ? "Purchased" : "Pending"}
                </span>

                <div className="flex items-center gap-2">

                    <button
                        type="button"
                        onClick={() => onEdit?.(item)}
                        disabled={disabled}
                        aria-label={`Edit ${item.name}`}
                        className="rounded-lg px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-blue-950"
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={() => onDelete?.(item._id)}
                        disabled={disabled}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-lg px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-950"
                    >
                        Delete
                    </button>

                </div>
            </div>

        </div>
    );
};

export default ShoppingListItem;
