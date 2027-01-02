
import MealCard from "./MealCard";

const MealSlot = ({
    date,
    mealType,
    meals = [],
    onAddMeal,
    onEditMeal,
    onDeleteMeal,
    disabled = false
}) => {
    return (
        <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900">

            {/* Meal type heading */}
            <div className="mb-3 flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                    {mealType}
                </h4>

                <span className="text-xs text-gray-400">
                    {meals.length} {meals.length === 1 ? "meal" : "meals"}
                </span>
            </div>

            {/* Planned meals */}
            <div className="space-y-2">

                {meals.length > 0 ? (
                    meals.map((meal) => (
                        <MealCard
                            key={meal._id}
                            meal={meal}
                            onEdit={() => onEditMeal?.(meal)}
                            onDelete={() => onDeleteMeal?.(meal._id)}
                            disabled={disabled}
                        />
                    ))
                ) : (
                    <p className="py-3 text-center text-xs text-gray-400">
                        No meal planned yet
                    </p>
                )}

            </div>

            {/* Add meal button */}
            <button
                type="button"
                onClick={() => onAddMeal?.(date, mealType)}
                disabled={disabled}
                className="mt-3 w-full rounded-lg border border-dashed border-gray-300 px-3 py-2 text-sm font-medium text-gray-500 transition hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-400 dark:hover:border-orange-500 dark:hover:bg-orange-950/30"
            >
                + Add Meal
            </button>

        </div>
    );
};

export default MealSlot;
