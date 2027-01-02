
const mongoose = require("mongoose");

// Individual meal entry
const mealSchema = new mongoose.Schema({
    date: {
        type: String,
        required: true,
        match: /^\d{4}-\d{2}-\d{2}$/
    },

    mealType: {
        type: String,
        required: true,
        enum: ["Breakfast", "Lunch", "Dinner", "Snack"]
    },

    recipeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Recipes",
        default: null
    },

    customMealName: {
        type: String,
        trim: true,
        default: ""
    },

    notes: {
        type: String,
        trim: true,
        default: ""
    }
});

// Weekly meal plan
const mealPlanSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Monday of the selected week (YYYY-MM-DD)
    weekStart: {
        type: String,
        required: true,
        match: /^\d{4}-\d{2}-\d{2}$/
    },

    meals: {
        type: [mealSchema],
        default: []
    }

}, { timestamps: true });

// One meal plan per user per week
mealPlanSchema.index(
    { userId: 1, weekStart: 1 },
    { unique: true }
);

module.exports = mongoose.model("MealPlan", mealPlanSchema);
