
const mongoose = require("mongoose");
const MealPlan = require("../models/mealPlan");
const Recipe = require("../models/recipe");

const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack"];

// Get authenticated user's ID from the decoded JWT payload
const getUserId = (req) => {
    return req.user?.id || req.user?._id || req.user?.userId;
};

// Validate YYYY-MM-DD format and actual calendar date
const isValidDate = (value) => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
};

// A weekly plan starts on Monday
const isMonday = (value) => {
    return new Date(`${value}T00:00:00.000Z`).getUTCDay() === 1;
};

// Check that the meal date belongs to the selected week
const isDateInWeek = (date, weekStart) => {
    const start = new Date(`${weekStart}T00:00:00.000Z`);
    const selected = new Date(`${date}T00:00:00.000Z`);

    const difference = (selected - start) / (1000 * 60 * 60 * 24);

    return difference >= 0 && difference <= 6;
};

// Validate and prepare meal details
const prepareMealData = async (data, weekStart) => {
    const { date, mealType, recipeId, customMealName, notes } = data;

    if (!isValidDate(date)) {
        return { error: "Please provide a valid meal date (YYYY-MM-DD)." };
    }

    if (!isDateInWeek(date, weekStart)) {
        return { error: "Meal date must belong to the selected week." };
    }

    if (!MEAL_TYPES.includes(mealType)) {
        return { error: "Please select a valid meal type." };
    }

    const cleanedName = typeof customMealName === "string"
        ? customMealName.trim()
        : "";

    const cleanedNotes = typeof notes === "string"
        ? notes.trim()
        : "";

    let validRecipeId = null;

    if (recipeId) {
        if (!mongoose.Types.ObjectId.isValid(recipeId)) {
            return { error: "Invalid recipe ID." };
        }

        const recipe = await Recipe.findById(recipeId);

        if (!recipe) {
            return { error: "Recipe not found.", status: 404 };
        }

        validRecipeId = recipe._id;
    }

    if (!validRecipeId && !cleanedName) {
        return {
            error: "Select a recipe or provide a custom meal name."
        };
    }

    return {
        data: {
            date,
            mealType,
            recipeId: validRecipeId,
            customMealName: cleanedName,
            notes: cleanedNotes
        }
    };
};

// GET: Fetch a weekly meal plan
const getWeeklyPlan = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { weekStart } = req.query;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({ message: "Invalid user authentication." });
        }

        if (!isValidDate(weekStart) || !isMonday(weekStart)) {
            return res.status(400).json({
                message: "weekStart must be a valid Monday date (YYYY-MM-DD)."
            });
        }

        const mealPlan = await MealPlan.findOne({ userId, weekStart })
            .populate("meals.recipeId", "title coverImage time ingredients");

        return res.status(200).json({ mealPlan });

    } catch (error) {
        console.error("Get weekly plan error:", error);
        return res.status(500).json({ message: "Unable to fetch meal plan." });
    }
};

// POST: Create a weekly meal plan
const createWeeklyPlan = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { weekStart } = req.body;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({ message: "Invalid user authentication." });
        }

        if (!isValidDate(weekStart) || !isMonday(weekStart)) {
            return res.status(400).json({
                message: "weekStart must be a valid Monday date (YYYY-MM-DD)."
            });
        }

        const existingPlan = await MealPlan.findOne({ userId, weekStart });

        if (existingPlan) {
            return res.status(200).json({
                message: "Weekly plan already exists.",
                mealPlan: existingPlan
            });
        }

        const mealPlan = await MealPlan.create({
            userId,
            weekStart,
            meals: []
        });

        return res.status(201).json({
            message: "Weekly meal plan created successfully.",
            mealPlan
        });

    } catch (error) {
        // Handle simultaneous requests for the same user and week
        if (error.code === 11000) {
            const mealPlan = await MealPlan.findOne({
                userId: getUserId(req),
                weekStart: req.body.weekStart
            });

            return res.status(200).json({
                message: "Weekly plan already exists.",
                mealPlan
            });
        }

        console.error("Create weekly plan error:", error);
        return res.status(500).json({ message: "Unable to create meal plan." });
    }
};

