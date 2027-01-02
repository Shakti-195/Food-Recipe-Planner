
const mongoose = require("mongoose");

const ShoppingList = require("../models/shoppingList");
const Recipe = require("../models/recipe");

const MealPlan = require("../models/mealPlan");
const { parseIngredients } = require("../services/ingredientParser");

const CATEGORIES = [
    "Vegetables",
    "Fruits",
    "Dairy",
    "Grains",
    "Spices",
    "Bakery",
    "Beverages",
    "Other"
];

// Get authenticated user's ID
const getUserId = (req) => {
    return req.user?.id || req.user?._id || req.user?.userId;
};

// Validate YYYY-MM-DD and actual calendar date
const isValidDate = (value) => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
};

// Shopping lists start on Monday
const isMonday = (value) => {
    return new Date(`${value}T00:00:00.000Z`).getUTCDay() === 1;
};

// Prepare and validate shopping item
const prepareItemData = async (data) => {
    const name = typeof data.name === "string"
        ? data.name.trim()
        : "";

    const quantity = typeof data.quantity === "string"
        ? data.quantity.trim()
        : "";

    const category = data.category || "Other";

    if (!name) {
        return { error: "Shopping item name is required." };
    }

    if (name.length > 120) {
        return { error: "Item name cannot exceed 120 characters." };
    }

    if (quantity.length > 50) {
        return { error: "Quantity cannot exceed 50 characters." };
    }

    if (!CATEGORIES.includes(category)) {
        return { error: "Invalid shopping category." };
    }

    let sourceRecipeId = null;

    if (data.sourceRecipeId) {
        if (!mongoose.Types.ObjectId.isValid(data.sourceRecipeId)) {
            return { error: "Invalid recipe ID." };
        }

        const recipe = await Recipe.findById(data.sourceRecipeId);

        if (!recipe) {
            return {
                error: "Source recipe not found.",
                status: 404
            };
        }

        sourceRecipeId = recipe._id;
    }

    return {
        data: {
            name,
            quantity,
            category,
            sourceRecipeId
        }
    };
};

// GET: Fetch weekly shopping list
const getWeeklyShoppingList = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { weekStart } = req.query;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                message: "Invalid user authentication."
            });
        }

        if (!isValidDate(weekStart) || !isMonday(weekStart)) {
            return res.status(400).json({
                message: "weekStart must be a valid Monday date (YYYY-MM-DD)."
            });
        }

        const shoppingList = await ShoppingList.findOne({
            userId,
            weekStart
        }).populate("items.sourceRecipeId", "title coverImage");

        return res.status(200).json({ shoppingList });

    } catch (error) {
        console.error("Get shopping list error:", error);

        return res.status(500).json({
            message: "Unable to fetch shopping list."
        });
    }
};

// POST: Create weekly shopping list
const createWeeklyShoppingList = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { weekStart } = req.body;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                message: "Invalid user authentication."
            });
        }

        if (!isValidDate(weekStart) || !isMonday(weekStart)) {
            return res.status(400).json({
                message: "weekStart must be a valid Monday date (YYYY-MM-DD)."
            });
        }

        const existingList = await ShoppingList.findOne({
            userId,
            weekStart
        });

        if (existingList) {
            return res.status(200).json({
                message: "Shopping list already exists.",
                shoppingList: existingList
            });
        }

        const shoppingList = await ShoppingList.create({
            userId,
            weekStart,
            items: []
        });

        return res.status(201).json({
            message: "Shopping list created successfully.",
            shoppingList
        });

    } catch (error) {
        if (error.code === 11000) {
            const shoppingList = await ShoppingList.findOne({
                userId: getUserId(req),
                weekStart: req.body.weekStart
            });

            return res.status(200).json({
                message: "Shopping list already exists.",
                shoppingList
            });
        }

        console.error("Create shopping list error:", error);

        return res.status(500).json({
            message: "Unable to create shopping list."
        });
    }
};

