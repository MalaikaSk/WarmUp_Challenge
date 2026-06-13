import { UserPreferences, MealPlanResponse } from "./types";

export const COMMON_INDIAN_STAPLES = [
  "Onions",
  "Tomatoes",
  "Potatoes",
  "Ginger-Garlic Paste",
  "Green Chillies",
  "Rice",
  "Atta (Wheat Flour)",
  "Toor Dal",
  "Mustard Oil/Ghee",
  "Milk",
  "Curd (Dahi)",
  "Eggs",
  "Paneer",
  "Turmeric & Chilli Powder",
  "Coriander Leaves"
];

export interface KitchenPreset {
  name: string;
  description: string;
  preferences: UserPreferences;
}

export const KITCHEN_PRESETS: KitchenPreset[] = [
  {
    name: "Quick Bachelor Pantry 🧑‍🎓",
    description: "Simple inputs for students or busy single professionals with minimal ingredients.",
    preferences: {
      budget: 250,
      peopleCount: 1,
      dietPreference: "Vegetarian",
      cookingSkill: "Beginner",
      timeAvailable: 35,
      ingredientsAtHome: "Rice, Potatoes, Turmeric Powder, Mustard Oil, Onions"
    }
  },
  {
    name: "Indian Family Feast 🏠",
    description: "Multi-person meal plan focusing on standard home-cooked family favorites.",
    preferences: {
      budget: 600,
      peopleCount: 4,
      dietPreference: "Non-Vegetarian",
      cookingSkill: "Intermediate",
      timeAvailable: 60,
      ingredientsAtHome: "Atta, Tomatoes, Onions, Coriander Leaves, Ginger-Garlic Paste, Eggs, Curd"
    }
  },
  {
    name: "Budget Conscious Vegan 🌱",
    description: "Dairy-free plant-based plan maximizing lentils, chickpeas, and fresh greens.",
    preferences: {
      budget: 150,
      peopleCount: 2,
      dietPreference: "Vegan",
      cookingSkill: "Advanced",
      timeAvailable: 45,
      ingredientsAtHome: "Toor Dal, Mustard Oil, Green Chillies, Onions, Lemon"
    }
  }
];

export const INITIAL_WELCOME_PLAN: MealPlanResponse = {
  meals: {
    breakfast: {
      name: "Jeera Aloo Roti & Chai",
      ingredients: ["Atta (Wheat Flour)", "Potatoes", "Jeera (Cumin Seeds)", "Turmeric Powder", "Oil", "Salt"],
      estCostINR: 40,
      instructions: [
        "Knead the wheat flour with water and salt to form a smooth dough, then roll out thin rotis.",
        "Boil and dice potatoes.",
        "Heat oil in a pan, sputter cumin seeds, and add diced potatoes, turmeric, salt, and green chillies.",
        "Stir fry with love on medium heat for 10 minutes until golden brown.",
        "Serve hot rotis alongside the spice-kissed cumin potatoes."
      ],
      prepTimeMin: 20,
      reuseIngredientsFromHome: ["Rice", "Potatoes", "Atta (Wheat Flour)", "Onions", "Turmeric Powder"]
    },
    lunch: {
      name: "Comforting Dal-Khichdi with Onion Kachumber",
      ingredients: ["Rice", "Toor Dal", "Ghee", "Turmeric", "Cumin", "Onions", "Lemon juice", "Salt"],
      estCostINR: 50,
      instructions: [
        "Wash and soak 1/2 cup rice and 1/2 cup Toor Dal together for 15 minutes.",
        "Pressure cook with salt, turmeric, and 3 cups of water for 3 whistles.",
        "Prepare tempering: Heat ghee in a pan, add cumin seeds, chopped onions, and sauté until golden.",
        "Pour the tempering over the dal-khichdi. Mix gently.",
        "Toss diced onions with salt and fresh lemon juice to make a simple salad, serving it alongside."
      ],
      prepTimeMin: 25,
      reuseIngredientsFromHome: ["Rice", "Toor Dal", "Onions", "Ghee", "Turmeric"]
    },
    dinner: {
      name: "Simple Onion Potato Bhurji with Roti",
      ingredients: ["Atta (Wheat Flour)", "Onions", "Potatoes", "Green Chillies", "Salt", "Coriander Powder"],
      estCostINR: 35,
      instructions: [
        "Prepare fresh, soft rotis from Kneaded Atta.",
        "Finely chop onions and potatoes into tiny cubes.",
        "Sauté onions and green chillies in 1 tbsp oil until translucent.",
        "Add potato cubes, salt, cover and cook on low heat until soft (approx 12 mins).",
        "Garnish with a dash of coriander powder and serve steam-ready styled with crisp rotis."
      ],
      prepTimeMin: 20,
      reuseIngredientsFromHome: ["Atta (Wheat Flour)", "Onions", "Potatoes"]
    }
  },
  groceryList: [
    { itemName: "Atta (Wheat Flour)", estPriceINR: 12, neededQuantity: "350g", status: "available" },
    { itemName: "Rice", estPriceINR: 15, neededQuantity: "200g", status: "available" },
    { itemName: "Toor Dal", estPriceINR: 18, neededQuantity: "150g", status: "available" },
    { itemName: "Potatoes", estPriceINR: 20, neededQuantity: "500g", status: "available" },
    { itemName: "Onions", estPriceINR: 10, neededQuantity: "300g", status: "available" },
    { itemName: "Cumin / Mustard Seeds", estPriceINR: 8, neededQuantity: "2 tbsp", status: "buy" },
    { itemName: "Ghee / Oil Split", estPriceINR: 30, neededQuantity: "100ml", status: "buy" },
    { itemName: "Green Chillies & Lemon", estPriceINR: 12, neededQuantity: "100g", status: "buy" }
  ],
  ingredientSubstitutions: [
    { original: "Ghee", substitute: "Mustard Oil or Vegetable Oil", reason: "Saves up to 25 INR per meal and is completely vegan-friendly." },
    { original: "Toor Dal", substitute: "Moong Dal or Masoor Dal", reason: "Similar cooking times, protein profiles, and fits within low-budget boundaries." }
  ],
  estimatedTotalCostINR: 50,
  budgetFeasibility: {
    isFeasible: true,
    comparisonMessage: "Comfortable Balance (INR 50 out of INR 250)",
    details: "Your planned meals require purchasing only 3 small items since you have major staple items available. You are super secure!"
  },
  wasteReductionTips: [
    "Always store onion roots in a ventilated workspace to avoid premature rot.",
    "Utilize potato peels as high-fiber baked chips, or compost them to reinforce local gardens.",
    "Save leftover cooked rice to fry the next morning with leftover curry for a quick, eco-friendly breakfast."
  ],
  generalCookingTips: [
    "For absolute beginner cooks: always heat your cooking oil till tiny shimmer ripples appear before adding cumin or mustard seeds.",
    "Add a pinch of salt to onion sautéing to draw out moisture and brown them twice as fast."
  ]
};
