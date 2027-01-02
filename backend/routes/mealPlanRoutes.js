
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/auth");

const {
    getWeeklyPlan,
    createWeeklyPlan,
    addMeal,
    updateMeal,
    deleteMeal
} = require("../controller/mealPlanController");

// Get a weekly meal plan
router.get("/", verifyToken, getWeeklyPlan);

// Create a weekly meal plan
router.post("/", verifyToken, createWeeklyPlan);

// Add a meal
router.post("/:planId/meals", verifyToken, addMeal);

// Update a meal
router.put("/:planId/meals/:mealId", verifyToken, updateMeal);

// Delete a meal
router.delete("/:planId/meals/:mealId", verifyToken, deleteMeal);

module.exports = router;
