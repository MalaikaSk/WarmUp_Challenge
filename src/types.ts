export interface MealDetail {
  name: string;
  ingredients: string[];
  estCostINR: number;
  instructions: string[];
  prepTimeMin: number;
  reuseIngredientsFromHome: string[];
}

export interface MealPlan {
  breakfast: MealDetail;
  lunch: MealDetail;
  dinner: MealDetail;
}

export interface GroceryItem {
  itemName: string;
  estPriceINR: number;
  neededQuantity: string;
  status: "buy" | "available";
  checked?: boolean; // client-side toggle
}

export interface IngredientSubstitution {
  original: string;
  substitute: string;
  reason: string;
}

export interface BudgetFeasibility {
  isFeasible: boolean;
  comparisonMessage: string;
  details: string;
}

export interface MealPlanResponse {
  meals: MealPlan;
  groceryList: GroceryItem[];
  ingredientSubstitutions: IngredientSubstitution[];
  estimatedTotalCostINR: number;
  budgetFeasibility: BudgetFeasibility;
  wasteReductionTips: string[];
  generalCookingTips: string[];
}

export interface UserPreferences {
  budget: number;
  peopleCount: number;
  dietPreference: "Vegetarian" | "Non-Vegetarian" | "Vegan";
  cookingSkill: "Beginner" | "Intermediate" | "Advanced";
  timeAvailable: number;
  ingredientsAtHome: string;
}
