
import { useEffect, useState } from "react";

const MEAL_TYPES = [
    "Breakfast",
    "Lunch",
    "Dinner",
    "Snack"
];

const MealForm = ({
    date,
    mealType,
    meal = null,
    recipes = [],
    onSubmit,
    onCancel,
    submitting = false
}) => {
    const [selectedRecipe, setSelectedRecipe] = useState("");
    const [customMealName, setCustomMealName] = useState("");
    const [selectedDate, setSelectedDate] = useState(date || "");
    const [selectedMealType, setSelectedMealType] = useState(
        mealType || "Breakfast"
    );
    const [notes, setNotes] = useState("");

    // Initialize form when adding or editing a meal
    useEffect(() => {
        const recipeId = meal?.recipeId
            ? typeof meal.recipeId === "object"
                ? meal.recipeId._id
                : meal.recipeId
            : "";

        setSelectedRecipe(recipeId || "");
        setCustomMealName(meal?.customMealName || "");
        setSelectedDate(meal?.date || date || "");
        setSelectedMealType(meal?.mealType || mealType || "Breakfast");
        setNotes(meal?.notes || "");

    }, [meal, date, mealType]);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!selectedDate || !selectedMealType) {
            return;
        }

        if (!selectedRecipe && !customMealName.trim()) {
            return;
        }

        const mealData = {
            date: selectedDate,
            mealType: selectedMealType,
            recipeId: selectedRecipe || null,
            customMealName: selectedRecipe
                ? ""
                : customMealName.trim(),
            notes: notes.trim()
        };

        onSubmit(mealData);
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl bg-white p-5 dark:bg-gray-900"
        >

            {/* Heading */}
            <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {meal ? "Edit Meal" : "Add New Meal"}
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Plan your meals and organize your weekly diet.
                </p>
            </div>

            {/* Meal date */}
            <div>
                <label
                    htmlFor="meal-date"
                    className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                    Meal Date
                </label>

                <input
                    id="meal-date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    required
                    disabled={submitting}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
            </div>

            {/* Meal type */}
            <div>
                <label
                    htmlFor="meal-type"
                    className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                    Meal Type
                </label>

                <select
                    id="meal-type"
                    value={selectedMealType}
                    onChange={(e) => setSelectedMealType(e.target.value)}
                    required
                    disabled={submitting}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-orange-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                    {MEAL_TYPES.map((type) => (
                        <option key={type} value={type}>
                            {type}
                        </option>
                    ))}
                </select>
            </div>

            {/* Recipe selection */}
            <div>
                <label
                    htmlFor="meal-recipe"
                    className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                    Select a Recipe
                </label>

                <select
                    id="meal-recipe"
                    value={selectedRecipe}
                    onChange={(e) => {
                        setSelectedRecipe(e.target.value);
                        setCustomMealName("");
                    }}
                    disabled={submitting}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-orange-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                    <option value="">
                        Custom Meal
                    </option>

                    {recipes.map((recipe) => (
                        <option
                            key={recipe._id}
                            value={recipe._id}
                        >
                            {recipe.title}
                        </option>
                    ))}
                </select>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Choose an existing RecipeVerse recipe or create a custom meal.
                </p>
            </div>

            {/* Custom meal name */}
            {!selectedRecipe && (
                <div>
                    <label
                        htmlFor="custom-meal"
                        className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >
                        Custom Meal Name
                    </label>

                    <input
                        id="custom-meal"
                        type="text"
                        value={customMealName}
                        onChange={(e) => setCustomMealName(e.target.value)}
                        placeholder="e.g. Oats and Banana"
                        required
                        disabled={submitting}
                        maxLength={100}
                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-orange-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                </div>
            )}

            {/* Notes */}
            <div>
                <label
                    htmlFor="meal-notes"
                    className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                    Notes (Optional)
                </label>

                <textarea
                    id="meal-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add cooking instructions or personal notes..."
                    rows={3}
                    maxLength={500}
                    disabled={submitting}
                    className="w-full resize-none rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-orange-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
            </div>

            {/* Form actions */}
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
                    disabled={
                        submitting ||
                        !selectedDate ||
                        (!selectedRecipe && !customMealName.trim())
                    }
                    className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {submitting
                        ? "Saving..."
                        : meal
                            ? "Update Meal"
                            : "Add Meal"
                    }
                </button>

            </div>

        </form>
    );
};

export default MealForm;
