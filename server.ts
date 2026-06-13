import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini AI client to prevent crash if key is missing on start
let aiInstance: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Please add it via the Settings > Secrets configuration.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiInstance;
}

// API endpoint to generate meal plan with Gemini
app.post("/api/generate-plan", async (req, res) => {
  try {
    const {
      budget,
      peopleCount,
      dietPreference,
      cookingSkill,
      timeAvailable,
      ingredientsAtHome,
    } = req.body;

    // Direct input validations
    const dailyBudget = Number(budget);
    const count = Number(peopleCount);
    const time = Number(timeAvailable);

    if (isNaN(dailyBudget) || dailyBudget <= 0) {
      res.status(400).json({ error: "Please enter a valid budget greater than 0." });
      return;
    }
    if (isNaN(count) || count <= 0) {
      res.status(400).json({ error: "Please enter a valid number of people greater than 0." });
      return;
    }
    if (isNaN(time) || time <= 0) {
      res.status(400).json({ error: "Please enter a valid time available for cooking." });
      return;
    }

    const ai = getGenAI();

    // Construct precise prompt prioritizing realistic Indian options & affordability
    const prompt = `You are "CookPilot AI", a highly experienced Indian culinary expert, chef, and cost-conscious meal planner.
Generate a highly personalized daily meal plan (Breakfast, Lunch, Dinner) of realistic Indian meals for:
- Number of people: ${count}
- Dietary preference: ${dietPreference}
- Cooking skill level: ${cookingSkill}
- Time available for cooking today: ${time} minutes
- Daily budget for purchasing food: INR ${dailyBudget}

Ingredients already available at home (prioritize and use to prevent food waste and save budget):
${ingredientsAtHome ? ingredientsAtHome.trim() : "None listed. Assume basic pantry staples like salt, sugar, water, oil, and standard spices are available."}

Requirements:
1. Provide realistic Indian meals designed to strictly respect or optimize for the daily budget of INR ${dailyBudget} for ${count} people. The meals must be highly practical, authentic, and common in Indian households (e.g., Poha, Upma, Idli, Dal Rice, Roti with Sabzi, Khichdi, Chole Roti, etc.).
2. Prioritize suggestions that utilize the ingredients already available at home to minimize waste and fit the budget. List reuse ingredients under 'reuseIngredientsFromHome'.
3. Formulate a consolidated grocery list for all required items to prepare these meals. For each item in the grocery list:
   - status must be 'available' if the item is already present at home based on user inputs.
   - status must be 'buy' if it is not present at home and must be purchased.
   - Provide an estimated realistic price in INR for the portions/quantities needed for ${count} people.
4. Calculate the total estimated cost of all items marked with 'buy' on the grocery list in INR.
5. Provide detailed handy "ingredientSubstitutions" indicating clever workarounds if some ingredients are unavailable.
6. Write a friendly "budgetFeasibility" analysis comparing the total estimated cost of required groceries with the user's budget.
7. Fill the "wasteReductionTips" with 2-3 specific recommendations on how to use their existing items or store leftovers.
8. Fill the "generalCookingTips" with 2-3 expert prep or cooking secrets suited for their cooking skill level (${cookingSkill}) and time limit (${time} mins).

IMPORTANT: Return all costs, prices, and totals as numeric values. Ensure Indian rupee valuations are realistic (e.g. standard vegetable portions, milk, grains, pulses priced appropriately).`;

    // Execute content generation using gemini-3.5-flash with responseSchema
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            meals: {
              type: Type.OBJECT,
              properties: {
                breakfast: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Classic Indian Breakfast Name" },
                    ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                    estCostINR: { type: Type.NUMBER, description: "Estimated local cost of ingredients used in INR" },
                    instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    prepTimeMin: { type: Type.NUMBER, description: "Prep and cooking time in minutes" },
                    reuseIngredientsFromHome: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of items used from user's kitchen list" }
                  },
                  required: ["name", "ingredients", "estCostINR", "instructions", "prepTimeMin", "reuseIngredientsFromHome"]
                },
                lunch: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Classic Indian Lunch Name" },
                    ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                    estCostINR: { type: Type.NUMBER, description: "Estimated local cost of ingredients used in INR" },
                    instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    prepTimeMin: { type: Type.NUMBER, description: "Prep and cooking time in minutes" },
                    reuseIngredientsFromHome: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of items used from user's kitchen list" }
                  },
                  required: ["name", "ingredients", "estCostINR", "instructions", "prepTimeMin", "reuseIngredientsFromHome"]
                },
                dinner: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Classic Indian Dinner Name" },
                    ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                    estCostINR: { type: Type.NUMBER, description: "Estimated local cost of ingredients used in INR" },
                    instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    prepTimeMin: { type: Type.NUMBER, description: "Prep and cooking time in minutes" },
                    reuseIngredientsFromHome: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of items used from user's kitchen list" }
                  },
                  required: ["name", "ingredients", "estCostINR", "instructions", "prepTimeMin", "reuseIngredientsFromHome"]
                }
              },
              required: ["breakfast", "lunch", "dinner"]
            },
            groceryList: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  itemName: { type: Type.STRING },
                  estPriceINR: { type: Type.NUMBER, description: "Estimated price in INR for the item portion" },
                  neededQuantity: { type: Type.STRING, description: "Spec, e.g. 250g, 1 litre, 2 units" },
                  status: { type: Type.STRING, description: "Either 'buy' or 'available'" }
                },
                required: ["itemName", "estPriceINR", "neededQuantity", "status"]
              }
            },
            ingredientSubstitutions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING, description: "Ingredient that might be difficult to buy or unavailable" },
                  substitute: { type: Type.STRING, description: "Clever replacement ingredient" },
                  reason: { type: Type.STRING, description: "Why it works or fits the context/budget" }
                },
                required: ["original", "substitute", "reason"]
              }
            },
            estimatedTotalCostINR: { type: Type.NUMBER, description: "Total INR cost for all items with status 'buy'" },
            budgetFeasibility: {
              type: Type.OBJECT,
              properties: {
                isFeasible: { type: Type.BOOLEAN, description: "Whether the total shopping cost is within the user's budget" },
                comparisonMessage: { type: Type.STRING, description: "A summary comparison message like 'Within Budget' or 'Requires an extra INR 50'" },
                details: { type: Type.STRING, description: "Budget health detail analysis" }
              },
              required: ["isFeasible", "comparisonMessage", "details"]
            },
            wasteReductionTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 tips to prevent food waste and reuse existing ingredients"
            },
            generalCookingTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 tips tailored to their Indian cooking style and preferences"
            }
          },
          required: [
            "meals",
            "groceryList",
            "ingredientSubstitutions",
            "estimatedTotalCostINR",
            "budgetFeasibility",
            "wasteReductionTips",
            "generalCookingTips"
          ]
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Meal planning API error:", error);
    res.status(500).json({
      error: error.message || "An unexpected error occurred while generating your Indian meal plan.",
    });
  }
});

// Configure Vite or Static Asset delivery
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CookPilot AI Server is booting on port ${PORT}`);
  });
}

startServer();
