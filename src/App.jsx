import { useState, useEffect, useRef } from "react";

// ── PALETTE (shared DNA with Jean's Plan, warmer + a little playful) ──────────
const C = {
  cream:    "#FAF6F0",
  sand:     "#EDE4D6",
  sandDark: "#D9CDB8",
  sienna:   "#C4784A",
  rust:     "#A8522A",
  sage:     "#6B8F71",
  deepSage: "#3D6B44",
  rose:     "#C4747A",
  navy:     "#2C3E5D",
  text:     "#2A2016",
  muted:    "#7A6E63",
  bean:     "#6B3D1E",
  beanLight:"#F5EBE0",
};

const PASSWORD = "mac&cheese";

// ── BUDGET LINE ITEMS — actuals from mom ─────────────────────────────────────
const DEFAULT_INCOME = [
  { id: "ss",    label: "Social Security",  amount: 1280 },
  { id: "other", label: "Other income",     amount: 0    },
];

const DEFAULT_EXPENSES = [
  // Housing
  { id: "prop_tax",   label: "Property Taxes",              amount: 247,  category: "Housing"    },
  // Insurance (combined per mom's clarification)
  { id: "insurance",  label: "Insurance (Auto, Home, Earthquake)", amount: 358, category: "Insurance" },
  { id: "ins_life",   label: "Insurance — Life",             amount: 30,   category: "Insurance"  },
  { id: "ins_med",    label: "Insurance — Medical",          amount: 17,   category: "Insurance"  },
  // Utilities
  { id: "electric",   label: "Electricity",                  amount: 200,  category: "Utilities"  },
  { id: "gas",        label: "Gas",                          amount: 40,   category: "Utilities"  },
  { id: "water",      label: "Water",                        amount: 90,   category: "Utilities"  },
  { id: "internet",   label: "Internet, Cable & Phone",      amount: 367,  category: "Utilities"  },
  { id: "mobile",     label: "Mobile Phone",                 amount: 50,   category: "Utilities"  },
  { id: "water_del",  label: "Water Delivery",               amount: 50,   category: "Utilities"  },
  // Home
  { id: "gardener",   label: "Gardener",                     amount: 120,  category: "Home"       },
  { id: "handyman",   label: "Handyman",                     amount: 50,   category: "Home"       },
  { id: "repairs",    label: "Household Repairs",            amount: 50,   category: "Home"       },
  { id: "hh_goods",   label: "Household Goods",              amount: 40,   category: "Home"       },
  // Food & Personal
  { id: "groceries",  label: "Groceries",                    amount: 500,  category: "Food & Personal" },
  { id: "sundries",   label: "Sundries & Personal Care",     amount: 30,   category: "Food & Personal" },
  { id: "hair",       label: "Hair",                         amount: 175,  category: "Food & Personal" },
  { id: "nails",      label: "Nails",                        amount: 85,   category: "Food & Personal" },
  // Auto
  { id: "auto_gas",   label: "Gas — Auto",                   amount: 40,   category: "Auto"       },
  { id: "auto_lic",   label: "Auto Licensing",               amount: 15,   category: "Auto"       },
  // Life & Giving
  { id: "medical",    label: "Medical / Dental / OTC",       amount: 40,   category: "Life & Giving" },
  { id: "entertain",  label: "Entertainment",                amount: 100,  category: "Life & Giving" },
  { id: "gifts",      label: "Gifts",                        amount: 20,   category: "Life & Giving" },
  { id: "charity",    label: "Charity (St. Jude)",           amount: 25,   category: "Life & Giving" },
  { id: "other",      label: "Other",                        amount: 0,    category: "Life & Giving" },
];

const CATEGORIES = [...new Set(DEFAULT_EXPENSES.map(e => e.category))];

const STORAGE_KEY_INCOME   = "jeansbeans_income_v1";
const STORAGE_KEY_EXPENSES = "jeansbeans_expenses_v1";
const STORAGE_KEY_CUSTOM   = "jeansbeans_custom_v1";

