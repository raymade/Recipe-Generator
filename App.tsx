import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { IngredientInput } from './components/IngredientInput';
import { RecipeCard } from './components/RecipeCard';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorMessage } from './components/ErrorMessage';
import { generateRecipes } from './services/geminiService';
import { 
  getSavedRecipes, saveRecipe, removeRecipe, 
  getFavoriteRecipes, saveFavoriteRecipe, removeFavoriteRecipe,
  getUserRatings, saveUserRating
} from './services/storageService';
import type { Recipe } from './types';

const App: React.FC = () => {
  const [ingredients, setIngredients] = useState<string[]>(['Tomatoes', 'Onion', 'Garlic']);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
  const [favoriteRecipes, setFavoriteRecipes] = useState<Recipe[]>([]);
  const [userRatings, setUserRatings] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    setSavedRecipes(getSavedRecipes());
    setFavoriteRecipes(getFavoriteRecipes());
    setUserRatings(getUserRatings());
  }, []);

  const allCategories = useMemo(() => {
    const allGeneratedRecipes = [...recipes, ...savedRecipes, ...favoriteRecipes];
    const uniqueCategories = new Set(allGeneratedRecipes.map(r => r.category).filter(Boolean));
    return ['All', ...Array.from(uniqueCategories)];
  }, [recipes, savedRecipes, favoriteRecipes]);

  const handleGenerateRecipes = useCallback(async () => {
    if (ingredients.length === 0) {
      setError('Please add at least one ingredient.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setRecipes([]);
    setSelectedCategory('All');
    setSearchQuery('');

    try {
      const generatedRecipes = await generateRecipes(ingredients);
      setRecipes(generatedRecipes);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred. Please check your API key and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [ingredients]);
  
  const handleAddIngredient = (ingredient: string) => {
    if (ingredient && !ingredients.includes(ingredient)) {
      setIngredients(prev => [...prev, ingredient]);
    }
  };

  const handleRemoveIngredient = (ingredientToRemove: string) => {
    setIngredients(prev => prev.filter(ing => ing !== ingredientToRemove));
  };

  const handleSaveRecipe = (recipeToSave: Recipe) => {
    saveRecipe(recipeToSave);
    setSavedRecipes(getSavedRecipes());
  };

  const handleRemoveSavedRecipe = (recipeNameToRemove: string) => {
    removeRecipe(recipeNameToRemove);
    setSavedRecipes(getSavedRecipes());
  };

  const isRecipeSaved = (recipeName: string) => {
    return savedRecipes.some(r => r.recipeName === recipeName);
  };
  
  const handleToggleFavorite = (recipeToToggle: Recipe) => {
    if (isRecipeFavorite(recipeToToggle.recipeName)) {
      removeFavoriteRecipe(recipeToToggle.recipeName);
    } else {
      saveFavoriteRecipe(recipeToToggle);
    }
    setFavoriteRecipes(getFavoriteRecipes());
  };
  
  const isRecipeFavorite = (recipeName: string) => {
    return favoriteRecipes.some(r => r.recipeName === recipeName);
  };

  const handleRateRecipe = (recipeName: string, rating: number) => {
    saveUserRating(recipeName, rating);
    setUserRatings(getUserRatings());
  };

  const handleExportRecipes = useCallback(() => {
    if (savedRecipes.length === 0 && favoriteRecipes.length === 0) {
      return;
    }

    const dataToExport = {
      savedRecipes,
      favoriteRecipes,
    };

    const jsonString = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;

    const date = new Date();
    const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    link.download = `recipes-export-${dateString}.json`;

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [savedRecipes, favoriteRecipes]);

  const filterRecipes = useCallback((recipesToFilter: Recipe[]) => {
    return recipesToFilter.filter(recipe => {
        const matchesCategory = selectedCategory === 'All' || recipe.category === selectedCategory;
        if (!matchesCategory) return false;

        const query = searchQuery.toLowerCase().trim();
        if (!query) return true; 

        const matchesSearch =
            recipe.recipeName.toLowerCase().includes(query) ||
            recipe.description.toLowerCase().includes(query) ||
            (recipe.category && recipe.category.toLowerCase().includes(query)) ||
            (recipe.source && recipe.source.toLowerCase().includes(query));

        return matchesSearch;
    });
  }, [selectedCategory, searchQuery]);


  const filteredGeneratedRecipes = useMemo(() => filterRecipes(recipes), [recipes, filterRecipes]);
  const filteredSavedRecipes = useMemo(() => filterRecipes(savedRecipes), [savedRecipes, filterRecipes]);
  const filteredFavoriteRecipes = useMemo(() => filterRecipes(favoriteRecipes), [favoriteRecipes, filterRecipes]);
  
  const hasAnyRecipes = recipes.length > 0 || savedRecipes.length > 0 || favoriteRecipes.length > 0;
  const hasNoFilteredResults = filteredGeneratedRecipes.length === 0 && filteredSavedRecipes.length === 0 && filteredFavoriteRecipes.length === 0;


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
      <main className="container mx-auto px-4 py-8 md:py-12">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
            Recipe Generator
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Enter your ingredients and let AI craft delicious recipes for you.
          </p>
        </header>

        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
          <IngredientInput 
            ingredients={ingredients}
            onAddIngredient={handleAddIngredient}
            onRemoveIngredient={handleRemoveIngredient}
          />
          <button
            onClick={handleGenerateRecipes}
            disabled={isLoading || ingredients.length === 0}
            className="w-full mt-4 flex justify-center items-center gap-2 bg-green-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-600 focus:outline-none focus:ring-4 focus:ring-green-300 dark:focus:ring-green-800 transition-all duration-300 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <LoadingSpinner />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V7.618a1 1 0 011.447-.894L9 9m0 11l6-3m-6 3V9m6 8l5.447 2.724A1 1 0 0021 16.382V7.618a1 1 0 00-.553-.894L15 4m-6 5l6-3m-6 5l6 8" /></svg>
                <span>Generate Recipes</span>
              </>
            )}
          </button>
        </div>

        {error && <ErrorMessage message={error} />}

        {hasAnyRecipes && (
          <div className="max-w-4xl mx-auto mt-10">
            <div className="max-w-md mx-auto">
              <label htmlFor="recipe-search" className="sr-only">Search Recipes</label>
              <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                      </svg>
                  </div>
                  <input
                      id="recipe-search"
                      name="search"
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-300 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      placeholder="Search by name, cuisine, etc."
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                  />
              </div>
            </div>
            {allCategories.length > 1 && (
              <div className="flex justify-center flex-wrap gap-2 mt-4">
                  {allCategories.map(category => (
                      <button
                          key={category}
                          onClick={() => setSelectedCategory(category)}
                          className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                              selectedCategory === category
                              ? 'bg-green-500 text-white shadow'
                              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                          }`}
                      >
                          {category}
                      </button>
                  ))}
              </div>
            )}
            {(savedRecipes.length > 0 || favoriteRecipes.length > 0) && (
                <div className="text-center mt-6">
                    <button
                        onClick={handleExportRecipes}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-900"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        <span>Export Recipes</span>
                    </button>
                </div>
            )}
          </div>
        )}
        
        {filteredFavoriteRecipes.length > 0 && (
          <div className="mt-12">
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-700 dark:text-gray-300">My Favorite Recipes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredFavoriteRecipes.map((recipe) => (
                <RecipeCard
                  key={`fav-${recipe.recipeName}`}
                  recipe={recipe}
                  onRemove={isRecipeSaved(recipe.recipeName) ? handleRemoveSavedRecipe : undefined}
                  onSave={!isRecipeSaved(recipe.recipeName) ? handleSaveRecipe : undefined}
                  isSaved={isRecipeSaved(recipe.recipeName)}
                  isFavorite={isRecipeFavorite(recipe.recipeName)}
                  onToggleFavorite={handleToggleFavorite}
                  userRating={userRatings[recipe.recipeName]}
                  onRate={handleRateRecipe}
                />
              ))}
            </div>
          </div>
        )}

        {filteredSavedRecipes.length > 0 && (
          <div className="mt-12">
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-700 dark:text-gray-300">My Saved Recipes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredSavedRecipes.map((recipe) => (
                <RecipeCard
                  key={`saved-${recipe.recipeName}`}
                  recipe={recipe}
                  onRemove={handleRemoveSavedRecipe}
                  isFavorite={isRecipeFavorite(recipe.recipeName)}
                  onToggleFavorite={handleToggleFavorite}
                  userRating={userRatings[recipe.recipeName]}
                  onRate={handleRateRecipe}
                />
              ))}
            </div>
          </div>
        )}

        {filteredGeneratedRecipes.length > 0 && (
          <div className="mt-12">
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-700 dark:text-gray-300">Your Culinary Creations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredGeneratedRecipes.map((recipe, index) => (
                <RecipeCard 
                  key={index} 
                  recipe={recipe} 
                  onSave={handleSaveRecipe}
                  isSaved={isRecipeSaved(recipe.recipeName)}
                  isFavorite={isRecipeFavorite(recipe.recipeName)}
                  onToggleFavorite={handleToggleFavorite}
                  userRating={userRatings[recipe.recipeName]}
                  onRate={handleRateRecipe}
                />
              ))}
            </div>
          </div>
        )}

        {!isLoading && hasAnyRecipes && hasNoFilteredResults && (
            <div className="text-center mt-12 py-10">
              <h3 className="text-2xl font-semibold text-gray-600 dark:text-gray-400">No Recipes Found</h3>
              <p className="mt-2 text-gray-500 dark:text-gray-500">
                Try adjusting your search or category filters.
              </p>
            </div>
        )}

      </main>
    </div>
  );
};

export default App;
