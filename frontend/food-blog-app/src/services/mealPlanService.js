
import api from "./api";

const mealPlanService = {

    // Get weekly meal plan
    getWeeklyPlan: async (weekStart) => {
        const response = await api.get("/meal-plan", {
            params: { weekStart }
        });

        return response.data;
    },

    // Create weekly meal plan
    createWeeklyPlan: async (weekStart) => {
        const response = await api.post("/meal-plan", {
            weekStart
        });

        return response.data;
    },

    // Add a meal
    addMeal: async (planId, mealData) => {
        const response = await api.post(
            `/meal-plan/${planId}/meals`,
            mealData
        );

        return response.data;
    },

    // Update a meal
    updateMeal: async (planId, mealId, mealData) => {
        const response = await api.put(
            `/meal-plan/${planId}/meals/${mealId}`,
            mealData
        );

        return response.data;
    },

    // Delete a meal
    deleteMeal: async (planId, mealId) => {
        const response = await api.delete(
            `/meal-plan/${planId}/meals/${mealId}`
        );

        return response.data;
    }
};

export default mealPlanService;
