import React, { useState, useEffect } from 'react';
import type { Recipe } from '../types';
import { generateRecipeImage } from '../services/imageService';
import { UserRating } from './UserRating';

interface RecipeCardProps {
  recipe: Recipe;
  onSave?: (recipe: Recipe) => void;
  onRemove?: (recipeName: string) => void;
  isSaved?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: (recipe: Recipe) => void;
  userRating?: number;
  onRate?: (recipeName: string, rating: number) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onSave, onRemove, isSaved, isFavorite, onToggleFavorite, userRating, onRate }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const createImage = async () => {
      setIsImageLoading(true);
      try {
        const prompt = `A delicious, professional food photography shot of "${recipe.recipeName}". ${recipe.description}. High quality, vibrant, and appetizing.`;
        const generatedImageUrl = await generateRecipeImage(prompt);
        if (isMounted) {
          setImageUrl(generatedImageUrl);
        }
      } catch (error) {
        console.error(`Failed to generate image for ${recipe.recipeName}:`, error);
        if (isMounted) {
          setImageUrl(null); // Set to null to show fallback
        }
      } finally {
        if (isMounted) {
          setIsImageLoading(false);
        }
      }
    };

    createImage();

    return () => {
      isMounted = false;
    };
  }, [recipe.recipeName, recipe.description]);

  const difficultyColors: { [key: string]: string } = {
    Easy: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    Hard: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  };

  const difficultyColor = difficultyColors[recipe.difficulty] || 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="h-48 bg-gray-200 dark:bg-gray-700 flex items-center justify-center relative">
        {onToggleFavorite && (
            <button
              onClick={() => onToggleFavorite(recipe)}
              className="absolute top-2 right-2 z-10 p-2 rounded-full bg-white/70 dark:bg-black/50 hover:bg-white dark:hover:bg-black/70 transition-colors"
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${isFavorite ? 'text-red-500' : 'text-gray-500'}`} fill={isFavorite ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={isFavorite ? 0 : 2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          )}
        {isImageLoading ? (
          <div className="w-full h-full flex items-center justify-center bg-gray-300 dark:bg-gray-600 animate-pulse">
            <svg className="w-10 h-10 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" /></svg>
          </div>
        ) : imageUrl ? (
          <img src={imageUrl} alt={recipe.recipeName} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span className="text-sm mt-2">Image not available</span>
          </div>
        )}
      </div>
      <div className="p-6 flex-grow">
        <div className="flex justify-between items-start mb-2 gap-2">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white flex-1">{recipe.recipeName}</h3>
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              {recipe.category && (
                  <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full dark:bg-blue-900 dark:text-blue-300 whitespace-nowrap">{recipe.category}</span>
              )}
              {recipe.difficulty && (
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${difficultyColor}`}>
                    {recipe.difficulty}
                  </span>
              )}
              {recipe.cookingTime && (
                  <span className="flex items-center gap-1 bg-gray-100 text-gray-800 text-xs font-semibold px-2.5 py-0.5 rounded-full dark:bg-gray-600 dark:text-gray-200 whitespace-nowrap">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {recipe.cookingTime}
                  </span>
              )}
            </div>
        </div>
        <p className="text-gray-600 dark:text-gray-400 mb-4">{recipe.description}</p>

        {recipe.source && (
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 <span className="italic">Source: {recipe.source}</span>
            </div>
        )}
        
        {recipe.rating > 0 && (
          <div className="mb-4">
            <h4 className="font-semibold text-md text-gray-700 dark:text-gray-300 mb-1">AI Rating</h4>
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <svg
                  key={i}
                  className={`w-5 h-5 ${i < recipe.rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-500'}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
              <span className="ml-2 text-sm font-medium text-gray-500 dark:text-gray-400">{recipe.rating} / 5</span>
            </div>
          </div>
        )}

        {onRate && (
            <div className="mb-4">
              <h4 className="font-semibold text-md text-gray-700 dark:text-gray-300 mb-1">Your Rating</h4>
              <UserRating
                rating={userRating || 0}
                onRate={(newRating) => onRate(recipe.recipeName, newRating)}
              />
            </div>
        )}

        {recipe.nutrition && Object.keys(recipe.nutrition).length > 0 && (
          <div className="mb-4">
            <h4 className="font-semibold text-md text-gray-700 dark:text-gray-300 mb-2">Nutrition Facts (per serving)</h4>
            <div className="flex flex-wrap gap-2">
              {recipe.nutrition.calories && (
                <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg text-center flex-grow">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Calories</p>
                  <p className="font-bold text-sm text-gray-800 dark:text-gray-200">{recipe.nutrition.calories}</p>
                </div>
              )}
              {recipe.nutrition.protein && (
                <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg text-center flex-grow">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Protein</p>
                  <p className="font-bold text-sm text-gray-800 dark:text-gray-200">{recipe.nutrition.protein}</p>
                </div>
              )}
              {recipe.nutrition.carbs && (
                <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg text-center flex-grow">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Carbs</p>
                  <p className="font-bold text-sm text-gray-800 dark:text-gray-200">{recipe.nutrition.carbs}</p>
                </div>
              )}
              {recipe.nutrition.fat && (
                <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg text-center flex-grow">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Fat</p>
                  <p className="font-bold text-sm text-gray-800 dark:text-gray-200">{recipe.nutrition.fat}</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mb-4">
          <h4 className="font-semibold text-lg text-gray-700 dark:text-gray-300 mb-2 border-b border-gray-200 dark:border-gray-600 pb-1">Ingredients</h4>
          <ul className="list-disc list-inside space-y-1 text-gray-600 dark:text-gray-400">
            {recipe.ingredients.map((ingredient, index) => (
              <li key={index}>{ingredient}</li>
            ))}
          </ul>
        </div>
        
        <div>
          <h4 className="font-semibold text-lg text-gray-700 dark:text-gray-300 mb-2 border-b border-gray-200 dark:border-gray-600 pb-1">Instructions</h4>
          <ol className="list-decimal list-inside space-y-2 text-gray-600 dark:text-gray-400">
            {recipe.instructions.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
      {(onSave || onRemove) && (
        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-700">
          {onSave && !isSaved && (
            <button
              onClick={() => onSave(recipe)}
              className="w-full flex justify-center items-center gap-2 bg-green-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-600 focus:outline-none focus:ring-4 focus:ring-green-300 dark:focus:ring-green-800 transition-all duration-300"
              aria-label={`Save recipe ${recipe.recipeName}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
              <span>Save Recipe</span>
            </button>
          )}
          {onRemove && (
             <button
              onClick={() => onRemove(recipe.recipeName)}
              className="w-full flex justify-center items-center gap-2 bg-red-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-300 dark:focus:ring-red-800 transition-all duration-300"
              aria-label={`Remove recipe ${recipe.recipeName}`}
            >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              <span>Remove Recipe</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};