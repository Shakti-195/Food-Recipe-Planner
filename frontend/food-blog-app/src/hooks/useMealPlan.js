
import { useState, useEffect, useCallback } from "react";
import mealPlanService from "../services/mealPlanService";

const getErrorMessage = (error) => {
    return (
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Something went wrong. Please try again."
    );
};

const useMealPlan = (weekStart) => {
    const [mealPlan, setMealPlan] = useState(null);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch weekly meal plan
    const fetchPlan = useCallback(async () => {
        if (!weekStart) return;

        try {
            setLoading(true);
            setError(null);

            const response = await mealPlanService.getWeeklyPlan(
                weekStart
            );

            setMealPlan(response.mealPlan || null);

        } catch (err) {
            setError(getErrorMessage(err));
            setMealPlan(null);

        } finally {
            setLoading(false);
        }
    }, [weekStart]);

    // Automatically fetch plan when week changes
    useEffect(() => {
        fetchPlan();
    }, [fetchPlan]);

    // Create a weekly plan
    const createPlan = async () => {
        try {
            setActionLoading(true);
            setError(null);

            const response = await mealPlanService.createWeeklyPlan(
                weekStart
            );

            setMealPlan(response.mealPlan);

            return response.mealPlan;

        } catch (err) {
            setError(getErrorMessage(err));
            return null;

        } finally {
            setActionLoading(false);
        }
    };

    // Add a meal
    const addMeal = async (mealData) => {
        if (!mealPlan?._id) {
            setError("Please create a weekly meal plan first.");
            return null;
        }

        try {
            setActionLoading(true);
            setError(null);

            const response = await mealPlanService.addMeal(
                mealPlan._id,
                mealData
            );

            setMealPlan(response.mealPlan);

            return response.mealPlan;

        } catch (err) {
            setError(getErrorMessage(err));
            return null;

        } finally {
            setActionLoading(false);
        }
    };

    // Update an existing meal
    const updateMeal = async (mealId, mealData) => {
        if (!mealPlan?._id) {
            setError("Weekly meal plan not found.");
            return null;
        }

        try {
            setActionLoading(true);
            setError(null);

            const response = await mealPlanService.updateMeal(
                mealPlan._id,
                mealId,
                mealData
            );

            setMealPlan(response.mealPlan);

            return response.mealPlan;

        } catch (err) {
            setError(getErrorMessage(err));
            return null;

        } finally {
            setActionLoading(false);
        }
    };

    // Delete a meal
    const deleteMeal = async (mealId) => {
        if (!mealPlan?._id) {
            setError("Weekly meal plan not found.");
            return null;
        }

        try {
            setActionLoading(true);
            setError(null);

            const response = await mealPlanService.deleteMeal(
                mealPlan._id,
                mealId
            );

            setMealPlan(response.mealPlan);

            return response.mealPlan;

        } catch (err) {
            setError(getErrorMessage(err));
            return null;

        } finally {
            setActionLoading(false);
        }
    };

    return {
        mealPlan,
        meals: mealPlan?.meals || [],
        loading,
        actionLoading,
        error,
        fetchPlan,
        createPlan,
        addMeal,
        updateMeal,
        deleteMeal
    };
};

export default useMealPlan;