// ── HELPERS ───────────────────────────────────────────────────────────────────
const fmt$ = v => {
  const n = Number(v) || 0;
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

function loadFromStorage(key, defaults) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaults.map(d => ({ ...d }));
    const saved = JSON.parse(raw);
    return defaults.map(d => ({
      ...d,
      amount: saved[d.id] !== undefined ? saved[d.id] : d.amount,
    }));
  } catch {
    return defaults.map(d => ({ ...d }));
  }
}

function saveToStorage(key, items) {
  const map = {};
  items.forEach(i => { map[i.id] = i.amount; });
  localStorage.setItem(key, JSON.stringify(map));
}

function loadCustomFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// ── PASSWORD GATE ─────────────────────────────────────────────────────────────
function PasswordGate({ onUnlock }) {
  const [value, setValue]   = useState("");
  const [error, setError]   = useState(false);
  const [shake, setShake]   = useState(false);
  const inputRef            = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const attempt = () => {
    if (value === PASSWORD) {
      onUnlock();
    } else {
      setError(true);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setValue("");
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: C.cream,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      fontFamily: "'Lora', Georgia, serif",
      padding: 24,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,600;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-8px)} 40%,80%{transform:translateX(8px)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .shake { animation: shake 0.4s ease; }
        .fadeUp { animation: fadeUp 0.5s ease forwards; }
      `}</style>

      <div className="fadeUp" style={{ textAlign: "center", maxWidth: 360, width: "100%" }}>
        <div style={{ fontSize: 64, marginBottom: 8 }}>🫘</div>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 42, fontWeight: 700, color: C.bean, lineHeight: 1.1, marginBottom: 8 }}>
          Jean's Beans
        </div>
        <div style={{ fontSize: 16, color: C.muted, fontStyle: "italic", marginBottom: 40, lineHeight: 1.6 }}>
          Your personal budget — private and just for you.
        </div>

        <div className={shake ? "shake" : ""} style={{ background: "white", borderRadius: 20, padding: "32px 28px", boxShadow: "0 4px 32px rgba(107,61,30,0.12)" }}>
          <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: C.muted, marginBottom: 12, letterSpacing: "0.5px", textTransform: "uppercase" }}>
            Enter your password
          </label>
          <input
            ref={inputRef}
            type="password"
            value={value}
            onChange={e => { setValue(e.target.value); setError(false); }}
            onKeyDown={e => e.key === "Enter" && attempt()}
            placeholder="••••••••••"
            style={{
              width: "100%", padding: "14px 18px", fontSize: 20,
              borderRadius: 12, border: `2px solid ${error ? C.rose : C.sand}`,
              fontFamily: "'Lora', Georgia, serif", color: C.text,
              outline: "none", background: C.cream,
              textAlign: "center", letterSpacing: "4px",
              transition: "border-color 0.2s",
              boxSizing: "border-box",
            }}
          />
          {error && (
            <div style={{ color: C.rose, fontSize: 14, marginTop: 8, fontStyle: "italic" }}>
              That's not quite right — try again.
            </div>
          )}
          <button
            onClick={attempt}
            style={{
              marginTop: 20, width: "100%", padding: "15px",
              background: C.bean, color: "white", borderRadius: 12,
              fontSize: 16, fontWeight: 700, cursor: "pointer",
              border: "none", fontFamily: "'Lora', Georgia, serif",
              boxShadow: "0 4px 16px rgba(107,61,30,0.25)",
              transition: "transform 0.15s, box-shadow 0.15s",
            }}
            onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 6px 20px rgba(107,61,30,0.3)"; }}
            onMouseLeave={e => { e.target.style.transform = ""; e.target.style.boxShadow = "0 4px 16px rgba(107,61,30,0.25)"; }}
          >
            Open my budget →
          </button>
        </div>

        <div style={{ marginTop: 24, fontSize: 13, color: C.sandDark, fontStyle: "italic" }}>
          Made with love by your family 🌸
        </div>
      </div>
    </div>
  );
}

// ── EDITABLE AMOUNT FIELD ─────────────────────────────────────────────────────
function AmountField({ value, onChange, highlight }) {
  const [editing, setEditing] = useState(false);
  const [raw, setRaw]         = useState("");
  const inputRef              = useRef(null);

  const startEdit = () => {
    setRaw(value === 0 ? "" : String(value));
    setEditing(true);
    setTimeout(() => { inputRef.current?.select(); }, 10);
  };

  const commit = () => {
    const n = parseFloat(raw.replace(/[^0-9.]/g, ""));
    onChange(isNaN(n) ? 0 : Math.round(n));
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        value={raw}
        onChange={e => setRaw(e.target.value)}
        onBlur={commit}
        onKeyDown={e => { if (e.key === "Enter" || e.key === "Tab") commit(); if (e.key === "Escape") setEditing(false); }}
        style={{
          width: 100, padding: "6px 10px", fontSize: 17, fontWeight: 600,
          textAlign: "right", borderRadius: 8,
          border: `2px solid ${C.sienna}`,
          fontFamily: "'Lora', Georgia, serif", color: C.bean,
          background: "white", outline: "none",
        }}
      />
    );
  }

  return (
    <button
      onClick={startEdit}
      title="Tap to edit"
      style={{
        minWidth: 100, padding: "6px 10px", fontSize: 17, fontWeight: 600,
        textAlign: "right", borderRadius: 8, cursor: "text",
        border: `2px solid ${highlight ? C.sienna : "transparent"}`,
        fontFamily: "'Lora', Georgia, serif",
        color: value === 0 ? C.sandDark : C.bean,
        background: highlight ? C.beanLight : "transparent",
        transition: "all 0.15s",
        display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6,
      }}
      onMouseEnter={e => { e.currentTarget.style.background = C.beanLight; e.currentTarget.style.borderColor = C.sandDark; }}
      onMouseLeave={e => { e.currentTarget.style.background = highlight ? C.beanLight : "transparent"; e.currentTarget.style.borderColor = highlight ? C.sienna : "transparent"; }}
    >
      {fmt$(value)}
      <span style={{ fontSize: 11, color: C.muted, opacity: 0.6 }}>✏️</span>
    </button>
  );
}

// ── ADD ITEM INLINE FORM ──────────────────────────────────────────────────────
function AddItemForm({ onAdd, onCancel, showCategoryField }) {
  const [catName,    setCatName]    = useState("");
  const [itemLabel,  setItemLabel]  = useState("");
  const [itemAmount, setItemAmount] = useState("");
  const firstRef = useRef(null);

  useEffect(() => { firstRef.current?.focus(); }, []);

  const submit = () => {
    const label = itemLabel.trim();
    const cat   = showCategoryField ? catName.trim() : null;
    if (!label) return;
    if (showCategoryField && !cat) return;
    onAdd({ label, amount: Math.round(parseFloat(itemAmount.replace(/[^0-9.]/g, "")) || 0), category: cat });
    setItemLabel("");
    setItemAmount("");
    setCatName("");
  };

  const inputStyle = {
    padding: "9px 12px", fontSize: 14, borderRadius: 8,
    border: `1.5px solid ${C.sand}`, fontFamily: "'Lora', Georgia, serif",
    color: C.text, background: "white", outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div style={{
      background: C.beanLight, borderTop: `1px solid ${C.sand}`,
      padding: "16px 20px", display: "flex", flexDirection: "column", gap: 10,
    }}>
      {showCategoryField && (
        <input
          ref={firstRef}
          type="text"
          placeholder="Category name (e.g. Travel)"
          value={catName}
          onChange={e => setCatName(e.target.value)}
          onKeyDown={e => e.key === "Escape" && onCancel()}
          style={{ ...inputStyle, width: "100%" }}
        />
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <input
          ref={showCategoryField ? undefined : firstRef}
          type="text"
          placeholder="Item name"
          value={itemLabel}
          onChange={e => setItemLabel(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") submit(); if (e.key === "Escape") onCancel(); }}
          style={{ ...inputStyle, flex: 1 }}
        />
        <input
          type="text"
          inputMode="numeric"
          placeholder="$0"
          value={itemAmount}
          onChange={e => setItemAmount(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") submit(); if (e.key === "Escape") onCancel(); }}
          style={{ ...inputStyle, width: 80, textAlign: "right" }}
        />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={submit}
          style={{
            padding: "8px 18px", borderRadius: 20, border: "none",
            background: C.bean, color: "white", fontSize: 13, fontWeight: 700,
            cursor: "pointer", fontFamily: "'Lora', Georgia, serif",
          }}
        >
          {showCategoryField ? "Create category" : "Add item"}
        </button>
        <button
          onClick={onCancel}
          style={{
            padding: "8px 16px", borderRadius: 20, border: `1.5px solid ${C.sandDark}`,
            background: "white", color: C.muted, fontSize: 13,
            cursor: "pointer", fontFamily: "'Lora', Georgia, serif",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

// ── MAIN BUDGET APP ───────────────────────────────────────────────────────────
function BudgetApp({ onLock }) {
  const [income,         setIncome]         = useState(() => loadFromStorage(STORAGE_KEY_INCOME, DEFAULT_INCOME));
  const [expenses,       setExpenses]       = useState(() => loadFromStorage(STORAGE_KEY_EXPENSES, DEFAULT_EXPENSES));
  const [customExpenses, setCustomExpenses] = useState(() => loadCustomFromStorage());
  const [showReset,      setShowReset]      = useState(false);
  const [justSaved,      setJustSaved]      = useState(false);
  // null | "new-category" | <category-name string> (adding item to existing custom cat)
  const [addingTo,       setAddingTo]       = useState(null);

  useEffect(() => {
    saveToStorage(STORAGE_KEY_INCOME, income);
    saveToStorage(STORAGE_KEY_EXPENSES, expenses);
    localStorage.setItem(STORAGE_KEY_CUSTOM, JSON.stringify(customExpenses));
    setJustSaved(true);
    const t = setTimeout(() => setJustSaved(false), 1500);
    return () => clearTimeout(t);
  }, [income, expenses, customExpenses]);

  const updateIncome = (id, amount) => {
    setIncome(prev => prev.map(i => i.id === id ? { ...i, amount } : i));
  };

  const updateExpense = (id, amount) => {
    setExpenses(prev => prev.map(e => e.id === id ? { ...e, amount } : e));
  };

  const updateCustomExpense = (id, amount) => {
    setCustomExpenses(prev => prev.map(e => e.id === id ? { ...e, amount } : e));
  };

  const deleteCustomItem = (id) => {
    setCustomExpenses(prev => prev.filter(e => e.id !== id));
  };

  const addCustomItem = ({ label, amount, category }) => {
    const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setCustomExpenses(prev => [...prev, { id, label, amount, category }]);
    setAddingTo(null);
  };

  const handleReset = () => {
    setIncome(DEFAULT_INCOME.map(d => ({ ...d })));
    setExpenses(DEFAULT_EXPENSES.map(d => ({ ...d })));
    setCustomExpenses([]);
    localStorage.removeItem(STORAGE_KEY_INCOME);
    localStorage.removeItem(STORAGE_KEY_EXPENSES);
    localStorage.removeItem(STORAGE_KEY_CUSTOM);
    setShowReset(false);
  };

  const totalIncome   = income.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const totalExpenses = [...expenses, ...customExpenses].reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const net           = totalIncome - totalExpenses;
  const isShortfall   = net < 0;

  const customCategories = [...new Set(customExpenses.map(e => e.category))];

  return (
    <div style={{ background: C.cream, minHeight: "100vh", fontFamily: "'Lora', Georgia, serif", color: C.text }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,600;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        .row-hover:hover { background: ${C.beanLight} !important; }
      `}</style>

      {/* ── HEADER ── */}
      <div style={{
        position: "sticky", top: 0, zIndex: 100,
        background: C.bean,
        padding: "0 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 64,
        boxShadow: "0 2px 20px rgba(107,61,30,0.3)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 28 }}>🫘</span>
          <div>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 22, fontWeight: 700, color: "white", lineHeight: 1 }}>
              Jean's Beans
            </div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", fontStyle: "italic", marginTop: 1 }}>
              Your budget, your way
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{
            fontSize: 12, color: "rgba(255,255,255,0.55)", fontStyle: "italic",
            opacity: justSaved ? 1 : 0, transition: "opacity 0.4s",
          }}>
            ✓ Saved
          </div>
          <button onClick={onLock} style={{
            padding: "8px 16px", borderRadius: 20, border: "1.5px solid rgba(255,255,255,0.3)",
            background: "transparent", color: "rgba(255,255,255,0.8)", fontSize: 13,
            cursor: "pointer", fontFamily: "'Lora', Georgia, serif",
          }}>
            🔒 Lock
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "40px 24px 120px" }}>

        {/* ── NET RESULT ── */}
        <div style={{
          background: isShortfall
            ? "linear-gradient(135deg, #A8522A, #C4747A)"
            : "linear-gradient(135deg, #3D6B44, #6B8F71)",
          borderRadius: 20, padding: "28px 32px",
          marginBottom: 32,
          boxShadow: `0 8px 32px ${isShortfall ? "rgba(196,116,122,0.35)" : "rgba(61,107,68,0.3)"}`,
          animation: "fadeUp 0.4s ease",
        }}>
          <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 13, textTransform: "uppercase", letterSpacing: "1px", marginBottom: 6 }}>
            {isShortfall ? "Monthly shortfall" : "Monthly surplus"}
          </div>
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 52, fontWeight: 700, color: "white", lineHeight: 1 }}>
            {isShortfall ? "−" : "+"}{fmt$(Math.abs(net))}
          </div>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 14, marginTop: 8, fontStyle: "italic" }}>
            {isShortfall
              ? `Income of ${fmt$(totalIncome)} covers ${Math.round((totalIncome / totalExpenses) * 100)}% of your ${fmt$(totalExpenses)} in expenses`
              : `${fmt$(totalIncome)} income — ${fmt$(totalExpenses)} expenses — ${fmt$(net)} left over`}
          </div>
        </div>

        {/* ── INCOME ── */}
        <Section title="Your Income" emoji="💚">
          {income.map((item, idx) => (
            <LineItem
              key={item.id}
              label={item.label}
              amount={item.amount}
              onChange={v => updateIncome(item.id, v)}
              isLast={idx === income.length - 1}
              defaultAmount={DEFAULT_INCOME.find(d => d.id === item.id)?.amount ?? 0}
            />
          ))}
          <TotalRow label="Total income" value={totalIncome} color={C.deepSage} />
        </Section>

        {/* ── EXPENSES by category ── */}
        <Section title="Your Expenses" emoji="📋">
          {/* Default categories */}
          {CATEGORIES.map((cat, ci) => {
            const items = expenses.filter(e => e.category === cat);
            const catTotal = items.reduce((s, e) => s + (Number(e.amount) || 0), 0);
            return (
              <div key={cat}>
                <div style={{
                  fontSize: 11, fontWeight: 700, color: C.muted,
                  textTransform: "uppercase", letterSpacing: "1.5px",
                  padding: "14px 16px 6px",
                  borderTop: ci > 0 ? `1px solid ${C.sand}` : "none",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                }}>
                  <span>{cat}</span>
                  <span style={{ fontFamily: "'Lora', Georgia, serif", letterSpacing: 0, fontWeight: 600, color: C.sienna }}>
                    {fmt$(catTotal)}
                  </span>
                </div>
                {items.map((item, idx) => (
                  <LineItem
                    key={item.id}
                    label={item.label}
                    amount={item.amount}
                    onChange={v => updateExpense(item.id, v)}
                    isLast={idx === items.length - 1}
                    indent
                    defaultAmount={DEFAULT_EXPENSES.find(d => d.id === item.id)?.amount ?? 0}
                  />
                ))}
              </div>
            );
          })}

          {/* Custom categories */}
          {customCategories.map(cat => {
            const items = customExpenses.filter(e => e.category === cat);
            const catTotal = items.reduce((s, e) => s + (Number(e.amount) || 0), 0);
            const isAddingHere = addingTo === cat;
            return (
              <div key={cat}>
                <div style={{
                  fontSize: 11, fontWeight: 700, color: C.muted,
                  textTransform: "uppercase", letterSpacing: "1.5px",
                  padding: "14px 16px 6px",
                  borderTop: `1px solid ${C.sand}`,
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                }}>
                  <span>{cat}</span>
                  <span style={{ fontFamily: "'Lora', Georgia, serif", letterSpacing: 0, fontWeight: 600, color: C.sienna }}>
                    {fmt$(catTotal)}
                  </span>
                </div>
                {items.map((item, idx) => (
                  <LineItem
                    key={item.id}
                    label={item.label}
                    amount={item.amount}
                    onChange={v => updateCustomExpense(item.id, v)}
                    isLast={idx === items.length - 1 && !isAddingHere}
                    indent
                    defaultAmount={0}
                    onDelete={() => deleteCustomItem(item.id)}
                  />
                ))}
                {isAddingHere ? (
                  <AddItemForm
                    showCategoryField={false}
                    onAdd={({ label, amount }) => addCustomItem({ label, amount, category: cat })}
                    onCancel={() => setAddingTo(null)}
                  />
                ) : (
                  <button
                    onClick={() => setAddingTo(cat)}
                    style={{
                      display: "block", width: "100%",
                      padding: "9px 28px", textAlign: "left",
                      border: "none", borderTop: `1px dashed ${C.sand}`,
                      background: "transparent", color: C.sienna,
                      fontSize: 13, cursor: "pointer",
                      fontFamily: "'Lora', Georgia, serif", fontStyle: "italic",
                    }}
                  >
                    + Add item to {cat}
                  </button>
                )}
              </div>
            );
          })}

          {/* Add new category */}
          {addingTo === "new-category" ? (
            <AddItemForm
              showCategoryField
              onAdd={({ label, amount, category }) => addCustomItem({ label, amount, category })}
              onCancel={() => setAddingTo(null)}
            />
          ) : (
            <div style={{ borderTop: `1px solid ${C.sand}`, padding: "12px 16px" }}>
              <button
                onClick={() => setAddingTo("new-category")}
                style={{
                  padding: "9px 20px", borderRadius: 20,
                  border: `1.5px dashed ${C.sandDark}`,
                  background: "transparent", color: C.sienna,
                  fontSize: 13, cursor: "pointer",
                  fontFamily: "'Lora', Georgia, serif", fontStyle: "italic",
                }}
              >
                + Add a category
              </button>
            </div>
          )}

          <TotalRow label="Total expenses" value={totalExpenses} color={C.rust} />
        </Section>

        {/* ── RESET ── */}
        <div style={{ textAlign: "center", marginTop: 32 }}>
          {!showReset ? (
            <button
              onClick={() => setShowReset(true)}
              style={{
                padding: "10px 24px", borderRadius: 20,
                border: `1.5px solid ${C.sandDark}`,
                background: "transparent", color: C.muted,
                fontSize: 14, cursor: "pointer",
                fontFamily: "'Lora', Georgia, serif",
              }}
            >
              Reset to original amounts
            </button>
          ) : (
            <div style={{ background: "white", borderRadius: 16, padding: "20px 24px", boxShadow: "0 2px 16px rgba(0,0,0,0.08)", display: "inline-block" }}>
              <div style={{ fontSize: 15, color: C.text, marginBottom: 14 }}>
                This will reset all amounts back to the original numbers and remove any custom categories. Are you sure?
              </div>
              <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                <button onClick={() => setShowReset(false)} style={{ padding: "9px 20px", borderRadius: 20, border: `1.5px solid ${C.sand}`, background: "white", color: C.muted, fontSize: 14, cursor: "pointer", fontFamily: "'Lora', Georgia, serif" }}>
                  Cancel
                </button>
                <button onClick={handleReset} style={{ padding: "9px 20px", borderRadius: 20, border: "none", background: C.rust, color: "white", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'Lora', Georgia, serif" }}>
                  Yes, reset
                </button>
              </div>
            </div>
          )}
        </div>

        <div style={{ textAlign: "center", marginTop: 40, fontSize: 13, color: C.sandDark, fontStyle: "italic" }}>
          Changes save automatically — your numbers are always here when you come back. 🫘
        </div>
      </div>
    </div>
  );
}

