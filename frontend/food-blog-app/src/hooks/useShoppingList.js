
import { useState, useEffect, useCallback } from "react";
import shoppingListService from "../services/shoppingListService";

const getErrorMessage = (error) => {
    return (
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Something went wrong. Please try again."
    );
};

const useShoppingList = (weekStart) => {
    const [shoppingList, setShoppingList] = useState(null);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch weekly shopping list
    const fetchList = useCallback(async () => {
        if (!weekStart) return;

        try {
            setLoading(true);
            setError(null);

            const response =
                await shoppingListService.getWeeklyShoppingList(
                    weekStart
                );

            setShoppingList(response.shoppingList || null);

        } catch (err) {
            setError(getErrorMessage(err));
            setShoppingList(null);

        } finally {
            setLoading(false);
        }
    }, [weekStart]);

    // Automatically fetch when selected week changes
    useEffect(() => {
        fetchList();
    }, [fetchList]);

    // Create weekly shopping list
    const createList = async () => {
        try {
            setActionLoading(true);
            setError(null);

            const response =
                await shoppingListService.createWeeklyShoppingList(
                    weekStart
                );

            setShoppingList(response.shoppingList);

            return response.shoppingList;

        } catch (err) {
            setError(getErrorMessage(err));
            return null;

        } finally {
            setActionLoading(false);
        }
    };

    // Add grocery item
    const addItem = async (itemData) => {
        if (!shoppingList?._id) {
            setError("Please create a shopping list first.");
            return null;
        }

        try {
            setActionLoading(true);
            setError(null);

            const response = await shoppingListService.addItem(
                shoppingList._id,
                itemData
            );

            setShoppingList(response.shoppingList);

            return response.shoppingList;

        } catch (err) {
            setError(getErrorMessage(err));
            return null;

        } finally {
            setActionLoading(false);
        }
    };

    // Update grocery item
    const updateItem = async (itemId, itemData) => {
        if (!shoppingList?._id) {
            setError("Shopping list not found.");
            return null;
        }

        try {
            setActionLoading(true);
            setError(null);

            const response = await shoppingListService.updateItem(
                shoppingList._id,
                itemId,
                itemData
            );

            setShoppingList(response.shoppingList);

            return response.shoppingList;

        } catch (err) {
            setError(getErrorMessage(err));
            return null;

        } finally {
            setActionLoading(false);
        }
    };

    // Toggle purchased status
    const toggleItem = async (itemId) => {
        if (!shoppingList?._id) {
            setError("Shopping list not found.");
            return null;
        }

        try {
            setActionLoading(true);
            setError(null);

            const response = await shoppingListService.toggleItem(
                shoppingList._id,
                itemId
            );

            setShoppingList(response.shoppingList);

            return response.shoppingList;

        } catch (err) {
            setError(getErrorMessage(err));
            return null;

        } finally {
            setActionLoading(false);
        }
    };

    // Delete individual grocery item
    const deleteItem = async (itemId) => {
        if (!shoppingList?._id) {
            setError("Shopping list not found.");
            return null;
        }

        try {
            setActionLoading(true);
            setError(null);

            const response = await shoppingListService.deleteItem(
                shoppingList._id,
                itemId
            );

            setShoppingList(response.shoppingList);

            return response.shoppingList;

        } catch (err) {
            setError(getErrorMessage(err));
            return null;

        } finally {
            setActionLoading(false);
        }
    };

    // Clear all purchased items
    const clearPurchasedItems = async () => {
        if (!shoppingList?._id) {
            setError("Shopping list not found.");
            return null;
        }

        try {
            setActionLoading(true);
            setError(null);

            const response =
                await shoppingListService.clearPurchasedItems(
                    shoppingList._id
                );

            setShoppingList(response.shoppingList);

            return response.shoppingList;

        } catch (err) {
            setError(getErrorMessage(err));
            return null;

        } finally {
            setActionLoading(false);
        }
    };

    // Derived shopping list statistics
    const items = shoppingList?.items || [];

    const purchasedItems = items.filter(
        (item) => item.isChecked
    );

    const pendingItems = items.filter(
        (item) => !item.isChecked
    );


// Generate grocery items from weekly meal plan recipes
const generateFromMealPlan = async () => {
    if (!shoppingList?._id) {
        setError("Please create a shopping list first.");
        return null;
    }

    try {
        setActionLoading(true);
        setError(null);

        const response =
            await shoppingListService.generateFromMealPlan(
                shoppingList._id
            );

        setShoppingList(response.shoppingList);

        return response;

    } catch (err) {
        setError(getErrorMessage(err));
        return null;

    } finally {
        setActionLoading(false);
    }
};


   return {
    shoppingList,
    items,
    purchasedItems,
    pendingItems,
    loading,
    actionLoading,
    error,

    fetchList,
    createList,
    addItem,
    updateItem,
    toggleItem,
    deleteItem,
    clearPurchasedItems,

    generateFromMealPlan
    };
};

export default useShoppingList;
