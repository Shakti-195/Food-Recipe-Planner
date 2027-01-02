
import { useEffect, useState } from "react";

const CATEGORIES = [
    "Vegetables",
    "Fruits",
    "Dairy",
    "Grains",
    "Spices",
    "Bakery",
    "Beverages",
    "Other"
];

const ShoppingListForm = ({
    item = null,
    onSubmit,
    onCancel,
    submitting = false
}) => {
    const [name, setName] = useState("");
    const [quantity, setQuantity] = useState("");
    const [category, setCategory] = useState("Other");

    // Initialize form for adding or editing
    useEffect(() => {
        setName(item?.name || "");
        setQuantity(item?.quantity || "");
        setCategory(item?.category || "Other");
    }, [item]);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!name.trim()) return;

        const sourceRecipeId = item?.sourceRecipeId
            ? typeof item.sourceRecipeId === "object"
                ? item.sourceRecipeId._id
                : item.sourceRecipeId
            : null;

        const itemData = {
            name: name.trim(),
            quantity: quantity.trim(),
            category,
            ...(item ? { sourceRecipeId } : {})
        };

        onSubmit(itemData);
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl bg-white p-5 dark:bg-gray-900"
        >
            {/* Form heading */}
            <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {item ? "Edit Grocery Item" : "Add Grocery Item"}
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Keep your shopping list organized.
                </p>
            </div>

            {/* Item name */}
            <div>
                <label
                    htmlFor="shopping-item-name"
                    className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                    Item Name
                </label>

                <input
                    id="shopping-item-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Milk, Paneer, Tomatoes"
                    maxLength={120}
                    required
                    disabled={submitting}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
            </div>

            {/* Quantity */}
            <div>
                <label
                    htmlFor="shopping-item-quantity"
                    className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                    Quantity
                </label>

                <input
                    id="shopping-item-quantity"
                    type="text"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 1 litre, 500 grams, 2 packets"
                    maxLength={50}
                    disabled={submitting}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
            </div>

            {/* Category */}
            <div>
                <label
                    htmlFor="shopping-item-category"
                    className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                    Category
                </label>

                <select
                    id="shopping-item-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    disabled={submitting}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                    {CATEGORIES.map((categoryName) => (
                        <option
                            key={categoryName}
                            value={categoryName}
                        >
                            {categoryName}
                        </option>
                    ))}
                </select>
            </div>

            {/* Form buttons */}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={submitting}
                    className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={submitting || !name.trim()}
                    className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {submitting
                        ? "Saving..."
                        : item
                            ? "Update Item"
                            : "Add Item"
                    }
                </button>

            </div>
        </form>
    );
};

export default ShoppingListForm;
