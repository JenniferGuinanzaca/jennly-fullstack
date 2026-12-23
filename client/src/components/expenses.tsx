import { useEffect, useState } from "react";
import type { Expense } from "../routes/expenses";
import { getTrips } from "../routes/trips";
import type { Trip } from "../routes/trips";
import {
  getExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
} from "../routes/expenses";

const categories = [
  "Accommodation",
  "Transportation",
  "Food",
  "Activities",
  "Shopping",
  "Other",
];

export default function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] =
    useState<Expense | null>(null);

  const [tripId, setTripId] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Other");
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState("");

  async function loadData() {
    try {
      setError("");

      const tripData = await getTrips();

      const expenseResults = await Promise.all(
        tripData.map((trip) => getExpenses(trip.id))
      );

      setTrips(tripData);
      setExpenses(expenseResults.flat());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong loading expenses."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  function resetForm() {
    setTripId("");
    setDescription("");
    setCategory("Other");
    setAmount("");
    setExpenseDate("");
    setEditingExpense(null);
    setShowForm(false);
  }

  function startEditing(expense: Expense) {
    setEditingExpense(expense);
    setTripId(expense.trip_id.toString());
    setDescription(expense.description);
    setCategory(expense.category);
    setAmount(expense.amount.toString());
    setExpenseDate(expense.expense_date);
    setShowForm(true);
    setMessage("");
    setError("");
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!tripId) {
      setError("Please choose a trip.");
      return;
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Please enter an amount greater than zero.");
      return;
    }

    try {
      const expenseData = {
        description: description.trim(),
        category,
        amount: numericAmount,
        expense_date: expenseDate,
      };

      if (editingExpense) {
        await updateExpense(editingExpense.id, expenseData);
        setMessage("Expense updated successfully!");
      } else {
        await addExpense({
          trip_id: Number(tripId),
          ...expenseData,
        });
        setMessage("Expense added successfully!");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong saving the expense."
      );
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await deleteExpense(id);
      setMessage("Expense deleted successfully!");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong deleting the expense."
      );
    }
  }

  const totalSpent = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  if (loading) {
    return <p>Loading your expenses...</p>;
  }

  return (
    <section>
      <h2>My Expenses</h2>
      <p>Keep track of how much you spend on your trips.</p>

      <h3>
        Total spent: $
        {totalSpent.toFixed(2)}
      </h3>

      <button
        type="button"
        onClick={() => {
          resetForm();
          setShowForm(true);
          setMessage("");
          setError("");
        }}
      >
        + Add Expense
      </button>

      {message && <p>{message}</p>}
      {error && <p role="alert">{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit}>
          <h3>
            {editingExpense ? "Edit Expense" : "Add an Expense"}
          </h3>

          <label htmlFor="expenseDescription">
            Description
          </label>
          <input
            id="expenseDescription"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            placeholder="e.g. Hotel in Rome"
            required
          />

          <label htmlFor="expenseTrip">Trip</label>
          <select
            id="expenseTrip"
            value={tripId}
            onChange={(event) => setTripId(event.target.value)}
            required
          >
            <option value="">Choose a trip</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.name}
              </option>
            ))}
          </select>

          <label htmlFor="expenseCategory">Category</label>
          <select
            id="expenseCategory"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label htmlFor="expenseAmount">Amount ($)</label>
          <input
            id="expenseAmount"
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="e.g. 125.50"
            required
          />

          <label htmlFor="expenseDate">Expense Date</label>
          <input
            id="expenseDate"
            type="date"
            value={expenseDate}
            onChange={(event) =>
              setExpenseDate(event.target.value)
            }
            required
          />

          <button type="submit">
            {editingExpense ? "Save Changes" : "Add Expense"}
          </button>

          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        </form>
      )}

      {expenses.length === 0 ? (
        <p>You haven't added any expenses yet.</p>
      ) : (
        <div>
          {expenses.map((expense) => {
            const trip = trips.find(
              (item) => item.id === expense.trip_id
            );

            return (
              <article key={expense.id}>
                <h3>{expense.description}</h3>

                <p>Trip: {trip?.name ?? "Unknown trip"}</p>
                <p>Category: {expense.category}</p>
                <p>Amount: ${Number(expense.amount).toFixed(2)}</p>
                <p>Date: {expense.expense_date}</p>

                <button
                  type="button"
                  onClick={() => startEditing(expense)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => void handleDelete(expense.id)}
                >
                  Delete
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
