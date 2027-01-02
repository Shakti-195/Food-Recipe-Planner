
import api from "./api";

const shoppingListService = {

    // Get weekly shopping list
    getWeeklyShoppingList: async (weekStart) => {
        const response = await api.get("/shopping-list", {
            params: { weekStart }
        });

        return response.data;
    },

    // Create weekly shopping list
    createWeeklyShoppingList: async (weekStart) => {
        const response = await api.post("/shopping-list", {
            weekStart
        });

        return response.data;
    },

    // Add grocery item
    addItem: async (listId, itemData) => {
        const response = await api.post(
            `/shopping-list/${listId}/items`,
            itemData
        );

        return response.data;
    },

    // Update grocery item
    updateItem: async (listId, itemId, itemData) => {
        const response = await api.put(
            `/shopping-list/${listId}/items/${itemId}`,
            itemData
        );

        return response.data;
    },

    // Toggle purchased status
    toggleItem: async (listId, itemId) => {
        const response = await api.patch(
            `/shopping-list/${listId}/items/${itemId}/toggle`
        );

        return response.data;
    },

    // Delete individual item
    deleteItem: async (listId, itemId) => {
        const response = await api.delete(
            `/shopping-list/${listId}/items/${itemId}`
        );

        return response.data;
    },

    // Clear purchased items
    clearPurchasedItems: async (listId) => {
        const response = await api.delete(
            `/shopping-list/${listId}/purchased`
        );

        return response.data;
    },

    // Generate ingredients from weekly meal plan
    generateFromMealPlan: async (listId) => {
        const response = await api.post(
            `/shopping-list/${listId}/generate`
        );

        return response.data;
    }

};

export default shoppingListService;
