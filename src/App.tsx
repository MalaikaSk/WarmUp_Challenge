import { useState, useEffect, FormEvent, MouseEvent } from "react";
import { 
  ChefHat, 
  ShoppingBag, 
  IndianRupee, 
  Clock, 
  Sparkles, 
  Users, 
  Check, 
  Plus, 
  Trash2, 
  AlertCircle, 
  RotateCcw, 
  Flame, 
  Printer, 
  Bookmark, 
  HelpCircle, 
  Scale, 
  TrendingUp, 
  BookOpen, 
  ArrowRightLeft, 
  Eye
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { UserPreferences, MealPlanResponse, GroceryItem } from "./types";
import { KITCHEN_PRESETS, COMMON_INDIAN_STAPLES, INITIAL_WELCOME_PLAN } from "./presets";

export default function App() {
  // --- States ---
  const [preferences, setPreferences] = useState<UserPreferences>({
    budget: 350,
    peopleCount: 2,
    dietPreference: "Vegetarian",
    cookingSkill: "Intermediate",
    timeAvailable: 45,
    ingredientsAtHome: "Onions, Tomatoes, Potatoes, Turmeric Powder",
  });

  const [activeMealTab, setActiveMealTab] = useState<"breakfast" | "lunch" | "dinner">("breakfast");
  const [generatedPlan, setGeneratedPlan] = useState<MealPlanResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingTipIndex, setLoadingTipIndex] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  // Grocery items check status (persists client-side during the session)
  const [checkedGroceries, setCheckedGroceries] = useState<Record<string, boolean>>({});
  
  // Custom checklist states for cooking recipe step-by-step
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  // Grocery list filter
  const [groceryFilter, setGroceryFilter] = useState<"all" | "buy" | "available">("all");

  // History / Saved plans log
  const [savedPlans, setSavedPlans] = useState<{ id: string; timestamp: string; title: string; plan: MealPlanResponse }[]>([]);

  // Show presets info modal or prompt trigger
  const [activePresetIndex, setActivePresetIndex] = useState<number | null>(null);

  // Rotating tips on loading screen
  const loadingMessages = [
    "Chopping onions with precision... 🧅",
    "Sautéing the freshly minced ginger-garlic paste... 🧄",
    "Selecting regional spices to maximize rich flavors... 🌶️",
    "Calculating ingredient costs against local Indian market rates... 🪙",
    "Auditing your kitchen staples to eliminate waste... 🍃",
    "Formulating smart allergen and dietary substitutes... 🥛",
    "Garnishing with aromatic coriander leaves... 🌿",
    "Simmering perfect Indian curries with love... 🍲"
  ];

  // Rotate messages while loading
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (loading) {
      timer = setInterval(() => {
        setLoadingTipIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 3500);
    }
    return () => clearInterval(timer);
  }, [loading]);

  // Load saved plans on boot
  useEffect(() => {
    const saved = localStorage.getItem("cookpilot_saved_plans");
    if (saved) {
      try {
        setSavedPlans(JSON.parse(saved));
      } catch (err) {
        console.error("Error reading saved plans", err);
      }
    }
    
    // Set default welcome plan so the app doesn't show blank on load
    setGeneratedPlan(INITIAL_WELCOME_PLAN);
  }, []);

  // --- Actions ---
  const applyPreset = (preset: typeof KITCHEN_PRESETS[0]) => {
    setPreferences(preset.preferences);
    setSuccessMsg(`Applied preset: ${preset.name}!`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleStapleToggle = (item: string) => {
    const currentList = preferences.ingredientsAtHome
      .split(",")
      .map(i => i.trim())
      .filter(i => i !== "");
    
    let newList: string[];
    if (currentList.some(i => i.toLowerCase() === item.toLowerCase())) {
      newList = currentList.filter(i => i.toLowerCase() !== item.toLowerCase());
    } else {
      newList = [...currentList, item];
    }
    
    setPreferences({
      ...preferences,
      ingredientsAtHome: newList.join(", ")
    });
  };

  const handleGeneratePlan = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setCompletedSteps({}); // Reset cooking checklist on new plan
    setCheckedGroceries({}); // Reset grocery checks

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(preferences),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate meal plan.");
      }

      const data: MealPlanResponse = await response.json();
      setGeneratedPlan(data);
      setActiveMealTab("breakfast");
      setSuccessMsg("Success! Meal plan calculated and budget analyzed.");
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong. Please check your network and try again.");
    } finally {
      setLoading(false);
    }
  };

  // Toggle grocery checklist
  const toggleGroceryCheck = (itemName: string) => {
    setCheckedGroceries(prev => ({
      ...prev,
      [itemName]: !prev[itemName]
    }));
  };

  // Toggle cooking steps task
  const toggleStepComplete = (stepKey: string) => {
    setCompletedSteps(prev => ({
      ...prev,
      [stepKey]: !prev[stepKey]
    }));
  };

  // Save Current Plan to Local Storage
  const handleSavePlan = () => {
    if (!generatedPlan) return;
    const title = `${preferences.peopleCount} Pax • ${preferences.dietPreference} • ₹${generatedPlan.estimatedTotalCostINR}`;
    const timestamp = new Date().toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' }) + ", " + new Date().toLocaleDateString("en-IN", { month: 'short', day: 'numeric' });
    const newRecord = {
      id: "plan_" + Date.now(),
      timestamp,
      title,
      plan: generatedPlan
    };
    const updated = [newRecord, ...savedPlans].slice(0, 8); // Keep up to 8 plans
    setSavedPlans(updated);
    localStorage.setItem("cookpilot_saved_plans", JSON.stringify(updated));
    setSuccessMsg("Meal plan successfully bookmarked inside local archives!");
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // Delete saved plan
  const handleRemoveSavedPlan = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    const updated = savedPlans.filter(p => p.id !== id);
    setSavedPlans(updated);
    localStorage.setItem("cookpilot_saved_plans", JSON.stringify(updated));
  };

  // Trigger print view
  const handlePrint = () => {
    window.print();
  };

  // Quick reset
  const handleReset = () => {
    setPreferences({
      budget: 350,
      peopleCount: 2,
      dietPreference: "Vegetarian",
      cookingSkill: "Intermediate",
      timeAvailable: 45,
      ingredientsAtHome: "",
    });
    setGeneratedPlan(INITIAL_WELCOME_PLAN);
  };

  // Categorize grocery items count
  const itemsToBuyCount = generatedPlan?.groceryList.filter(i => i.status === "buy").length || 0;
  const itemsAvailableCount = generatedPlan?.groceryList.filter(i => i.status === "available").length || 0;

  return (
    <div className="min-h-screen bg-natural-bg flex flex-col antialiased">
      {/* Accessibility Skip Link */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-natural-moss text-white px-4 py-2 rounded-md font-bold z-50">
        Skip to main content
      </a>

      {/* Top Header */}
      <header className="bg-natural-panel border-b border-natural-line sticky top-0 z-30" role="banner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-natural-moss text-white p-2.5 rounded-2xl shadow-sm cursor-pointer flex items-center justify-center">
              <ChefHat id="app-logo-icon" className="w-7 h-7" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight text-natural-moss font-display">CookPilot AI</h1>
                <span className="bg-natural-sage/15 text-natural-moss text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 border border-natural-sage/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-natural-sage animate-pulse"></span>
                  Natural Intelligent Planner
                </span>
              </div>
              <p className="text-xs text-natural-sage font-medium">Smart Daily Cooking Assistant &amp; Waste-Conscious Optimization</p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={handleReset}
              className="px-3 py-1.5 text-sm font-bold text-natural-sage hover:text-natural-moss flex items-center gap-1.5 hover:bg-natural-bg rounded-lg transition"
              title="Reset preferences to default values"
              aria-label="Reset preferences"
            >
              <RotateCcw className="w-4 h-4" />
              Reset State
            </button>
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 text-sm font-bold text-natural-sage bg-natural-panel border border-natural-line hover:border-natural-sage rounded-lg shadow-2xs flex items-center gap-1.5 transition"
              aria-label="Print Current Meal Plan"
            >
              <Printer className="w-4 h-4" />
              Print Recipe Card
            </button>
            {generatedPlan && (
              <button
                onClick={handleSavePlan}
                className="px-3.5 py-1.5 text-sm font-bold text-white bg-natural-moss hover:bg-natural-ink rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
                aria-label="Bookmark this plan"
              >
                <Bookmark className="w-4 h-4 fill-natural-clay text-natural-clay" />
                Bookmark Plan
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8" role="main">
        
        {/* Banner Messages */}
        <AnimatePresence>
          {successMsg && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-6 px-4 py-3 bg-natural-sage/10 border border-natural-sage/35 text-natural-moss rounded-xl flex items-center gap-2 text-sm font-semibold"
              role="alert"
            >
              <Check className="w-4.5 h-4.5 text-natural-sage flex-shrink-0" />
              <span>{successMsg}</span>
            </motion.div>
          )}

          {errorMsg && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-6 px-4 py-3 bg-natural-clay/10 border border-natural-clay/35 text-natural-clay rounded-xl flex items-center gap-2 text-sm font-semibold"
              role="alert"
            >
              <AlertCircle className="w-4.5 h-4.5 text-natural-clay flex-shrink-0" />
              <span>{errorMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TOP LEVEL PROFILE PRESETS */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-natural-clay" />
            <h2 className="text-sm font-extrabold text-natural-sage uppercase tracking-wider">Quick Kitchen Profiles</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {KITCHEN_PRESETS.map((preset, index) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => applyPreset(preset)}
                className="text-left bg-natural-panel p-4 rounded-xl border border-natural-line hover:border-natural-sage shadow-2xs hover:shadow-sm transition cursor-pointer group focus:outline-none focus:ring-2 focus:ring-natural-sage"
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-natural-moss group-hover:text-natural-sage text-base transition">
                    {preset.name}
                  </h3>
                  <span className="text-xs font-bold bg-natural-bg text-natural-sage px-2 py-0.5 rounded-full">
                    INR {preset.preferences.budget} max
                  </span>
                </div>
                <p className="text-xs text-natural-ink/80 mt-1 line-clamp-2">{preset.description}</p>
                <div className="mt-3 pt-2 border-t border-natural-line flex items-center gap-3 text-xs text-natural-sage">
                  <span className="flex items-center gap-1 font-medium">
                    <Users className="w-3.5 h-3.5" /> {preset.preferences.peopleCount} Pax
                  </span>
                  <span className="w-1.5 h-1.5 bg-natural-line rounded-full"></span>
                  <span className="font-bold text-natural-clay">{preset.preferences.dietPreference}</span>
                  <span className="w-1.5 h-1.5 bg-natural-line rounded-full"></span>
                  <span className="font-medium">{preset.preferences.cookingSkill}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* TWO COLUMN GRID: INPUT FORM & RESULTS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left / Input Column */}
          <div className="lg:col-span-5 bg-natural-panel border border-natural-line rounded-2xl shadow-sm overflow-hidden">
            <div className="bg-natural-moss text-white p-5">
              <h2 className="text-xl font-bold flex items-center gap-2 tracking-tight">
                <ChefHat className="text-natural-clay" /> Customize Your Meal Goal
              </h2>
              <p className="text-xs text-natural-bg/85 mt-1">Configure your daily limits and available items to generate a waste-conscious meal plan.</p>
            </div>

            <form onSubmit={handleGeneratePlan} className="p-6 space-y-6">
              
              {/* Daily Budget (INR) */}
              <div>
                <label htmlFor="budget-input" className="block text-sm font-bold text-natural-moss mb-1.5 flex justify-between">
                  <span>Daily Food Budget (INR)</span>
                  <span className="text-xs text-natural-sage font-normal">Approx. grocery value</span>
                </label>
                <div className="relative rounded-lg shadow-2xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-natural-sage">
                    <span className="font-semibold text-sm">₹</span>
                  </div>
                  <input
                    id="budget-input"
                    type="number"
                    min="50"
                    max="10000"
                    required
                    value={preferences.budget}
                    onChange={(e) => setPreferences({ ...preferences, budget: Number(e.target.value) })}
                    className="block w-full pl-8 pr-4 py-2.5 bg-natural-bg border border-natural-line text-natural-ink rounded-lg focus:ring-2 focus:ring-natural-sage focus:border-natural-sage text-base font-medium transition"
                    placeholder="e.g. 500"
                  />
                </div>
                <p className="text-xs text-natural-sage/80 mt-1">Recommended size: ₹200 to ₹1000 for standard home-cooked Indian meals.</p>
              </div>

              {/* Number of People */}
              <div>
                <label className="block text-sm font-bold text-natural-moss mb-2">Number of People</label>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 6].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPreferences({ ...preferences, peopleCount: num })}
                      className={`py-2 text-center text-sm font-bold rounded-lg border transition cursor-pointer ${
                        preferences.peopleCount === num
                          ? "bg-natural-sage text-white border-natural-sage shadow-xs"
                          : "bg-natural-bg text-natural-ink border-natural-line hover:bg-natural-line/45"
                      }`}
                    >
                      {num} {num === 6 ? "+" : ""}
                    </button>
                  ))}
                </div>
              </div>

              {/* Diet Preference */}
              <div>
                <label className="block text-sm font-bold text-natural-moss mb-2">Dietary Preference</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Vegetarian", "Non-Vegetarian", "Vegan"] as const).map((diet) => (
                    <button
                      key={diet}
                      type="button"
                      onClick={() => setPreferences({ ...preferences, dietPreference: diet })}
                      className={`py-2 px-1 text-center text-xs font-extrabold rounded-lg border transition cursor-pointer ${
                        preferences.dietPreference === diet
                          ? "bg-natural-sage text-white border-natural-sage shadow-xs"
                          : "bg-natural-bg text-natural-ink border-natural-line hover:bg-natural-line/45"
                      }`}
                    >
                      {diet}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cooking Skill & Cooking Time Side-by-Side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cooking-skill-select" className="block text-sm font-bold text-natural-moss mb-1.5">Skill Level</label>
                  <select
                    id="cooking-skill-select"
                    value={preferences.cookingSkill}
                    onChange={(e: any) => setPreferences({ ...preferences, cookingSkill: e.target.value })}
                    className="block w-full px-3 py-2.5 bg-natural-bg border border-natural-line text-natural-ink rounded-lg focus:ring-2 focus:ring-natural-sage focus:border-natural-sage text-sm font-medium transition"
                  >
                    <option value="Beginner">Beginner (Simple Prep)</option>
                    <option value="Intermediate">Intermediate (Home Cook)</option>
                    <option value="Advanced">Advanced (Multi-Dish)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="time-input" className="block text-sm font-bold text-natural-moss mb-1.5 flex justify-between">
                    <span>Preparation Limit</span>
                    <span className="text-natural-sage font-black">{preferences.timeAvailable} min</span>
                  </label>
                  <input
                    id="time-input"
                    type="range"
                    min="15"
                    max="180"
                    step="5"
                    value={preferences.timeAvailable}
                    onChange={(e) => setPreferences({ ...preferences, timeAvailable: Number(e.target.value) })}
                    className="w-full accent-natural-sage cursor-pointer h-2 bg-natural-line rounded-lg"
                  />
                  <div className="flex justify-between text-[10px] text-natural-sage font-semibold mt-0.5">
                    <span>15 min</span>
                    <span>90 min</span>
                    <span>180 min</span>
                  </div>
                </div>
              </div>

              {/* Kitchen Cabinets - Ingredients Already Available at Home */}
              <div>
                <label htmlFor="pantry-textbox" className="block text-sm font-bold text-natural-moss mb-1 flex justify-between">
                  <span>Cabinets / Ingredients at Home</span>
                  <span className="text-xs text-natural-clay font-bold">Waste-reduction focus</span>
                </label>
                <p className="text-xs text-natural-sage mb-2">Select standard staples or type custom leftovers to utilize in recipes:</p>
                
                {/* Clickable Quick Staples */}
                <div className="flex flex-wrap gap-1.5 mb-3 max-h-32 overflow-y-auto p-1 bg-natural-bg rounded-lg border border-natural-line">
                  {COMMON_INDIAN_STAPLES.map((staple) => {
                    const isSelected = preferences.ingredientsAtHome
                      .toLowerCase()
                      .split(",")
                      .map(s => s.trim())
                      .includes(staple.toLowerCase());
                    return (
                      <button
                        key={staple}
                        type="button"
                        onClick={() => handleStapleToggle(staple)}
                        className={`text-[11px] px-2.5 py-1 rounded-full border transition cursor-pointer font-bold ${
                          isSelected
                            ? "bg-natural-moss text-white border-natural-moss scale-95"
                            : "bg-natural-panel text-natural-sage border-natural-line hover:bg-natural-bg"
                        }`}
                      >
                        {isSelected ? `✓ ${staple}` : `+ ${staple}`}
                      </button>
                    );
                  })}
                </div>

                <textarea
                  id="pantry-textbox"
                  rows={2}
                  value={preferences.ingredientsAtHome}
                  onChange={(e) => setPreferences({ ...preferences, ingredientsAtHome: e.target.value })}
                  placeholder="e.g. Tomatoes, Mustard oil, Rice, Lentils, Spices, Leftover paneer"
                  className="block w-full p-3 bg-natural-bg border border-natural-line text-natural-ink rounded-lg text-sm focus:ring-2 focus:ring-natural-sage focus:border-natural-sage transition resize-none"
                />
              </div>

              {/* Submit Trigger Actions */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-natural-moss hover:bg-natural-ink disabled:bg-natural-sage text-white font-bold py-3.5 px-6 rounded-xl shadow-xs transition flex items-center justify-center gap-2.5 cursor-pointer text-base"
                >
                  <Flame className="w-5 h-5" />
                  {loading ? "Simmering Meal Plan..." : "Pilot My Meal Plan!"}
                </button>
                <p className="text-[11px] text-center text-natural-sage font-medium mt-2">
                  Takes approx. 3-8 seconds to process dynamic nutrition, grocery pricing, and diet alignment.
                </p>
              </div>

            </form>
          </div>

          {/* Right / Results Column */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Loading Screens */}
            {loading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-natural-moss text-white p-8 rounded-2xl flex flex-col items-center justify-center min-h-[500px] text-center border border-natural-line shadow-sm"
              >
                <div className="relative mb-6">
                  {/* Outer spinning ring */}
                  <div className="w-24 h-24 rounded-full border-4 border-natural-sage/30 border-t-natural-clay animate-spin"></div>
                  {/* Nested cooking hat */}
                  <ChefHat className="w-10 h-10 text-natural-clay absolute inset-0 m-auto animate-pulse" />
                </div>
                
                <h3 className="text-xl font-bold font-display text-white">Cooking Up Your Plan</h3>
                <p className="text-sm text-natural-bg/90 max-w-sm mt-2 font-mono">
                  {loadingMessages[loadingTipIndex]}
                </p>
                
                <div className="w-48 bg-natural-sage rounded-full h-1.5 mt-6 overflow-hidden">
                  <div className="bg-natural-clay h-full w-2/3 animate-pulse"></div>
                </div>
                <p className="text-xs text-natural-bg/70 mt-8 max-w-xs uppercase tracking-wider">
                  Analyzing cost parameters for {preferences.peopleCount} {preferences.peopleCount === 1 ? 'person' : 'people'}
                </p>
              </motion.div>
            )}

            {/* Main Output Panels */}
            {!loading && generatedPlan && (
              <div className="space-y-6">
                
                {/* 1. Budget Feasibility & Overview Section */}
                <div className="bg-natural-panel border border-natural-line rounded-2xl p-5 md:p-6 shadow-2xs">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5 pb-5 border-b border-natural-line">
                    <div>
                      <h2 className="text-xs font-black text-natural-sage uppercase tracking-wider flex items-center gap-1">
                        <TrendingUp className="w-4 h-4 text-natural-moss" />
                        Cost Optimization Diagnostic
                      </h2>
                      <p className="text-xl font-black text-natural-moss font-display mt-0.5">Budget Health Summary</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-xs text-natural-sage font-medium">Shopping Cart Cost</p>
                        <p className="text-2xl font-black text-natural-moss font-display">₹{generatedPlan.estimatedTotalCostINR}</p>
                      </div>
                      <div className="h-8 w-px bg-natural-line"></div>
                      <div className="text-left">
                        <p className="text-xs text-natural-sage font-medium">Your Safe Ceiling</p>
                        <p className="text-2xl font-black text-natural-clay font-display">₹{preferences.budget}</p>
                      </div>
                    </div>
                  </div>

                  {/* Feasibility Alert Block */}
                  <div className={`p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center gap-3 border ${
                    generatedPlan.budgetFeasibility.isFeasible 
                      ? "bg-natural-bg border-natural-sage/20 text-natural-moss" 
                      : "bg-natural-clay/10 border-natural-clay/20 text-natural-clay"
                  }`}>
                    <div className={`p-2 rounded-lg flex-shrink-0 ${
                      generatedPlan.budgetFeasibility.isFeasible ? "bg-natural-sage/15" : "bg-natural-clay/15"
                    }`}>
                      <Scale className={`w-5 h-5 ${
                        generatedPlan.budgetFeasibility.isFeasible ? "text-natural-moss" : "text-natural-clay"
                      }`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm tracking-tight">{generatedPlan.budgetFeasibility.comparisonMessage}</span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          generatedPlan.budgetFeasibility.isFeasible ? "bg-natural-sage text-white" : "bg-natural-clay text-white"
                        }`}>
                          {generatedPlan.budgetFeasibility.isFeasible ? "Within Plan Budget" : "Requires Adjustments"}
                        </span>
                      </div>
                      <p className="text-xs text-natural-ink/80 mt-1">{generatedPlan.budgetFeasibility.details}</p>
                    </div>
                  </div>

                  {/* Budget comparison progress meter */}
                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-semibold text-natural-sage mb-1">
                      <span>Proportion Spent</span>
                      <span>{Math.round((generatedPlan.estimatedTotalCostINR / preferences.budget) * 100)}%</span>
                    </div>
                    <div className="w-full bg-natural-bg rounded-full h-2 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${
                          generatedPlan.estimatedTotalCostINR <= preferences.budget ? "bg-natural-sage" : "bg-natural-clay"
                        }`}
                        style={{ width: `${Math.min((generatedPlan.estimatedTotalCostINR / preferences.budget) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* 2. Breakfast, Lunch, Dinner Tabs */}
                <div className="bg-natural-panel border border-natural-line rounded-2xl shadow-sm overflow-hidden">
                  <div className="flex border-b border-natural-line bg-natural-bg/45">
                    {(["breakfast", "lunch", "dinner"] as const).map((tab) => {
                      const isActive = activeMealTab === tab;
                      return (
                        <button
                          key={tab}
                          onClick={() => setActiveMealTab(tab)}
                          className={`flex-1 py-4 text-center cursor-pointer font-black text-sm uppercase tracking-wider transition ${
                            isActive 
                              ? "bg-natural-moss text-white border-b-2 border-natural-clay" 
                              : "text-natural-sage hover:text-natural-moss hover:bg-natural-bg/60"
                          }`}
                        >
                          {tab === "breakfast" ? "🥞 Breakfast" : tab === "lunch" ? "🥙 Lunch" : "🍲 Dinner"}
                        </button>
                      );
                    })}
                  </div>

                  {/* Meal Detail Canvas */}
                  <div className="p-6 text-natural-ink space-y-6">
                    <div>
                      {/* Name & Cost */}
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-3">
                        <h3 className="text-xl md:text-2xl font-black font-display tracking-tight text-natural-moss flex items-center gap-2">
                          {generatedPlan.meals[activeMealTab].name}
                        </h3>
                        <div className="flex items-center gap-2 self-start sm:self-center">
                          <span className="bg-natural-sage/10 text-natural-sage border border-natural-sage/25 font-bold text-xs px-2.5 py-1 rounded-md">
                            Est. Ingredients value: ₹{generatedPlan.meals[activeMealTab].estCostINR}
                          </span>
                        </div>
                      </div>

                      {/* Cook Time representation */}
                      <div className="flex flex-wrap items-center gap-4 text-sm text-natural-sage mt-2">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-natural-clay" />
                          <span>Preparation: <strong className="text-natural-ink font-bold">{generatedPlan.meals[activeMealTab].prepTimeMin} mins</strong></span>
                        </span>
                        
                        {/* Ingredients reused from home count */}
                        {generatedPlan.meals[activeMealTab].reuseIngredientsFromHome?.length > 0 && (
                          <span className="bg-natural-clay/10 text-natural-clay border border-natural-clay/25 text-xs px-2 py-0.5 rounded-md flex items-center gap-1.5">
                            <Check className="w-3 h-3 text-natural-clay font-black" />
                            <span>Saved waste - utilizes <strong className="text-natural-ink font-black">{generatedPlan.meals[activeMealTab].reuseIngredientsFromHome.length}</strong> pantry item(s)</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-5 border-t border-natural-line">
                      
                      {/* Meal Ingredients column */}
                      <div className="md:col-span-5 space-y-3">
                        <h4 className="text-xs font-extrabold uppercase tracking-widest text-natural-sage">Meal Ingredients</h4>
                        <ul className="space-y-1.5" aria-label="Ingredients list">
                          {generatedPlan.meals[activeMealTab].ingredients.map((ing, i) => {
                            // Check if this ingredient matches any in the home reuse ingredients
                            const isReused = generatedPlan.meals[activeMealTab].reuseIngredientsFromHome?.some(
                              rh => rh.toLowerCase().includes(ing.toLowerCase()) || ing.toLowerCase().includes(rh.toLowerCase())
                            );
                            
                            return (
                              <li key={i} className="text-sm font-medium flex items-center gap-2 bg-natural-bg/55 p-2 rounded-lg border border-natural-line">
                                <span className={`w-1.5 h-1.5 rounded-full ${isReused ? "bg-natural-clay" : "bg-natural-sage"}`}></span>
                                <span className={isReused ? "text-natural-sage/75 line-through decoration-natural-clay/80" : "text-natural-ink"}>
                                  {ing}
                                </span>
                                {isReused && (
                                  <span className="ml-auto text-[10px] font-bold bg-natural-moss text-white px-1.5 py-0.2 rounded">
                                    Cabinets
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      {/* Meal Instructions column */}
                      <div className="md:col-span-7 space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-extrabold uppercase tracking-widest text-natural-sage flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5 text-natural-clay" />
                            Recipe Preparation Checklist
                          </h4>
                          <span className="text-[10px] text-natural-sage font-medium">Tick items as you cook</span>
                        </div>

                        <ol className="space-y-2" aria-label="Recipe instructions log">
                          {generatedPlan.meals[activeMealTab].instructions.map((step, idx) => {
                            const stepKey = `${activeMealTab}_step_${idx}`;
                            const isFinished = completedSteps[stepKey] || false;
                            
                            return (
                              <li 
                                key={idx} 
                                onClick={() => toggleStepComplete(stepKey)}
                                className={`text-xs p-3 rounded-xl border transition-all cursor-pointer flex gap-2.5 items-start ${
                                  isFinished 
                                    ? "bg-natural-bg border-natural-line text-natural-sage opacity-60 line-through" 
                                    : "bg-natural-bg border-natural-line text-natural-ink hover:border-natural-sage bg-white"
                                }`}
                              >
                                <button
                                  type="button"
                                  className={`w-4 h-4 rounded mt-0.5 flex-shrink-0 flex items-center justify-center border ${
                                    isFinished 
                                      ? "bg-natural-sage border-natural-sage text-white" 
                                      : "border-natural-sage/50 hover:border-natural-sage text-transparent"
                                  }`}
                                  aria-label={`Mark step ${idx + 1} completed`}
                                >
                                  <Check className="w-3 h-3 stroke-[3]" />
                                </button>
                                <span>
                                  <strong className="text-natural-moss font-bold mr-1 font-mono">Step {idx + 1}:</strong> 
                                  {step}
                                </span>
                              </li>
                            );
                          })}
                        </ol>
                      </div>

                    </div>
                  </div>
                </div>

                {/* 3. Grocery List / shopping assistant */}
                <div className="bg-natural-panel border border-natural-line rounded-2xl p-6 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-natural-line">
                    <div>
                      <h3 className="text-xl font-black flex items-center gap-1.5 text-natural-moss font-display">
                        <ShoppingBag className="text-natural-clay" />
                        Integrated Shopping Assistant
                      </h3>
                      <p className="text-xs text-natural-sage font-medium">Check off ingredients as you procure or find them in your pantry.</p>
                    </div>

                    {/* Filter buttons */}
                    <div className="flex items-center bg-natural-bg p-1 rounded-lg gap-1 border border-natural-line max-w-sm self-start">
                      <button
                        type="button"
                        onClick={() => setGroceryFilter("all")}
                        className={`text-[10px] sm:text-xs px-2.5 py-1 rounded-md font-bold transition ${
                          groceryFilter === "all" ? "bg-natural-moss text-white shadow-2xs" : "text-natural-sage hover:text-natural-moss"
                        }`}
                      >
                        All ({generatedPlan.groceryList.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setGroceryFilter("buy")}
                        className={`text-[10px] sm:text-xs px-2.5 py-1 rounded-md font-bold transition ${
                          groceryFilter === "buy" ? "bg-natural-moss text-white shadow-2xs" : "text-natural-sage hover:text-natural-moss"
                        }`}
                      >
                        To Buy ({itemsToBuyCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setGroceryFilter("available")}
                        className={`text-[10px] sm:text-xs px-2.5 py-1 rounded-md font-bold transition ${
                          groceryFilter === "available" ? "bg-natural-clay text-white shadow-2xs" : "text-natural-sage hover:text-natural-moss"
                        }`}
                        title="Ingredients already present based on your cabinets list"
                      >
                        From Home ({itemsAvailableCount})
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3" aria-label="Grocery products lists">
                    {generatedPlan.groceryList
                      .filter((item) => {
                        if (groceryFilter === "buy") return item.status === "buy";
                        if (groceryFilter === "available") return item.status === "available";
                        return true;
                      })
                      .map((item, index) => {
                        const isChecked = checkedGroceries[item.itemName] || false;
                        const isOriginalCabinet = item.status === "available";
                        
                        return (
                          <div
                            key={index}
                            onClick={() => toggleGroceryCheck(item.itemName)}
                            className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                              isChecked 
                                ? "bg-natural-bg border-natural-line opacity-60 text-natural-sage" 
                                : isOriginalCabinet
                                  ? "bg-natural-clay/5 border-natural-clay/20 hover:border-natural-clay/40 text-natural-ink"
                                  : "bg-white border-natural-line hover:border-natural-sage text-natural-ink shadow-2xs"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-5 h-5 rounded flex items-center justify-center border transition ${
                                isChecked 
                                  ? "bg-natural-sage border-natural-sage text-white" 
                                  : isOriginalCabinet
                                    ? "bg-natural-bg border-natural-clay/35 text-transparent"
                                    : "bg-natural-bg border-natural-line text-transparent hover:border-natural-sage"
                              }`}>
                                <Check className="w-3.5 h-3.5 stroke-[3.5]" />
                              </span>
                              <div>
                                <span className={`text-sm font-bold tracking-tight ${isChecked ? "line-through text-natural-sage/70" : "text-natural-moss"}`}>
                                  {item.itemName}
                                </span>
                                <div className="text-[10px] text-natural-sage mt-0.5">
                                  Quantity: <strong className="text-natural-ink font-bold">{item.neededQuantity}</strong>
                                </div>
                              </div>
                            </div>

                            <div className="text-right flex items-center gap-2">
                              {isOriginalCabinet ? (
                                <span className="text-[9px] font-extrabold tracking-wider text-natural-clay bg-natural-clay/10 px-2 py-0.5 rounded-full uppercase border border-natural-clay/25 whitespace-nowrap">
                                  Have at Home (₹0)
                                </span>
                              ) : (
                                <span className="text-sm font-black text-natural-moss font-mono">
                                  ₹{item.estPriceINR}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  <p className="text-[11px] text-natural-sage/75 mt-4 italic font-medium">
                    * Estimated grocery store prices are proportional scaled portions based on average regional Indian retail rates.
                  </p>
                </div>                {generatedPlan.ingredientSubstitutions.length > 0 && (
                  <div className="bg-natural-panel border border-natural-line rounded-2xl p-6 shadow-xs">
                    <h3 className="text-lg font-black text-natural-moss mb-3 flex items-center gap-2 font-display">
                      <ArrowRightLeft className="w-5 h-5 text-natural-clay" />
                      Dynamic Ingredient Substitutions
                    </h3>
                    <p className="text-xs text-natural-sage mb-4 font-medium">Smart culinary workarounds suggested specifically for these dishes and local budget safety.</p>
                    
                    <div className="space-y-3">
                      {generatedPlan.ingredientSubstitutions.map((sub, index) => (
                        <div key={index} className="bg-natural-bg border border-natural-line p-4 rounded-xl flex flex-col md:flex-row gap-3 md:items-center">
                          <div className="flex items-center gap-3 md:w-1/3">
                            <span className="text-xs font-bold text-natural-sage uppercase bg-natural-line/60 px-2.5 py-1 rounded">If you lack</span>
                            <strong className="text-sm font-black text-natural-clay tracking-tight">{sub.original}</strong>
                          </div>
                          <div className="flex items-center gap-2 md:w-1/3 text-natural-moss">
                            <span className="text-xs font-bold text-natural-moss uppercase bg-natural-sage/15 px-2 py-1 rounded">Use</span>
                            <span className="text-sm font-extrabold tracking-tight underline m-0.5">{sub.substitute}</span>
                          </div>
                          <p className="text-xs text-natural-ink/85 md:w-1/3 leading-relaxed">
                            {sub.reason}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Food Waste Reduction & Culinary Secrets Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Left bento: waste reduction */}
                  <div className="bg-natural-moss text-white p-6 rounded-2xl border border-natural-line shadow-xs flex flex-col">
                    <div className="flex items-center gap-2.5 mb-4">
                      <div className="bg-natural-sage/20 p-2 rounded-lg text-natural-clay">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold uppercase tracking-wider text-natural-bg">Food Waste Reduction Tips</h3>
                        <p className="text-xs text-natural-bg/75">Preservation &amp; leftover hacks</p>
                      </div>
                    </div>
                    
                    <ul className="space-y-3 flex-1 font-medium">
                      {generatedPlan.wasteReductionTips.map((tip, i) => (
                        <li key={i} className="text-xs text-natural-bg bg-natural-sage/12 p-3 rounded-xl border border-natural-sage/20 leading-relaxed">
                          ✨ {tip}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right bento: general cooking secrets */}
                  <div className="bg-natural-sage text-white p-6 rounded-2xl border border-natural-line shadow-xs flex flex-col">
                    <div className="flex items-center gap-2.5 mb-4">
                      <div className="bg-natural-moss/20 p-2 rounded-lg text-natural-clay">
                        <ChefHat className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">Chef's Cooking Tips</h3>
                        <p className="text-xs text-natural-bg/80">Technique &amp; time hacks</p>
                      </div>
                    </div>

                    <ul className="space-y-3 flex-1 font-semibold">
                      {generatedPlan.generalCookingTips.map((tip, i) => (
                        <li key={i} className="text-xs text-white bg-natural-moss/20 p-3 rounded-xl border border-natural-moss/10 leading-relaxed">
                          👨‍🍳 {tip}
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>

              </div>
            )}

            {/* Saved Plans Archive Directory */}
            {savedPlans.length > 0 && (
              <div className="bg-natural-panel border border-natural-line rounded-2xl p-6 shadow-xs">
                <h3 className="text-lg font-black text-natural-moss mb-2 flex items-center gap-2 font-display">
                  <Bookmark className="w-5 h-5 text-natural-clay fill-natural-clay" />
                  Your Bookmarked Plans ({savedPlans.length})
                </h3>
                <p className="text-xs text-natural-sage mb-4 font-medium">Previously computed plans saved securely in your browser's persistent storage state.</p>
                
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {savedPlans.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setGeneratedPlan(item.plan);
                        setActiveMealTab("breakfast");
                      }}
                      className="bg-natural-bg border border-natural-line p-3 rounded-xl hover:border-natural-sage hover:bg-natural-line/40 cursor-pointer flex items-center justify-between transition"
                    >
                      <div>
                        <div className="font-bold text-natural-moss text-sm flex items-center gap-2">
                          🌱 {item.title}
                        </div>
                        <span className="text-[10px] text-natural-sage/75 block mt-0.5 font-mono font-medium">{item.timestamp}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-natural-moss bg-natural-sage/15 border border-natural-sage/20 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Eye className="w-3 h-3" /> View Plan
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleRemoveSavedPlan(item.id, e)}
                          className="p-1 px-2.5 text-xs text-natural-sage hover:text-natural-clay hover:bg-natural-clay/10 rounded-lg transition"
                          title="Remove bookmark"
                          aria-label="Delete saved plan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Dynamic FAQ / Info card */}
        <div className="mt-12 bg-natural-panel border border-natural-line p-6 rounded-2xl flex flex-col md:flex-row gap-5 items-center justify-between">
          <div className="flex items-start gap-4">
            <div className="bg-natural-bg p-3 rounded-full text-natural-sage flex-shrink-0 border border-natural-line">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-natural-moss font-display text-base">How does CookPilot AI evaluate Indian grocery prices?</h4>
              <p className="text-xs text-natural-sage mt-1 max-w-2xl leading-relaxed">
                Our model utilizes real-time semantic constraints combined with standardized cost scaling ratios configured for typical subcontinental Indian markets. Adjusting parameters for PAX counts changes portions automatically to minimize overbuying.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setPreferences({
                budget: 600,
                peopleCount: 4,
                dietPreference: "Non-Vegetarian",
                cookingSkill: "Intermediate",
                timeAvailable: 60,
                ingredientsAtHome: "Atta, Tomatoes, Potatoes, Ginger-Garlic Paste"
              });
              setSuccessMsg("Filled with family feast setup! Ready to generate.");
              setTimeout(() => setSuccessMsg(null), 3000);
            }}
            className="text-xs font-bold text-natural-moss bg-natural-sage/15 hover:bg-natural-sage/35 border border-natural-sage/20 px-4 py-2 rounded-xl transition whitespace-nowrap self-start md:self-center cursor-pointer"
          >
            Demo Family Setup
          </button>
        </div>

      </main>

      {/* Humble literal footer */}
      <footer className="bg-natural-moss border-t border-natural-line py-6 text-center text-xs text-natural-bg/75" role="contentinfo">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-medium font-sans">
          <p>© 2026 CookPilot AI. Crafted for waste-conscious cooking.</p>
          <div className="flex gap-4">
            <span className="text-natural-bg/85">Indian Culinary Optimizer</span>
            <span>•</span>
            <span className="text-natural-bg/85 font-semibold">Structured Gemini API</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
