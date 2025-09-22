export interface Nutrition {
  calories?: string;
  protein?: string;
  carbs?: string;
  fat?: string;
}

export interface Recipe {
  recipeName: string;
  description: string;
  category: string;
  difficulty: string;
  rating: number;
  cookingTime: string;
  ingredients: string[];
  instructions: string[];
  source?: string;
  nutrition?: Nutrition;
}