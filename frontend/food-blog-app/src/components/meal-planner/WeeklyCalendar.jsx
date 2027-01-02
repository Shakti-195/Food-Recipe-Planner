
import MealSlot from "./MealSlot";

import {
    getWeekDates,
    formatDateLabel,
    getTodayDate
} from "../../utils/dateUtils";

const MEAL_TYPES = [
    "Breakfast",
    "Lunch",
    "Dinner",
    "Snack"
];

const WeeklyCalendar = ({
    weekStart,
    meals = [],
    onAddMeal,
    onEditMeal,
    onDeleteMeal,
    disabled = false
}) => {
    const weekDates = getWeekDates(weekStart);
    const today = getTodayDate();

    return (
        <div className="w-full overflow-x-auto pb-4">

            <div className="grid min-w-[1750px] grid-cols-7 gap-4">

                {weekDates.map((date) => {
                    const isToday = date === today;

                    return (
                        <div
                            key={date}
                            className="flex flex-col gap-3"
                        >

                            {/* Day heading */}
                            <div
                                className={`rounded-xl border p-3 text-center ${
                                    isToday
                                        ? "border-orange-400 bg-orange-50 dark:border-orange-500 dark:bg-orange-950/30"
                                        : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
                                }`}
                            >
                                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    {formatDateLabel(date, {
                                        weekday: "long"
                                    })}
                                </p>

                                <h3 className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                                    {formatDateLabel(date, {
                                        day: "numeric",
                                        month: "short"
                                    })}
                                </h3>

                                {isToday && (
                                    <span className="mt-1 inline-block rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-semibold text-orange-700 dark:bg-orange-900 dark:text-orange-200">
                                        Today
                                    </span>
                                )}
                            </div>

                            {/* Meal slots */}
                            {MEAL_TYPES.map((mealType) => {
                                const dayMeals = meals.filter(
                                    (meal) =>
                                        meal.date === date &&
                                        meal.mealType === mealType
                                );

                                return (
                                    <MealSlot
                                        key={`${date}-${mealType}`}
                                        date={date}
                                        mealType={mealType}
                                        meals={dayMeals}
                                        onAddMeal={onAddMeal}
                                        onEditMeal={onEditMeal}
                                        onDeleteMeal={onDeleteMeal}
                                        disabled={disabled}
                                    />
                                );
                            })}

                        </div>
                    );
                })}

            </div>

        </div>
    );
};

export default WeeklyCalendar;
