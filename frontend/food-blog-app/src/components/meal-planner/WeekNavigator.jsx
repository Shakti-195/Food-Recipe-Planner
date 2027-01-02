
import {
    addDays,
    formatWeekRange,
    getWeekStart
} from "../../utils/dateUtils";

const WeekNavigator = ({ weekStart, onWeekChange }) => {

    const handlePreviousWeek = () => {
        onWeekChange(addDays(weekStart, -7));
    };

    const handleNextWeek = () => {
        onWeekChange(addDays(weekStart, 7));
    };

    const handleCurrentWeek = () => {
        onWeekChange(getWeekStart(new Date()));
    };

    const currentWeekStart = getWeekStart(new Date());

    const isCurrentWeek = weekStart === currentWeekStart;

    return (
        <section className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-gray-700 dark:bg-gray-900">

            {/* Selected week */}
            <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Weekly Meal Planner
                </h2>

                <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">
                    {formatWeekRange(weekStart)}
                </p>
            </div>

            {/* Week navigation */}
            <div className="flex flex-wrap items-center gap-2">

                <button
                    type="button"
                    onClick={handlePreviousWeek}
                    aria-label="Previous week"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                    ←
                </button>

                <button
                    type="button"
                    onClick={handleCurrentWeek}
                    disabled={isCurrentWeek}
                    className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                    Today
                </button>

                <button
                    type="button"
                    onClick={handleNextWeek}
                    aria-label="Next week"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                    →
                </button>

            </div>
        </section>
    );
};

export default WeekNavigator;
