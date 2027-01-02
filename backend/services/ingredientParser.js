
const CATEGORIES = {
    vegetables: [
        "carrot", "capsicum", "cabbage", "onion",
        "spring onion", "tomato", "potato", "garlic",
        "ginger", "broccoli", "spinach", "cucumber",
        "peas", "corn", "cauliflower", "chilli",
        "chili", "bell pepper"
    ],

    fruits: [
        "apple", "banana", "orange", "mango",
        "lemon", "lime", "grapes", "pineapple"
    ],

    dairy: [
        "milk", "paneer", "cheese", "cream",
        "butter", "yogurt", "curd", "ghee"
    ],

    grains: [
        "noodles", "rice", "pasta", "flour",
        "bread", "oats", "wheat", "semolina"
    ],

    spices: [
        "salt", "pepper", "turmeric", "cumin",
        "coriander powder", "chilli powder",
        "chili powder", "garam masala",
        "black pepper", "cardamom", "cloves"
    ],

    beverages: [
        "tea", "coffee", "juice"
    ]
};

const UNITS = [
    "tablespoons", "tablespoon", "tbsp",
    "teaspoons", "teaspoon", "tsp",
    "kilograms", "kilogram", "kg",
    "grams", "gram", "g",
    "millilitres", "millilitre", "ml",
    "litres", "litre", "liters", "liter", "l",
    "cups", "cup",
    "cloves", "clove",
    "pieces", "piece", "pcs",
    "packets", "packet",
    "bunches", "bunch",
    "slices", "slice",
    "pinches", "pinch",
    "handfuls", "handful",
    "ounces", "ounce", "oz",
    "pounds", "pound", "lbs"
].sort((a, b) => b.length - a.length);

const NUMBER = String.raw`(?:\d+\s+\d+\/\d+|\d+(?:\.\d+)?(?:\/\d+)?)`;

const UNIT_PATTERN = UNITS.join("|");

const QUANTITY_REGEX = new RegExp(
    String.raw`^(${NUMBER}(?:\s*-\s*${NUMBER})?)(?:\s*(${UNIT_PATTERN}))?\s+(.+)$`,
    "i"
);

// Identify grocery category
const getIngredientCategory = (name) => {
    const normalized = name.toLowerCase();

    // Sauces and cooking liquids are classified as Other
    if (
        /\b(sauce|vinegar|soy|oil|paste|ketchup)\b/i.test(normalized)
    ) {
        return "Other";
    }

    for (const ingredient of CATEGORIES.vegetables) {
        if (normalized.includes(ingredient)) {
            return "Vegetables";
        }
    }

    for (const ingredient of CATEGORIES.fruits) {
        if (normalized.includes(ingredient)) {
            return "Fruits";
        }
    }

    for (const ingredient of CATEGORIES.dairy) {
        if (normalized.includes(ingredient)) {
            return "Dairy";
        }
    }

    for (const ingredient of CATEGORIES.grains) {
        if (normalized.includes(ingredient)) {
            return "Grains";
        }
    }

    for (const ingredient of CATEGORIES.spices) {
        if (normalized.includes(ingredient)) {
            return "Spices";
        }
    }

    for (const ingredient of CATEGORIES.beverages) {
        if (normalized.includes(ingredient)) {
            return "Beverages";
        }
    }

    return "Other";
};

// Parse one ingredient line
const parseIngredientLine = (line) => {
    let cleanedLine = line
        .trim()
        .replace(/^(?:[-*•]|\d+[.)])\s*/, "")
        .replace(/[;,]\s*$/, "")
        .trim();

    if (!cleanedLine) return null;

    let name = cleanedLine;
    let quantity = "";

    const quantityMatch = cleanedLine.match(QUANTITY_REGEX);

    if (quantityMatch) {
        quantity = [
            quantityMatch[1],
            quantityMatch[2]
        ].filter(Boolean).join(" ");

        name = quantityMatch[3].trim();

    } else {
        // Handle lines such as "Salt to taste"
        const tasteMatch = cleanedLine.match(
            /^(.*?)\s+(to taste|as needed)$/i
        );

        if (tasteMatch) {
            name = tasteMatch[1].trim();
            quantity = tasteMatch[2].toLowerCase();
        }
    }

    // Remove preparation notes such as (chopped), (minced)
    name = name.replace(/\s*\([^)]*\)\s*/g, " ").trim();

    if (!name) return null;

    return {
        name: name.charAt(0).toUpperCase() + name.slice(1),
        quantity,
        category: getIngredientCategory(name)
    };
};

// Parse the complete recipe ingredient string
const parseIngredients = (ingredients) => {
    if (typeof ingredients !== "string" || !ingredients.trim()) {
        return [];
    }

    return ingredients
        .split(/\r?\n/)
        .map(parseIngredientLine)
        .filter(Boolean);
};

module.exports = {
    parseIngredients,
    parseIngredientLine,
    getIngredientCategory
};
