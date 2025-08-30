
export interface Ingredient {
  name: string;
  calories: number;
}

export interface CalorieResponse {
  foodName: string;
  totalCalories: number;
  reasoning: string;
  ingredients: Ingredient[];
}