// POST: Add item to shopping list
const addShoppingItem = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { listId } = req.params;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                message: "Invalid user authentication."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(listId)) {
            return res.status(400).json({
                message: "Invalid shopping list ID."
            });
        }

        const shoppingList = await ShoppingList.findOne({
            _id: listId,
            userId
        });

        if (!shoppingList) {
            return res.status(404).json({
                message: "Shopping list not found."
            });
        }

        const result = await prepareItemData(req.body || {});

        if (result.error) {
            return res.status(result.status || 400).json({
                message: result.error
            });
        }

        shoppingList.items.push(result.data);

        await shoppingList.save();

        const updatedList = await ShoppingList.findById(shoppingList._id)
            .populate("items.sourceRecipeId", "title coverImage");

        return res.status(201).json({
            message: "Shopping item added successfully.",
            shoppingList: updatedList
        });

    } catch (error) {
        console.error("Add shopping item error:", error);

        return res.status(500).json({
            message: "Unable to add shopping item."
        });
    }
};

// PUT: Update shopping item
const updateShoppingItem = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { listId, itemId } = req.params;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                message: "Invalid user authentication."
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(listId) ||
            !mongoose.Types.ObjectId.isValid(itemId)
        ) {
            return res.status(400).json({
                message: "Invalid list or item ID."
            });
        }

        const shoppingList = await ShoppingList.findOne({
            _id: listId,
            userId
        });

        if (!shoppingList) {
            return res.status(404).json({
                message: "Shopping list not found."
            });
        }

        const item = shoppingList.items.id(itemId);

        if (!item) {
            return res.status(404).json({
                message: "Shopping item not found."
            });
        }

        const updatedData = {
            name: req.body?.name ?? item.name,
            quantity: req.body?.quantity ?? item.quantity,
            category: req.body?.category ?? item.category,
            sourceRecipeId: req.body?.sourceRecipeId !== undefined
                ? req.body.sourceRecipeId
                : item.sourceRecipeId
        };

        const result = await prepareItemData(updatedData);

        if (result.error) {
            return res.status(result.status || 400).json({
                message: result.error
            });
        }

        Object.assign(item, result.data);

        await shoppingList.save();

        const updatedList = await ShoppingList.findById(shoppingList._id)
            .populate("items.sourceRecipeId", "title coverImage");

        return res.status(200).json({
            message: "Shopping item updated successfully.",
            shoppingList: updatedList
        });

    } catch (error) {
        console.error("Update shopping item error:", error);

        return res.status(500).json({
            message: "Unable to update shopping item."
        });
    }
};

// PATCH: Toggle purchased status
const toggleShoppingItem = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { listId, itemId } = req.params;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                message: "Invalid user authentication."
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(listId) ||
            !mongoose.Types.ObjectId.isValid(itemId)
        ) {
            return res.status(400).json({
                message: "Invalid list or item ID."
            });
        }

        const shoppingList = await ShoppingList.findOne({
            _id: listId,
            userId
        });

        if (!shoppingList) {
            return res.status(404).json({
                message: "Shopping list not found."
            });
        }

        const item = shoppingList.items.id(itemId);

        if (!item) {
            return res.status(404).json({
                message: "Shopping item not found."
            });
        }

        item.isChecked = !item.isChecked;

        await shoppingList.save();

        const updatedList = await ShoppingList.findById(shoppingList._id)
            .populate("items.sourceRecipeId", "title coverImage");

        return res.status(200).json({
            message: item.isChecked
                ? "Item marked as purchased."
                : "Item marked as pending.",
            shoppingList: updatedList
        });

    } catch (error) {
        console.error("Toggle shopping item error:", error);

        return res.status(500).json({
            message: "Unable to update shopping item status."
        });
    }
};

// DELETE: Remove one shopping item
const deleteShoppingItem = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { listId, itemId } = req.params;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                message: "Invalid user authentication."
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(listId) ||
            !mongoose.Types.ObjectId.isValid(itemId)
        ) {
            return res.status(400).json({
                message: "Invalid list or item ID."
            });
        }

        const shoppingList = await ShoppingList.findOne({
            _id: listId,
            userId
        });

        if (!shoppingList) {
            return res.status(404).json({
                message: "Shopping list not found."
            });
        }

        const item = shoppingList.items.id(itemId);

        if (!item) {
            return res.status(404).json({
                message: "Shopping item not found."
            });
        }

        shoppingList.items.pull({ _id: itemId });

        await shoppingList.save();

        return res.status(200).json({
            message: "Shopping item removed successfully.",
            shoppingList
        });

    } catch (error) {
        console.error("Delete shopping item error:", error);

        return res.status(500).json({
            message: "Unable to remove shopping item."
        });
    }
};

