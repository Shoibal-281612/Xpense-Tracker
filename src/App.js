import React, { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./App.css";
// The main application component
const App = () => {
  // State for the wallet balance and expenses
  const [walletBalance, setWalletBalance] = useState(5000);
  const [expenses, setExpenses] = useState([]);

  // State for controlling modals
  const [isAddIncomeModalOpen, setAddIncomeModalOpen] = useState(false);
  const [isAddExpenseModalOpen, setAddExpenseModalOpen] = useState(false);
  const [isEditExpenseModalOpen, setEditExpenseModalOpen] = useState(false);

  // State for form inputs
  const [incomeAmount, setIncomeAmount] = useState("");
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expensePrice, setExpensePrice] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("Food");
  const [expenseDate, setExpenseDate] = useState("");
  const [editingExpenseId, setEditingExpenseId] = useState(null);

  // State for displaying alert messages
  const [alertMessage, setAlertMessage] = useState("");

  // Categories for the dropdown and charts
  const categories = ["Food", "Travel", "Shopping", "Entertainment", "Other"];
  const colors = ["#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#f15bb5"];

  // Effect to load data from localStorage on initial render
  useEffect(() => {
    try {
      const storedBalance = localStorage.getItem("walletBalance");
      const storedExpenses = localStorage.getItem("expenses");
      if (storedBalance) {
        setWalletBalance(parseFloat(storedBalance));
      }
      if (storedExpenses) {
        setExpenses(JSON.parse(storedExpenses));
      }
    } catch (error) {
      console.error("Failed to load from local storage:", error);
    }
  }, []);

  // Effect to save data to localStorage whenever walletBalance or expenses change
  useEffect(() => {
    try {
      localStorage.setItem("walletBalance", walletBalance);
      localStorage.setItem("expenses", JSON.stringify(expenses));
    } catch (error) {
      console.error("Failed to save to local storage:", error);
    }
  }, [walletBalance, expenses]);

  // Function to show a temporary alert message
  const showAlert = (message) => {
    setAlertMessage(message);
    setTimeout(() => setAlertMessage(""), 3000);
  };

  // --- Wallet Balance Logic ---
  const handleAddIncome = (e) => {
    e.preventDefault();
    const amount = parseFloat(incomeAmount);
    if (amount > 0) {
      setWalletBalance((prevBalance) => prevBalance + amount);
      setIncomeAmount("");
      setAddIncomeModalOpen(false);
    }
  };

  // --- Expense Logic ---
  const handleAddExpense = (e) => {
    e.preventDefault();
    const price = parseFloat(expensePrice);

    if (!expenseTitle || !expensePrice || !expenseCategory || !expenseDate) {
      showAlert("All fields are required.");
      return;
    }

    if (price <= 0) {
      showAlert("Price must be a positive number.");
      return;
    }

    if (price > walletBalance) {
      showAlert("Insufficient wallet balance!");
      return;
    }

    const newExpense = {
      id: Date.now(),
      title: expenseTitle,
      price: price,
      category: expenseCategory,
      date: expenseDate,
    };

    setExpenses((prevExpenses) => [...prevExpenses, newExpense]);
    setWalletBalance((prevBalance) => prevBalance - price);

    // Clear form fields
    setExpenseTitle("");
    setExpensePrice("");
    setExpenseCategory("Food");
    setExpenseDate("");
    setAddExpenseModalOpen(false);
  };

  const handleEditExpense = (e) => {
    e.preventDefault();
    const updatedPrice = parseFloat(expensePrice);

    if (!expenseTitle || !expensePrice || !expenseCategory || !expenseDate) {
      showAlert("All fields are required.");
      return;
    }

    const oldExpense = expenses.find((exp) => exp.id === editingExpenseId);
    if (!oldExpense) return;

    // Calculate new balance
    const newBalance = walletBalance + oldExpense.price - updatedPrice;

    if (newBalance < 0) {
      showAlert("Insufficient wallet balance!");
      return;
    }

    const updatedExpenses = expenses.map((exp) =>
      exp.id === editingExpenseId
        ? {
            ...exp,
            title: expenseTitle,
            price: updatedPrice,
            category: expenseCategory,
            date: expenseDate,
          }
        : exp
    );

    setExpenses(updatedExpenses);
    setWalletBalance(newBalance);

    // Clear form fields
    setExpenseTitle("");
    setExpensePrice("");
    setExpenseCategory("Food");
    setExpenseDate("");
    setEditingExpenseId(null);
    setEditExpenseModalOpen(false);
  };

  const handleDeleteExpense = (id) => {
    const expenseToDelete = expenses.find((exp) => exp.id === id);
    if (expenseToDelete) {
      setWalletBalance((prevBalance) => prevBalance + expenseToDelete.price);
      setExpenses((prevExpenses) =>
        prevExpenses.filter((exp) => exp.id !== id)
      );
    }
  };

  const openEditModal = (expense) => {
    setEditingExpenseId(expense.id);
    setExpenseTitle(expense.title);
    setExpensePrice(expense.price);
    setExpenseCategory(expense.category);
    setExpenseDate(expense.date);
    setEditExpenseModalOpen(true);
  };

  // --- Chart Data Preparation ---
  const getPieChartData = () => {
    const categoryTotals = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.price;
      return acc;
    }, {});
    return Object.keys(categoryTotals).map((category) => ({
      name: category,
      value: categoryTotals[category],
    }));
  };

  const getBarChartData = () => {
    const categoryTrends = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.price;
      return acc;
    }, {});
    return Object.keys(categoryTrends).map((category) => ({
      category: category,
      spending: categoryTrends[category],
    }));
  };

  return (
    <div className="min-h-screen bg-gray-900 font-sans">
      <div className="container p-8">
        <header className="mb-8">
          <h1 className="text-4xl font-extrabold text-white text-center">
            Expense Tracker
          </h1>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Wallet Balance Card */}
          <div className="p-8 bg-gray-700 rounded-3xl shadow-lg flex flex-col items-center justify-center">
            <h2 className="text-2xl font-bold text-gray-200">Wallet Balance</h2>
            <span className="text-4xl font-extrabold text-green-400 mt-2">
              ₹{walletBalance.toFixed(2)}
            </span>
            <button
              onClick={() => setAddIncomeModalOpen(true)}
              className="w-full mt-4 py-3 px-6 rounded-full bg-green-600 hover:bg-green-700 text-white font-bold transition duration-300"
            >
              + Add Income
            </button>
          </div>

          {/* Expenses Card */}
          <div className="p-8 bg-gray-700 rounded-3xl shadow-lg flex flex-col items-center justify-center">
            <h2 className="text-2xl font-bold text-gray-200">Total Expenses</h2>
            <span className="text-4xl font-extrabold text-red-400 mt-2">
              ₹{expenses.reduce((sum, exp) => sum + exp.price, 0).toFixed(2)}
            </span>
            <button
              onClick={() => setAddExpenseModalOpen(true)}
              className="w-full mt-4 py-3 px-6 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold transition duration-300"
            >
              + Add Expense
            </button>
          </div>

          {/* Expense Summary Chart */}
          <div className="p-6 bg-gray-700 rounded-2xl shadow-lg">
            <h3 className="text-xl font-bold text-gray-300 mb-4 text-center">
              Expense Summary
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={getPieChartData()}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {getPieChartData().map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={colors[index % colors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Recent Transactions */}
          <div className="p-6 bg-gray-700 rounded-2xl shadow-lg">
            <h3 className="text-xl font-bold text-gray-300 mb-4">
              Recent Transactions
            </h3>
            <div className="space-y-4">
              {expenses.length === 0 ? (
                <p className="text-gray-400 text-center">No transactions!</p>
              ) : (
                expenses
                  .slice(-3)
                  .reverse()
                  .map((exp) => (
                    <div
                      key={exp.id}
                      className="flex justify-between items-center p-4 bg-gray-800 rounded-lg shadow-sm"
                    >
                      <div className="flex-1">
                        <div className="font-bold text-white">{exp.title}</div>
                        <div className="text-sm text-gray-400">{exp.date}</div>
                      </div>
                      <span className="text-red-400 font-semibold">
                        ₹{exp.price.toFixed(2)}
                      </span>
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* Top Expenses (Bar Chart) */}
          <div className="p-6 bg-gray-700 rounded-2xl shadow-lg">
            <h3 className="text-xl font-bold text-gray-300 mb-4">
              Top Expenses
            </h3>
            <div className="space-y-4">
              {getBarChartData()
                .filter((d) => d.spending > 0)
                .map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center text-white"
                  >
                    <span className="font-medium text-gray-200">
                      {item.category}
                    </span>
                    <span className="font-bold">
                      ₹{item.spending.toFixed(2)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Modals and Alert (same as before) */}
        {isAddIncomeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-gray-700 p-8 rounded-xl shadow-xl w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold text-white">Add Income</h3>
                <button
                  onClick={() => setAddIncomeModalOpen(false)}
                  className="text-gray-400 hover:text-white text-3xl"
                >
                  &times;
                </button>
              </div>
              <form onSubmit={handleAddIncome} className="space-y-4">
                <div>
                  <label htmlFor="incomeAmount" className="sr-only">
                    Income Amount
                  </label>
                  <input
                    type="number"
                    id="incomeAmount"
                    name="incomeAmount"
                    value={incomeAmount}
                    onChange={(e) => setIncomeAmount(e.target.value)}
                    placeholder="Income Amount"
                    className="input-field"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition duration-300"
                >
                  Add Balance
                </button>
              </form>
            </div>
          </div>
        )}

        {isAddExpenseModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-gray-700 p-8 rounded-xl shadow-xl w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold text-white">
                  Add New Expense
                </h3>
                <button
                  onClick={() => setAddExpenseModalOpen(false)}
                  className="text-gray-400 hover:text-white text-3xl"
                >
                  &times;
                </button>
              </div>
              <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                  <label htmlFor="title" className="sr-only">
                    Title
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={expenseTitle}
                    onChange={(e) => setExpenseTitle(e.target.value)}
                    placeholder="Title"
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="price" className="sr-only">
                    Price
                  </label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={expensePrice}
                    onChange={(e) => setExpensePrice(e.target.value)}
                    placeholder="Price"
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="category" className="sr-only">
                    Category
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={expenseCategory}
                    onChange={(e) => setExpenseCategory(e.target.value)}
                    className="input-field"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="date" className="sr-only">
                    Date
                  </label>
                  <input
                    type="date"
                    id="date"
                    name="date"
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition duration-300"
                >
                  Add Expense
                </button>
              </form>
            </div>
          </div>
        )}

        {isEditExpenseModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-gray-700 p-8 rounded-xl shadow-xl w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold text-white">Edit Expense</h3>
                <button
                  onClick={() => setEditExpenseModalOpen(false)}
                  className="text-gray-400 hover:text-white text-3xl"
                >
                  &times;
                </button>
              </div>
              <form onSubmit={handleEditExpense} className="space-y-4">
                <div>
                  <label htmlFor="editTitle" className="sr-only">
                    Title
                  </label>
                  <input
                    type="text"
                    id="editTitle"
                    name="title"
                    value={expenseTitle}
                    onChange={(e) => setExpenseTitle(e.target.value)}
                    placeholder="Title"
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="editPrice" className="sr-only">
                    Price
                  </label>
                  <input
                    type="number"
                    id="editPrice"
                    name="price"
                    value={expensePrice}
                    onChange={(e) => setExpensePrice(e.target.value)}
                    placeholder="Price"
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="editCategory" className="sr-only">
                    Category
                  </label>
                  <select
                    id="editCategory"
                    name="category"
                    value={expenseCategory}
                    onChange={(e) => setExpenseCategory(e.target.value)}
                    className="input-field"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="editDate" className="sr-only">
                    Date
                  </label>
                  <input
                    type="date"
                    id="editDate"
                    name="date"
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition duration-300"
                >
                  Save Changes
                </button>
              </form>
            </div>
          </div>
        )}

        {alertMessage && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-full shadow-lg z-50 transition-all duration-300">
            {alertMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
