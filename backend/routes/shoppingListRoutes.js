
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/auth");

const {
    getWeeklyShoppingList,
    createWeeklyShoppingList,
    addShoppingItem,
    updateShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
    clearPurchasedItems,
    generateFromMealPlan
} = require("../controller/shoppingListController");

// Get weekly shopping list
router.get("/", verifyToken, getWeeklyShoppingList);

// Create weekly shopping list
router.post("/", verifyToken, createWeeklyShoppingList);

// Generate shopping items from weekly meal plan recipes
router.post("/:listId/generate",verifyToken,generateFromMealPlan);

// Add a shopping item
router.post("/:listId/items", verifyToken, addShoppingItem);

// Update a shopping item
router.put("/:listId/items/:itemId", verifyToken, updateShoppingItem);

// Mark item as purchased / pending
router.patch("/:listId/items/:itemId/toggle", verifyToken, toggleShoppingItem);

// Delete an individual item
router.delete("/:listId/items/:itemId", verifyToken, deleteShoppingItem);

// Remove all purchased items
router.delete("/:listId/purchased", verifyToken, clearPurchasedItems);

module.exports = router;
