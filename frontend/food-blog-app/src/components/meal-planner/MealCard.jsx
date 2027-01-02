
const MealCard = ({
    meal,
    onEdit,
    onDelete,
    disabled = false
}) => {
    const recipe = meal.recipeId &&
        typeof meal.recipeId === "object"
        ? meal.recipeId
        : null;

    const mealName =
        recipe?.title ||
        meal.customMealName ||
        "Untitled Meal";

    const mealImage = recipe?.coverImage;
    const cookingTime = recipe?.time;

    return (
        <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">

            <div className="flex items-start gap-3">

                {/* Recipe image */}
                {mealImage ? (
                    <img
                        src={mealImage}
                        alt={mealName}
                        className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    />
                ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-2xl dark:bg-orange-950">
                        🍽️
                    </div>
                )}

                {/* Meal details */}
                <div className="min-w-0 flex-1">

                    <h5 className="break-words text-sm font-semibold text-gray-800 dark:text-white">
                        {mealName}
                    </h5>

                    {cookingTime && (
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            🕒 {cookingTime}
                        </p>
                    )}

                    {meal.notes && (
                        <p className="mt-1 break-words text-xs text-gray-500 dark:text-gray-400">
                            {meal.notes}
                        </p>
                    )}

                    {meal.customMealName && (
                        <span className="mt-2 inline-block rounded-full bg-orange-100 px-2 py-1 text-[10px] font-medium text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                            Custom meal
                        </span>
                    )}

                </div>
            </div>

            {/* Actions */}
            <div className="mt-3 flex justify-end gap-2 border-t border-gray-200 pt-2 dark:border-gray-700">

                <button
                    type="button"
                    onClick={onEdit}
                    disabled={disabled}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-blue-950"
                >
                    Edit
                </button>

                <button
                    type="button"
                    onClick={onDelete}
                    disabled={disabled}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-950"
                >
                    Delete
                </button>

            </div>

        </div>
    );
};

export default MealCard;