// DELETE: Remove all purchased items
const clearPurchasedItems = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { listId } = req.params;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                message: "Invalid user authentication."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(listId)) {
            return res.status(400).json({
                message: "Invalid shopping list ID."
            });
        }

        const shoppingList = await ShoppingList.findOne({
            _id: listId,
            userId
        });

        if (!shoppingList) {
            return res.status(404).json({
                message: "Shopping list not found."
            });
        }

        shoppingList.items = shoppingList.items.filter(
            (item) => !item.isChecked
        );

        await shoppingList.save();

        return res.status(200).json({
            message: "Purchased items cleared successfully.",
            shoppingList
        });

    } catch (error) {
        console.error("Clear purchased items error:", error);

        return res.status(500).json({
            message: "Unable to clear purchased items."
        });
    }
};


// POST: Generate shopping items from weekly meal plan recipes
const generateFromMealPlan = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { listId } = req.params;

        // Validate authenticated user
        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                message: "Invalid user authentication."
            });
        }

        // Validate shopping list ID
        if (!mongoose.Types.ObjectId.isValid(listId)) {
            return res.status(400).json({
                message: "Invalid shopping list ID."
            });
        }

        // Find the user's shopping list
        const shoppingList = await ShoppingList.findOne({
            _id: listId,
            userId
        });

        if (!shoppingList) {
            return res.status(404).json({
                message: "Shopping list not found."
            });
        }

        // Find the meal plan for the same week
        const mealPlan = await MealPlan.findOne({
            userId,
            weekStart: shoppingList.weekStart
        }).populate(
            "meals.recipeId",
            "title ingredients"
        );

        if (!mealPlan) {
            return res.status(404).json({
                message: "No meal plan found for this week."
            });
        }

        let addedCount = 0;
        let skippedDuplicates = 0;
        let recipesProcessed = 0;

        const processedRecipes = new Set();

        // Extract ingredients from planned recipes
        for (const meal of mealPlan.meals) {

            const recipe = meal.recipeId;

            // Ignore custom meals without a linked recipe
            if (!recipe || !recipe.ingredients) {
                continue;
            }

            recipesProcessed++;

            const recipeId = recipe._id.toString();

            // Track ingredients extracted from this recipe
            const parsedItems = parseIngredients(
                recipe.ingredients
            );

            for (const parsedItem of parsedItems) {

                // Prevent duplicate generation for the same
                // ingredient from the same recipe
                const alreadyExists = shoppingList.items.some(
                    (existingItem) =>
                        existingItem.name.trim().toLowerCase() ===
                            parsedItem.name.trim().toLowerCase() &&
                        existingItem.sourceRecipeId?.toString() ===
                            recipeId
                );

                if (alreadyExists) {
                    skippedDuplicates++;
                    continue;
                }

                shoppingList.items.push({
                    name: parsedItem.name,
                    quantity: parsedItem.quantity,
                    category: parsedItem.category,
                    sourceRecipeId: recipe._id
                });

                addedCount++;
            }

            processedRecipes.add(recipeId);
        }

        // Save only when new ingredients were added
        if (addedCount > 0) {
            await shoppingList.save();
        }

        // Return populated shopping list
        const updatedList = await ShoppingList.findById(
            shoppingList._id
        ).populate(
            "items.sourceRecipeId",
            "title coverImage"
        );

        return res.status(200).json({
            message: addedCount > 0
                ? "Recipe ingredients added to shopping list successfully."
                : "No new ingredients to add.",
            summary: {
                recipesProcessed: processedRecipes.size,
                addedCount,
                skippedDuplicates
            },
            shoppingList: updatedList
        });

    } catch (error) {
        console.error("Generate shopping list error:", error);

        return res.status(500).json({
            message: "Unable to generate shopping list from recipes."
        });
    }
};


module.exports = {
    getWeeklyShoppingList,
    createWeeklyShoppingList,
    addShoppingItem,
    updateShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
    clearPurchasedItems,
    generateFromMealPlan
};
