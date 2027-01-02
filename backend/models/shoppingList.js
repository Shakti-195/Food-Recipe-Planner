
const mongoose = require("mongoose");

const shoppingItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120
    },

    quantity: {
        type: String,
        trim: true,
        default: ""
    },

    category: {
        type: String,
        enum: [
            "Vegetables",
            "Fruits",
            "Dairy",
            "Grains",
            "Spices",
            "Bakery",
            "Beverages",
            "Other"
        ],
        default: "Other"
    },

    isChecked: {
        type: Boolean,
        default: false
    },

    sourceRecipeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Recipes",
        default: null
    }

}, { timestamps: true });


const shoppingListSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    weekStart: {
        type: String,
        required: true,
        match: /^\d{4}-\d{2}-\d{2}$/
    },

    items: {
        type: [shoppingItemSchema],
        default: []
    }

}, { timestamps: true });


shoppingListSchema.index(
    { userId: 1, weekStart: 1 },
    { unique: true }
);


module.exports = mongoose.model(
    "ShoppingList",
    shoppingListSchema
);