// POST: Add a meal to a weekly plan
const addMeal = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { planId } = req.params;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({ message: "Invalid user authentication." });
        }

        if (!mongoose.Types.ObjectId.isValid(planId)) {
            return res.status(400).json({ message: "Invalid meal plan ID." });
        }

        const mealPlan = await MealPlan.findOne({ _id: planId, userId });

        if (!mealPlan) {
            return res.status(404).json({ message: "Meal plan not found." });
        }

        const result = await prepareMealData(req.body || {}, mealPlan.weekStart);

        if (result.error) {
            return res.status(result.status || 400).json({
                message: result.error
            });
        }

        mealPlan.meals.push(result.data);
        await mealPlan.save();

        const updatedPlan = await MealPlan.findById(mealPlan._id)
            .populate("meals.recipeId", "title coverImage time ingredients");

        return res.status(201).json({
            message: "Meal added successfully.",
            mealPlan: updatedPlan
        });

    } catch (error) {
        console.error("Add meal error:", error);
        return res.status(500).json({ message: "Unable to add meal." });
    }
};

// PUT: Update an existing meal
const updateMeal = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { planId, mealId } = req.params;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({ message: "Invalid user authentication." });
        }

        if (
            !mongoose.Types.ObjectId.isValid(planId) ||
            !mongoose.Types.ObjectId.isValid(mealId)
        ) {
            return res.status(400).json({ message: "Invalid plan or meal ID." });
        }

        const mealPlan = await MealPlan.findOne({ _id: planId, userId });

        if (!mealPlan) {
            return res.status(404).json({ message: "Meal plan not found." });
        }

        const meal = mealPlan.meals.id(mealId);

        if (!meal) {
            return res.status(404).json({ message: "Meal not found." });
        }

        const updatedData = {
            date: req.body?.date ?? meal.date,
            mealType: req.body?.mealType ?? meal.mealType,
            recipeId: req.body?.recipeId !== undefined
                ? req.body.recipeId
                : meal.recipeId,
            customMealName: req.body?.customMealName ?? meal.customMealName,
            notes: req.body?.notes ?? meal.notes
        };

        const result = await prepareMealData(updatedData, mealPlan.weekStart);

        if (result.error) {
            return res.status(result.status || 400).json({
                message: result.error
            });
        }

        Object.assign(meal, result.data);
        await mealPlan.save();

        const updatedPlan = await MealPlan.findById(mealPlan._id)
            .populate("meals.recipeId", "title coverImage time ingredients");

        return res.status(200).json({
            message: "Meal updated successfully.",
            mealPlan: updatedPlan
        });

    } catch (error) {
        console.error("Update meal error:", error);
        return res.status(500).json({ message: "Unable to update meal." });
    }
};

// DELETE: Remove a meal from a weekly plan
const deleteMeal = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { planId, mealId } = req.params;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({ message: "Invalid user authentication." });
        }

        if (
            !mongoose.Types.ObjectId.isValid(planId) ||
            !mongoose.Types.ObjectId.isValid(mealId)
        ) {
            return res.status(400).json({ message: "Invalid plan or meal ID." });
        }

        const mealPlan = await MealPlan.findOne({ _id: planId, userId });

        if (!mealPlan) {
            return res.status(404).json({ message: "Meal plan not found." });
        }

        const meal = mealPlan.meals.id(mealId);

        if (!meal) {
            return res.status(404).json({ message: "Meal not found." });
        }

        mealPlan.meals.pull({ _id: mealId });
        await mealPlan.save();

        return res.status(200).json({
            message: "Meal removed successfully.",
            mealPlan
        });

    } catch (error) {
        console.error("Delete meal error:", error);
        return res.status(500).json({ message: "Unable to delete meal." });
    }
};

module.exports = {
    getWeeklyPlan,
    createWeeklyPlan,
    addMeal,
    updateMeal,
    deleteMeal
};
