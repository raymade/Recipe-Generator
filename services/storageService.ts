import type { Recipe } from '../types';

const SAVED_STORAGE_KEY = 'gemini-saved-recipes';
const FAVORITE_STORAGE_KEY = 'gemini-favorite-recipes';
const USER_RATINGS_STORAGE_KEY = 'gemini-user-ratings';

/**
 * Retrieves saved recipes from localStorage.
 * @returns {Recipe[]} An array of saved recipes.
 */
export const getSavedRecipes = (): Recipe[] => {
  try {
    const savedRecipesJSON = localStorage.getItem(SAVED_STORAGE_KEY);
    if (savedRecipesJSON) {
      return JSON.parse(savedRecipesJSON);
    }
  } catch (error) {
    console.error("Failed to parse saved recipes from localStorage", error);
  }
  return [];
};

/**
 * Saves a recipe to localStorage if it's not already saved.
 * @param {Recipe} recipeToSave - The recipe object to save.
 */
export const saveRecipe = (recipeToSave: Recipe): void => {
  const savedRecipes = getSavedRecipes();
  const isAlreadySaved = savedRecipes.some(recipe => recipe.recipeName === recipeToSave.recipeName);

  if (!isAlreadySaved) {
    const updatedRecipes = [...savedRecipes, recipeToSave];
    localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(updatedRecipes));
  }
};

/**
 * Removes a recipe from localStorage by its name.
 * @param {string} recipeNameToRemove - The name of the recipe to remove.
 */
export const removeRecipe = (recipeNameToRemove: string): void => {
  const savedRecipes = getSavedRecipes();
  const updatedRecipes = savedRecipes.filter(recipe => recipe.recipeName !== recipeNameToRemove);
  localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(updatedRecipes));
};

/**
 * Retrieves favorite recipes from localStorage.
 * @returns {Recipe[]} An array of favorite recipes.
 */
export const getFavoriteRecipes = (): Recipe[] => {
  try {
    const favoriteRecipesJSON = localStorage.getItem(FAVORITE_STORAGE_KEY);
    if (favoriteRecipesJSON) {
      return JSON.parse(favoriteRecipesJSON);
    }
  } catch (error) {
    console.error("Failed to parse favorite recipes from localStorage", error);
  }
  return [];
};

/**
 * Saves a recipe to the favorites list in localStorage.
 * @param {Recipe} recipeToSave - The recipe object to save as a favorite.
 */
export const saveFavoriteRecipe = (recipeToSave: Recipe): void => {
  const favoriteRecipes = getFavoriteRecipes();
  const isAlreadyFavorite = favoriteRecipes.some(recipe => recipe.recipeName === recipeToSave.recipeName);

  if (!isAlreadyFavorite) {
    const updatedFavorites = [...favoriteRecipes, recipeToSave];
    localStorage.setItem(FAVORITE_STORAGE_KEY, JSON.stringify(updatedFavorites));
  }
};

/**
 * Removes a recipe from the favorites list in localStorage by its name.
 * @param {string} recipeNameToRemove - The name of the recipe to remove from favorites.
 */
export const removeFavoriteRecipe = (recipeNameToRemove: string): void => {
  const favoriteRecipes = getFavoriteRecipes();
  const updatedFavorites = favoriteRecipes.filter(recipe => recipe.recipeName !== recipeNameToRemove);
  localStorage.setItem(FAVORITE_STORAGE_KEY, JSON.stringify(updatedFavorites));
};

/**
 * Retrieves user ratings from localStorage.
 * @returns {Record<string, number>} A map of recipe names to their user rating.
 */
export const getUserRatings = (): Record<string, number> => {
  try {
    const userRatingsJSON = localStorage.getItem(USER_RATINGS_STORAGE_KEY);
    if (userRatingsJSON) {
      return JSON.parse(userRatingsJSON);
    }
  } catch (error) {
    console.error("Failed to parse user ratings from localStorage", error);
  }
  return {};
};

/**
 * Saves a user's rating for a specific recipe to localStorage.
 * @param {string} recipeName - The name of the recipe being rated.
 * @param {number} rating - The rating value (1-5).
 */
export const saveUserRating = (recipeName: string, rating: number): void => {
  const userRatings = getUserRatings();
  const updatedRatings = { ...userRatings, [recipeName]: rating };
  localStorage.setItem(USER_RATINGS_STORAGE_KEY, JSON.stringify(updatedRatings));
};