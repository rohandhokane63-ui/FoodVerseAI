import { useEffect, useState } from 'react';
import { Utensils, Sparkles, Leaf, Camera, ChefHat, CalendarDays, ShieldCheck, Menu, X, ArrowRight, Clock3, HeartPulse } from 'lucide-react';

const API = 'http://127.0.0.1:8000';
const moneyFood = [
  { id: 'idli', name: 'Idli' }, { id: 'dosa', name: 'Plain dosa' }, { id: 'poha', name: 'Poha' },
  { id: 'chapati', name: 'Chapati' }, { id: 'rice', name: 'Cooked rice' }, { id: 'paneer', name: 'Paneer' },
  { id: 'apple', name: 'Apple' }, { id: 'banana', name: 'Banana' }, { id: 'dal', name: 'Cooked dal' },
  { id: 'salad', name: 'Mixed salad' }
];

export default function App() {
  const [active, setActive] = useState('Home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [food, setFood] = useState('poha');
  const [servings, setServings] = useState(1);
  const [image, setImage] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [nutrition, setNutrition] = useState(null);
  const [recipe, setRecipe] = useState(null);
  const [preference, setPreference] = useState('Vegetarian');
  const [mealCount, setMealCount] = useState(3);
  const [mealPlan, setMealPlan] = useState(null);
  const [freshness, setFreshness] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const nav = ['Home', 'Food Lab', 'AI Chef', 'Meal Planner', 'Freshness'];
  const go = (name) => { setActive(name); setMobileOpen(false); setError(''); };

  async function api(path, options = {}) {
    const response = await fetch(`${API}${path}`, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Something went wrong.');
    return data;
  }

  async function upload(file) {
    if (!file) return;
    setImage(URL.createObjectURL(file));
    setNutrition(null);
    setUploadMessage('Uploading image…');
    setError('');
    const form = new FormData();
    form.append('image', file);
    try {
      const result = await api('/api/upload', { method: 'POST', body: form });
      setUploadMessage(`${result.filename} received. Select the food type below to continue.`);
    } catch (e) { setUploadMessage(''); setError(e.message); }
  }

  async function analyze() {
    setLoading(true); setError(''); setNutrition(null);
    try {
      const result = await api('/api/nutrition', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ food_id: food, servings: Number(servings) })
      });
      setNutrition(result);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function getRecipe() {
    setLoading(true); setError('');
    try { setRecipe(await api(`/api/recipes/${food}`)); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function makePlan() {
    setLoading(true); setError('');
    try {
      setMealPlan(await api('/api/meal-plan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preference, meals: Number(mealCount) })
      }));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function getFreshness() {
    setLoading(true); setError('');
    try { setFreshness(await api('/api/freshness-checklist')); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { if (active === 'Freshness' && !freshness) getFreshness(); }, [active]);

  return <div className="app">
    <header className="topbar">
      <button className="brand" onClick={() => go('Home')}><span className="brand-mark"><Utensils size={19}/></span><span>FoodVerse<small>AI KITCHEN</small></span></button>
      <nav className={mobileOpen ? 'nav open' : 'nav'}>
        {nav.map(n => <button key={n} className={active === n ? 'nav-link selected' : 'nav-link'} onClick={() => go(n)}>{n}</button>)}
      </nav>
      <div className="top-actions"><button className="signin" onClick={() => go('Food Lab')}>Explore</button><button className="gold-btn small" onClick={() => go('Meal Planner')}>Plan a meal</button></div>
      <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
    </header>

    {active === 'Home' && <main>
      <section className="hero">
        <div className="hero-shade"></div>
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14}/> SMART FOOD • AI COMPANIONS</div>
          <h1>Great food.<br/><em>Better choices.</em></h1>
          <p>Explore food insights, practical recipes and meal ideas in one simple AI-powered kitchen companion.</p>
          <div className="hero-buttons"><button className="gold-btn" onClick={() => go('Food Lab')}>Explore Food Lab <ArrowRight size={16}/></button><button className="outline-btn" onClick={() => go('AI Chef')}>Meet your AI Chef</button></div>
          <div className="stats"><div><Utensils/><b>10+</b><span>Food references</span></div><div><Sparkles/><b>4</b><span>Helpful tools</span></div><div><Clock3/><b>Quick</b><span>Local analysis</span></div></div>
        </div>
        <div className="status-card">
          <div className="card-top"><span>FOODVERSE ASSISTANT</span><span className="live-dot">● DEMO</span></div>
          <h3>Your kitchen companion</h3>
          <div className="status-line"><span className="check">✓</span><span>Food nutrition reference</span><b>Ready</b></div>
          <div className="status-line"><span className="check">✓</span><span>Recipe suggestions</span><b>Ready</b></div>
          <div className="status-line"><span className="check">✓</span><span>Meal planning ideas</span><b>Ready</b></div>
          <div className="chat-preview"><Sparkles/><span><small>FOODVERSE AI</small>What would you like to explore today?</span></div>
          <div className="verified"><ShieldCheck size={14}/> Prototype tools available <span>Local demo</span></div>
        </div>
      </section>
      <section className="feature-section">
        <div className="section-heading"><div><span className="kicker">DISCOVER THE EXPERIENCE</span><h2>A smarter way to explore food.</h2></div><p>Simple tools designed to make everyday food decisions easier.</p></div>
        <div className="feature-grid">
          <Feature icon={<Camera/>} number="01" title="Food Lab" text="Upload a food photo and explore nutrition references." onClick={() => go('Food Lab')}/>
          <Feature icon={<ChefHat/>} number="02" title="AI Chef" text="Get practical cooking ideas and recipe steps." onClick={() => go('AI Chef')}/>
          <Feature icon={<CalendarDays/>} number="03" title="Meal Planner" text="Generate a simple meal idea plan based on preference." onClick={() => go('Meal Planner')}/>
        </div>
      </section>
      <footer>FOODVERSE AI <span>Student project prototype • Not a medical or food-safety tool</span></footer>
    </main>}

    {active === 'Food Lab' && <main className="page-wrap">
      <PageTitle kicker="IMAGE + NUTRITION WORKSPACE" title="Food Lab" desc="Upload a food image, choose the matching item and view approximate nutrition references."/>
      <div className="two-col">
        <section className="panel">
          <h3><Camera/> Upload food image</h3>
          <label className="upload-box">
            {image ? <img src={image} alt="Selected food preview"/> : <div className="upload-empty"><Camera size={32}/><b>Drop a food photo here</b><span>or click to browse • JPG, PNG, WEBP • max 5 MB</span></div>}
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => upload(e.target.files?.[0])}/>
          </label>
          {uploadMessage && <p className="muted success-text">{uploadMessage}</p>}
          <div className="notice"><Sparkles size={16}/> Photo upload is enabled, but automatic image recognition is not connected in this prototype. Choose the food manually below.</div>
        </section>
        <section className="panel">
          <h3><HeartPulse/> Nutrition analysis</h3>
          <label className="field-label">Select food item</label>
          <select value={food} onChange={e => {setFood(e.target.value); setNutrition(null);}}>{moneyFood.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
          <label className="field-label">Number of servings</label>
          <input type="number" min="0.5" max="10" step="0.5" value={servings} onChange={e => setServings(e.target.value)}/>
          <button className="gold-btn full" disabled={loading} onClick={analyze}>{loading ? 'Analyzing…' : 'Analyze nutrition'} <ArrowRight size={16}/></button>
          {nutrition && <div className="result">
            <div className="result-head"><div><span className="kicker">ESTIMATED NUTRITION</span><h3>{nutrition.food}</h3><small>{nutrition.servings} × {nutrition.serving}</small></div><strong>{nutrition.calories}<small> kcal</small></strong></div>
            <div className="macro-grid"><Macro label="Protein" value={`${nutrition.protein_g} g`}/><Macro label="Carbs" value={`${nutrition.carbs_g} g`}/><Macro label="Fat" value={`${nutrition.fat_g} g`}/></div>
            <p className="tiny-note">{nutrition.note}</p>
          </div>}
        </section>
      </div>
    </main>}

    {active === 'AI Chef' && <main className="page-wrap">
      <PageTitle kicker="COOKING COMPANION" title="Meet your AI Chef" desc="Choose an ingredient and get simple cooking suggestions from the local recipe collection."/>
      <section className="panel narrow">
        <h3><ChefHat/> What are you cooking with?</h3>
        <label className="field-label">Main food or ingredient</label>
        <select value={food} onChange={e => {setFood(e.target.value); setRecipe(null);}}>{moneyFood.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
        <button className="gold-btn full" onClick={getRecipe} disabled={loading}>{loading ? 'Finding ideas…' : 'Suggest cooking ideas'} <Sparkles size={16}/></button>
        {recipe && <div className="result"><span className="kicker">IDEAS FOR {recipe.food.toUpperCase()}</span><ol className="steps">{recipe.steps.map((s,i)=><li key={i}>{s}</li>)}</ol></div>}
      </section>
    </main>}

    {active === 'Meal Planner' && <main className="page-wrap">
      <PageTitle kicker="EVERYDAY MEAL IDEAS" title="Your meal planner" desc="Create a simple set of meal ideas. Adjust these ideas to your own needs and preferences."/>
      <section className="panel narrow">
        <h3><CalendarDays/> Build a meal plan</h3>
        <label className="field-label">Food preference</label>
        <select value={preference} onChange={e => setPreference(e.target.value)}><option>Vegetarian</option><option>Vegan</option><option>No preference</option></select>
        <label className="field-label">Number of meal ideas</label>
        <select value={mealCount} onChange={e => setMealCount(e.target.value)}><option value="3">3 meals</option><option value="4">4 meals</option><option value="5">5 meal ideas</option></select>
        <button className="gold-btn full" onClick={makePlan} disabled={loading}>{loading ? 'Creating…' : 'Generate meal ideas'} <ArrowRight size={16}/></button>
        {mealPlan && <div className="result"><span className="kicker">YOUR {mealPlan.preference.toUpperCase()} IDEAS</span><div className="meal-list">{mealPlan.plan.map((m,i)=><div className="meal-item" key={i}><span>{String(i+1).padStart(2,'0')}</span><div><b>{m.meal}</b><p>{m.suggestion}</p></div></div>)}</div><p className="tiny-note">{mealPlan.note}</p></div>}
      </section>
    </main>}

    {active === 'Freshness' && <main className="page-wrap">
      <PageTitle kicker="FOOD HANDLING REMINDER" title="Freshness & safety checklist" desc="A practical reminder list for checking food handling and storage. This is not an AI spoilage detector."/>
      <section className="panel narrow">
        <h3><Leaf/> Before you decide</h3>
        {freshness ? <ul className="checklist">{freshness.checks.map((c,i)=><li key={i}><span>✓</span>{c}</li>)}</ul> : <p>Loading checklist…</p>}
        {freshness && <div className="notice warning"><ShieldCheck size={18}/>{freshness.warning}</div>}
        <button className="outline-dark full" onClick={getFreshness}>Refresh checklist</button>
      </section>
    </main>}

    {error && <div className="toast-error" role="alert">{error}</div>}
    <footer className="site-footer">FOODVERSE AI <span>Built as an educational prototype • Nutrition figures are estimates</span></footer>
  </div>;
}

function Feature({icon,number,title,text,onClick}) { return <button className="feature-card" onClick={onClick}><span className="feature-number">{number}</span><span className="feature-icon">{icon}</span><h3>{title}</h3><p>{text}</p><span className="feature-link">Explore <ArrowRight size={15}/></span></button>; }
function PageTitle({kicker,title,desc}) { return <div className="page-title"><span className="kicker">{kicker}</span><h1>{title}</h1><p>{desc}</p></div>; }
function Macro({label,value}) { return <div className="macro"><span>{label}</span><b>{value}</b></div>; }