// ── SECTION WRAPPER ───────────────────────────────────────────────────────────
function Section({ title, emoji, children }) {
  return (
    <div style={{
      background: "white", borderRadius: 20,
      boxShadow: "0 2px 20px rgba(107,61,30,0.07)",
      marginBottom: 24, overflow: "hidden",
    }}>
      <div style={{
        padding: "20px 24px 16px",
        borderBottom: `1px solid ${C.sand}`,
        display: "flex", alignItems: "center", gap: 10,
      }}>
        <span style={{ fontSize: 20 }}>{emoji}</span>
        <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 22, fontWeight: 700, color: C.bean }}>
          {title}
        </span>
      </div>
      <div>{children}</div>
    </div>
  );
}

// ── LINE ITEM ROW ─────────────────────────────────────────────────────────────
function LineItem({ label, amount, onChange, isLast, indent, defaultAmount, onDelete }) {
  const changed = amount !== defaultAmount;
  return (
    <div
      className="row-hover"
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: indent ? "10px 20px 10px 28px" : "12px 20px",
        borderBottom: isLast ? "none" : `1px solid ${C.sand}`,
        background: changed ? C.beanLight : "transparent",
        transition: "background 0.2s",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
        {changed && !onDelete && (
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.sienna, flexShrink: 0 }} title="You've changed this amount" />
        )}
        <span style={{
          fontSize: 15, color: C.text, lineHeight: 1.4,
          paddingLeft: (changed && !onDelete) ? 0 : 14,
        }}>
          {label}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <AmountField value={amount} onChange={onChange} highlight={changed} />
        {onDelete && (
          <button
            onClick={onDelete}
            title="Remove this item"
            style={{
              width: 24, height: 24, borderRadius: "50%",
              border: `1.5px solid ${C.sandDark}`,
              background: "white", color: C.muted,
              fontSize: 14, lineHeight: 1, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, padding: 0,
            }}
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}

// ── TOTAL ROW ─────────────────────────────────────────────────────────────────
function TotalRow({ label, value, color }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "16px 20px",
      borderTop: `2px solid ${C.sand}`,
      background: C.beanLight,
    }}>
      <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 17, fontWeight: 700, color: C.bean }}>
        {label}
      </span>
      <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 26, fontWeight: 700, color }}>
        {fmt$(value)}
      </span>
    </div>
  );
}

// ── ROOT ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem("jeansbeans_auth") === "1");

  const unlock = () => {
    sessionStorage.setItem("jeansbeans_auth", "1");
    setUnlocked(true);
  };

  const lock = () => {
    sessionStorage.removeItem("jeansbeans_auth");
    setUnlocked(false);
  };

  if (!unlocked) return <PasswordGate onUnlock={unlock} />;
  return <BudgetApp onLock={lock} />;
}
