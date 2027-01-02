
import { useState } from "react";

import useShoppingList from "../hooks/useShoppingList";

import ShoppingListForm from "../components/shopping-list/ShoppingListForm";
import ShoppingListItem from "../components/shopping-list/ShoppingListItem";
import ShoppingListFilters from "../components/shopping-list/ShoppingListFilters";

import {
    addDays,
    getWeekStart,
    formatWeekRange
} from "../utils/dateUtils";

const ShoppingList = () => {
    const [weekStart, setWeekStart] = useState(
        () => getWeekStart(new Date())
    );

    const {
    shoppingList,
    items,
    purchasedItems,
    pendingItems,
    loading,
    actionLoading,
    error,
    createList,
    addItem,
    updateItem,
    toggleItem,
    deleteItem,
    clearPurchasedItems,
    generateFromMealPlan
} = useShoppingList(weekStart);

    const [activeFilter, setActiveFilter] = useState("all");
    const [formOpen, setFormOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [notice, setNotice] = useState("");

    // Filter items
    const filteredItems = items.filter((item) => {
        if (activeFilter === "pending") return !item.isChecked;
        if (activeFilter === "purchased") return item.isChecked;
        return true;
    });

    // Filter counts
    const counts = {
        all: items.length,
        pending: pendingItems.length,
        purchased: purchasedItems.length
    };

    // Open add item form
    const handleAddItem = () => {
        setEditingItem(null);
        setFormOpen(true);
        setNotice("");
    };

    // Open edit item form
    const handleEditItem = (item) => {
        setEditingItem(item);
        setFormOpen(true);
        setNotice("");
    };

    // Save new or edited item
    const handleSaveItem = async (itemData) => {
        let result;

        if (editingItem) {
            result = await updateItem(editingItem._id, itemData);
        } else {
            result = await addItem(itemData);
        }

        if (result) {
            setFormOpen(false);
            setEditingItem(null);

            setNotice(
                editingItem
                    ? "Shopping item updated successfully!"
                    : "Shopping item added successfully!"
            );
        }
    };

    // Toggle purchased status
    const handleToggleItem = async (itemId) => {
        setNotice("");

        const result = await toggleItem(itemId);

        if (result) {
            setNotice("Shopping item status updated.");
        }
    };

    // Delete individual item
    const handleDeleteItem = async (itemId) => {
        const confirmed = window.confirm(
            "Are you sure you want to remove this item?"
        );

        if (!confirmed) return;

        setNotice("");

        const result = await deleteItem(itemId);

        if (result) {
            setNotice("Shopping item removed successfully.");
        }
    };

    // Clear all purchased items
    const handleClearPurchased = async () => {
        if (purchasedItems.length === 0) return;

        const confirmed = window.confirm(
            `Remove all ${purchasedItems.length} purchased items?`
        );

        if (!confirmed) return;

        setNotice("");

        const result = await clearPurchasedItems();

        if (result) {
            setActiveFilter("all");
            setNotice("All purchased items cleared successfully.");
        }
    };


const handleGenerateFromMealPlan = async () => {
    setNotice("");

    const result = await generateFromMealPlan();

    if (result) {
        const { addedCount, skippedDuplicates, recipesProcessed } =
            result.summary;

        setNotice(
            `${addedCount} ingredients added from ${recipesProcessed} recipes. ${skippedDuplicates} duplicates skipped.`
        );
    }
};


    // Create shopping list
    const handleCreateList = async () => {
        setNotice("");

        const result = await createList();

        if (result) {
            setNotice("Your shopping list is ready!");
        }
    };

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-5xl space-y-6">

                {/* Page heading */}
                <section>
                    <p className="text-sm font-semibold uppercase tracking-wider text-emerald-500">
                        RecipeVerse
                    </p>

                    <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
                        Smart Shopping List
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 sm:text-base">
                        Organize your groceries and keep track of your purchases.
                    </p>
                </section>

                {/* Week navigation */}
                <section className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                        <h2 className="font-semibold text-gray-900 dark:text-white">
                            Weekly Grocery List
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {formatWeekRange(weekStart)}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">

                        <button
                            type="button"
                            onClick={() => {
                                setWeekStart(addDays(weekStart, -7));
                                setActiveFilter("all");
                                setNotice("");
                            }}
                            aria-label="Previous week"
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                        >
                            ←
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setWeekStart(getWeekStart(new Date()));
                                setActiveFilter("all");
                                setNotice("");
                            }}
                            className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                        >
                            Today
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setWeekStart(addDays(weekStart, 7));
                                setActiveFilter("all");
                                setNotice("");
                            }}
                            aria-label="Next week"
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                        >
                            →
                        </button>

                    </div>
                </section>

                {/* Notifications */}
                {notice && (
                    <div
                        role="status"
                        className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                    >
                        {notice}
                    </div>
                )}

                {error && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                    >
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <div className="flex min-h-[250px] items-center justify-center">
                        <div className="text-center">
                            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-500" />

                            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                                Loading your shopping list...
                            </p>
                        </div>
                    </div>
                ) : shoppingList ? (

                    <section className="space-y-5">

                        {/* Statistics */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

                            <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Total Items
                                </p>

                                <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                                    {items.length}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Pending
                                </p>

                                <p className="mt-2 text-3xl font-bold text-amber-500">
                                    {pendingItems.length}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Purchased
                                </p>

                                <p className="mt-2 text-3xl font-bold text-emerald-500">
                                    {purchasedItems.length}
                                </p>
                            </div>

                        </div>

                        {/* Shopping list actions */}
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                Your Groceries
                            </h2>

                            <div className="flex flex-wrap gap-2">

                                <button
                                    type="button"
                                    onClick={handleClearPurchased}
                                    disabled={
                                        actionLoading ||
                                        purchasedItems.length === 0
                                    }
                                    className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                                >
                                    Clear Purchased
                                </button>


<button
    type="button"
    onClick={handleGenerateFromMealPlan}
    disabled={actionLoading}
    className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900"
>
    {actionLoading
        ? "Generating..."
        : "✨ Generate from Meal Plan"
    }
</button>


                                <button
                                    type="button"
                                    onClick={handleAddItem}
                                    disabled={actionLoading}
                                    className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    + Add Item
                                </button>

                            </div>
                        </div>

                        {/* Filters */}
                        <ShoppingListFilters
                            activeFilter={activeFilter}
                            onFilterChange={setActiveFilter}
                            counts={counts}
                        />

                        {/* Items */}
                        <div className="space-y-3">

                            {filteredItems.length > 0 ? (
                                filteredItems.map((item) => (
                                    <ShoppingListItem
                                        key={item._id}
                                        item={item}
                                        onToggle={handleToggleItem}
                                        onEdit={handleEditItem}
                                        onDelete={handleDeleteItem}
                                        disabled={actionLoading}
                                    />
                                ))
                            ) : (
                                <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-14 text-center dark:border-gray-700 dark:bg-gray-900">

                                    <div className="text-4xl">
                                        {activeFilter === "purchased"
                                            ? "🛒"
                                            : activeFilter === "pending"
                                                ? "✅"
                                                : "🥬"
                                        }
                                    </div>

                                    <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">
                                        {activeFilter === "all"
                                            ? "Your shopping list is empty"
                                            : activeFilter === "pending"
                                                ? "No pending items"
                                                : "No purchased items"
                                        }
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                        {activeFilter === "all"
                                            ? "Add your first grocery item to get started."
                                            : "Try another filter or add more groceries."
                                        }
                                    </p>

                                    {activeFilter === "all" && (
                                        <button
                                            type="button"
                                            onClick={handleAddItem}
                                            disabled={actionLoading}
                                            className="mt-5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-50"
                                        >
                                            Add First Item
                                        </button>
                                    )}

                                </div>
                            )}

                        </div>

                    </section>

                ) : (

                    /* No shopping list */
                    <section className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-900">

                        <div className="text-5xl">
                            🛒
                        </div>

                        <h2 className="mt-5 text-xl font-bold text-gray-900 dark:text-white">
                            No shopping list for this week
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
                            Create your weekly shopping list and start organizing your groceries.
                        </p>

                        <button
                            type="button"
                            onClick={handleCreateList}
                            disabled={actionLoading}
                            className="mt-6 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {actionLoading
                                ? "Creating..."
                                : "Create Shopping List"
                            }
                        </button>

                    </section>
                )}

                {/* Add / Edit item modal */}
                {formOpen && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
                        onMouseDown={(e) => {
                            if (
                                e.target === e.currentTarget &&
                                !actionLoading
                            ) {
                                setFormOpen(false);
                                setEditingItem(null);
                            }
                        }}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-label={
                                editingItem
                                    ? "Edit grocery item"
                                    : "Add grocery item"
                            }
                            className="my-auto w-full max-w-lg rounded-2xl shadow-2xl"
                        >
                            <ShoppingListForm
                                item={editingItem}
                                onSubmit={handleSaveItem}
                                onCancel={() => {
                                    setFormOpen(false);
                                    setEditingItem(null);
                                }}
                                submitting={actionLoading}
                            />
                        </div>
                    </div>
                )}

            </div>

        </main>
    );
};

export default ShoppingList;
