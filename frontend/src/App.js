import React, { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const [foods, setFoods] = useState({});
  const [customFoods, setCustomFoods] = useState(() => {
    return JSON.parse(localStorage.getItem("customFoods")) || [];
  });
  const [meal, setMeal] = useState([]);
  const [food, setFood] = useState("");
  const [qty, setQty] = useState(100);
  const [removedItems, setRemovedItems] = useState([]);
  const [goal, setGoal] = useState(() => {
    return parseInt(localStorage.getItem("dailyGoal")) || 2000;
  });
  const [streak, setStreak] = useState(() => {
    return parseInt(localStorage.getItem("streak")) || 0;
  });
  const [message, setMessage] = useState("");

  // Fetch foods from backend
  useEffect(() => {
    fetch("http://127.0.0.1:5000/foods")
      .then((res) => res.json())
      .then((data) => setFoods(data));
  }, []);

  // Save custom foods
  useEffect(() => {
    localStorage.setItem("customFoods", JSON.stringify(customFoods));
  }, [customFoods]);

  // Save streak and goal
  useEffect(() => {
    localStorage.setItem("streak", streak);
    localStorage.setItem("dailyGoal", goal);
  }, [streak, goal]);

  const allFoods = { ...foods };
  customFoods.forEach((f) => (allFoods[f.name] = f.cal));

  const addFood = () => {
    if (!food || qty <= 0) return;
    setMeal([...meal, { name: food, cal: allFoods[food], quantity: qty }]);
    setFood(""); // Reset dropdown after adding
    setQty(100);
  };

  const removeFood = (index) => {
    const removed = meal[index];
    setRemovedItems([...removedItems, removed]);
    setMeal(meal.filter((_, i) => i !== index));
  };

  const undoRemove = () => {
    if (removedItems.length === 0) return;
    const last = removedItems[removedItems.length - 1];
    setMeal([...meal, last]);
    setRemovedItems(removedItems.slice(0, -1));
  };

  const addCustomFood = (name, cal) => {
    if (!name || cal <= 0) return;
    setCustomFoods([...customFoods, { name, cal }]);
  };

  const deleteCustomFood = (name) => {
    setCustomFoods(customFoods.filter((f) => f.name !== name));
  };

  const calculateTotal = () => {
    const total = meal.reduce((sum, item) => {
      return sum + (item.cal * item.quantity) / 100;
    }, 0);

    if (total > goal) {
      setMessage(`⚠️ Daily calorie limit exceeded! (${total.toFixed(2)} kcal)`);
      setStreak(0); // Reset streak
    } else {
      setMessage(`✅ Total calories: ${total.toFixed(2)} kcal`);
      setStreak(streak + 1); // Increment streak
    }
  };

  return (
    <div className="container">
      <h1>🥗 Diet Tracker</h1>

      {/* Manage custom foods */}
      <div className="section">
        <h2>Manage Custom Foods</h2>
        <CustomFoodForm onAdd={addCustomFood} />
        <ul>
          {customFoods.map((f, i) => (
            <li key={i}>
              {f.name} — {f.cal} cal/100g
              <button onClick={() => deleteCustomFood(f.name)}>Delete</button>
            </li>
          ))}
        </ul>
      </div>

      {/* Meal input */}
      <div className="section">
        <h2>Add to Meal</h2>
        <select value={food} onChange={(e) => setFood(e.target.value)}>
          <option value="">-- Choose food --</option>
          {Object.entries(allFoods).map(([name, cal], i) => (
            <option key={i} value={name}>
              {name}
            </option>
          ))}
        </select>
        <input
          type="number"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
        />
        g
        <button onClick={addFood}>Add</button>
        <button onClick={() => setMeal([])}>Clear Meal</button>
        <button onClick={undoRemove} disabled={removedItems.length === 0}>
          Undo Remove
        </button>
      </div>

      {/* Meal list */}
      <div className="section">
        <h2>Meal Items</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>cal/100g</th>
              <th>Quantity (g)</th>
              <th>Calories</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {meal.map((item, i) => (
              <tr key={i}>
                <td>{item.name}</td>
                <td>{item.cal}</td>
                <td>{item.quantity}</td>
                <td>{((item.cal * item.quantity) / 100).toFixed(2)}</td>
                <td>
                  <button onClick={() => removeFood(i)}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Goal and Streak */}
      <div className="section">
        <h2>Daily Goal</h2>
        <input
          type="number"
          value={goal}
          onChange={(e) => setGoal(parseInt(e.target.value))}
        />{" "}
        kcal
        <p>🔥 Streak: {streak} days</p>
      </div>

      {/* Total Calories */}
      <div className="section">
        <button onClick={calculateTotal}>Calculate</button>
        <p>{message}</p>
      </div>
    </div>
  );
}

// Small form for adding custom food
function CustomFoodForm({ onAdd }) {
  const [name, setName] = useState("");
  const [cal, setCal] = useState("");

  const handleAdd = () => {
    onAdd(name, parseInt(cal));
    setName("");
    setCal("");
  };

  return (
    <div>
      <input
        type="text"
        placeholder="Custom food name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        type="number"
        placeholder="cal/100g"
        value={cal}
        onChange={(e) => setCal(e.target.value)}
      />
      <button onClick={handleAdd}>Add Custom</button>
    </div>
  );
}
