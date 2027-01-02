
import { useEffect, useState } from "react";

import api from "../services/api";
import useMealPlan from "../hooks/useMealPlan";

import WeekNavigator from "../components/meal-planner/WeekNavigator";
import WeeklyCalendar from "../components/meal-planner/WeeklyCalendar";
import MealForm from "../components/meal-planner/MealForm";

import { getWeekStart } from "../utils/dateUtils";

const MealPlanner = () => {
    const [weekStart, setWeekStart] = useState(
        () => getWeekStart(new Date())
    );

    const {
        mealPlan,
        meals,
        loading,
        actionLoading,
        error,
        createPlan,
        addMeal,
        updateMeal,
        deleteMeal
    } = useMealPlan(weekStart);

    const [recipes, setRecipes] = useState([]);
    const [recipesLoading, setRecipesLoading] = useState(true);
    const [recipesError, setRecipesError] = useState(null);

    const [formContext, setFormContext] = useState(null);
    const [notice, setNotice] = useState("");

    // Fetch existing RecipeVerse recipes
    useEffect(() => {
        let isMounted = true;

        const fetchRecipes = async () => {
            try {
                setRecipesLoading(true);
                setRecipesError(null);

                const response = await api.get("/recipe");

                const data = response.data;

                const recipeList = Array.isArray(data)
                    ? data
                    : Array.isArray(data.recipes)
                        ? data.recipes
                        : Array.isArray(data.data)
                            ? data.data
                            : [];

                if (isMounted) {
                    setRecipes(recipeList);
                }

            } catch (err) {
                if (isMounted) {
                    setRecipesError(
                        err.response?.data?.message ||
                        "Unable to load recipes."
                    );
                }

            } finally {
                if (isMounted) {
                    setRecipesLoading(false);
                }
            }
        };

        fetchRecipes();

        return () => {
            isMounted = false;
        };
    }, []);

    // Create a weekly plan
    const handleCreatePlan = async () => {
        setNotice("");

        const result = await createPlan();

        if (result) {
            setNotice("Your weekly meal plan is ready!");
        }
    };

    // Open form for adding a meal
    const handleAddMeal = (date, mealType) => {
        setNotice("");

        setFormContext({
            date,
            mealType,
            meal: null
        });
    };

    // Open form for editing a meal
    const handleEditMeal = (meal) => {
        setNotice("");

        setFormContext({
            date: meal.date,
            mealType: meal.mealType,
            meal
        });
    };

    // Save new or updated meal
    const handleSaveMeal = async (mealData) => {
        let result;

        if (formContext?.meal) {
            result = await updateMeal(
                formContext.meal._id,
                mealData
            );
        } else {
            result = await addMeal(mealData);
        }

        if (result) {
            setFormContext(null);

            setNotice(
                formContext?.meal
                    ? "Meal updated successfully!"
                    : "Meal added successfully!"
            );
        }
    };

    // Delete an existing meal
    const handleDeleteMeal = async (mealId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this meal?"
        );

        if (!confirmed) return;

        setNotice("");

        const result = await deleteMeal(mealId);

        if (result) {
            setNotice("Meal deleted successfully!");
        }
    };

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-[1800px] space-y-6">

                {/* Page introduction */}
                <div>
                    <p className="text-sm font-semibold uppercase tracking-wider text-orange-500">
                        RecipeVerse
                    </p>

                    <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
                        My Meal Planner
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 sm:text-base">
                        Plan your meals, organize your week and make cooking easier.
                    </p>
                </div>

                {/* Week navigation */}
                <WeekNavigator
                    weekStart={weekStart}
                    onWeekChange={(newWeek) => {
                        setWeekStart(newWeek);
                        setNotice("");
                    }}
                />

                {/* Success notification */}
                {notice && (
                    <div
                        role="status"
                        className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300"
                    >
                        {notice}
                    </div>
                )}

                {/* API errors */}
                {error && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                    >
                        {error}
                    </div>
                )}

                {recipesError && (
                    <div className="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800 dark:border-yellow-900 dark:bg-yellow-950/40 dark:text-yellow-300">
                        {recipesError} You can still add custom meals.
                    </div>
                )}

                {/* Loading state */}
                {loading ? (
                    <div className="flex min-h-[300px] items-center justify-center">
                        <div className="text-center">
                            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />

                            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                                Loading your weekly meal plan...
                            </p>
                        </div>
                    </div>
                ) : mealPlan ? (

                    /* Weekly calendar */
                    <section className="space-y-4">

                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    Your Weekly Schedule
                                </h2>

                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {meals.length} planned {meals.length === 1 ? "meal" : "meals"}
                                </p>
                            </div>

                            {recipesLoading && (
                                <p className="text-xs text-gray-400">
                                    Loading recipes...
                                </p>
                            )}
                        </div>

                        <WeeklyCalendar
                            weekStart={weekStart}
                            meals={meals}
                            onAddMeal={handleAddMeal}
                            onEditMeal={handleEditMeal}
                            onDeleteMeal={handleDeleteMeal}
                            disabled={actionLoading}
                        />

                    </section>

                ) : (

                    /* Empty state */
                    <section className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-900">

                        <div className="text-5xl">
                            🥗
                        </div>

                        <h2 className="mt-5 text-xl font-bold text-gray-900 dark:text-white">
                            No meal plan for this week
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
                            Start organizing your meals by creating a weekly plan.
                            Add your favourite recipes or create custom meals.
                        </p>

                        <button
                            type="button"
                            onClick={handleCreatePlan}
                            disabled={actionLoading}
                            className="mt-6 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {actionLoading
                                ? "Creating..."
                                : "Create Weekly Plan"
                            }
                        </button>

                    </section>
                )}

                {/* Add / Edit Meal modal */}
                {formContext && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
                        onMouseDown={(e) => {
                            if (e.target === e.currentTarget && !actionLoading) {
                                setFormContext(null);
                            }
                        }}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-label={formContext.meal ? "Edit meal" : "Add meal"}
                            className="my-auto w-full max-w-lg rounded-2xl shadow-2xl"
                        >
                            <MealForm
                                date={formContext.date}
                                mealType={formContext.mealType}
                                meal={formContext.meal}
                                recipes={recipes}
                                onSubmit={handleSaveMeal}
                                onCancel={() => setFormContext(null)}
                                submitting={actionLoading}
                            />
                        </div>
                    </div>
                )}

            </div>

        </main>
    );
};

export default MealPlanner;
