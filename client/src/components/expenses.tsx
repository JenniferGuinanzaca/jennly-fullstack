import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Expense } from "../routes/expenses";
import type { Trip } from "../routes/trips";
import { getTrips } from "../routes/trips";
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
  const [saving, setSaving] = useState(false);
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

  function openAddForm() {
    resetForm();
    setShowForm(true);
    setError("");
    setMessage("");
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!tripId) {
      setError("Please choose a trip.");
      return;
    }

    if (!description.trim()) {
      setError("Please enter an expense description.");
      return;
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Please enter an amount greater than zero.");
      return;
    }

    if (!expenseDate) {
      setError("Please choose an expense date.");
      return;
    }

    try {
      setSaving(true);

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
    } finally {
      setSaving(false);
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

  function getTripName(id: number) {
    return trips.find((trip) => trip.id === id)?.name ?? "Unknown trip";
  }

  function formatDate(date: string) {
    return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  if (loading) {
    return <div className="simple-expenses-loading">Loading expenses...</div>;
  }

  return (
    <section className="simple-expenses">
      <div className="simple-expenses-intro">
        <p>Keep track of what you spend on your trips.</p>

        <button
          type="button"
          className="primary-button"
          onClick={openAddForm}
          disabled={trips.length === 0}
        >
          + Add expense
        </button>
      </div>

      {trips.length === 0 && (
        <div className="simple-expenses-notice">
          Add a trip first before recording an expense.
        </div>
      )}

      {error && <div className="error-message">{error}</div>}
      {message && <div className="success-message">{message}</div>}

      <div className="simple-expenses-total">
        <div>
          <span className="simple-expenses-total-label">TOTAL SPENT</span>
          <h2>${totalSpent.toFixed(2)}</h2>
          <p>
            {expenses.length}{" "}
            {expenses.length === 1 ? "expense recorded" : "expenses recorded"}
          </p>
        </div>

        <div className="simple-expenses-total-icon">$</div>
      </div>

      {showForm && (
        <div className="simple-expense-form">
          <div className="simple-expense-form-heading">
            <div>
              <h3>{editingExpense ? "Edit expense" : "Add an expense"}</h3>
              <p>Enter the details of your purchase.</p>
            </div>

            <button
              type="button"
              className="simple-expense-close"
              onClick={resetForm}
              aria-label="Close form"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field form-field-full">
                <label htmlFor="expense-description">Description</label>
                <input
                  id="expense-description"
                  type="text"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="e.g. Hotel in Rome"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="expense-trip">Trip</label>
                <select
                  id="expense-trip"
                  value={tripId}
                  onChange={(event) => setTripId(event.target.value)}
                  disabled={Boolean(editingExpense)}
                  required
                >
                  <option value="">Choose a trip</option>
                  {trips.map((trip) => (
                    <option key={trip.id} value={trip.id}>
                      {trip.name}
                    </option>
                  ))}
                </select>
                {editingExpense && (
                  <span className="simple-expense-help">
                    The trip linked to this expense can't be changed here.
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="expense-category">Category</label>
                <select
                  id="expense-category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="expense-amount">Amount ($)</label>
                <input
                  id="expense-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="125.50"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="expense-date">Expense date</label>
                <input
                  id="expense-date"
                  type="date"
                  value={expenseDate}
                  onChange={(event) => setExpenseDate(event.target.value)}
                  required
                />
              </div>
            </div>

            <div className="simple-expense-form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingExpense
                    ? "Save changes"
                    : "Add expense"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="simple-expense-list-section">
        <div className="simple-expense-list-heading">
          <h3>All expenses</h3>
          <span>{expenses.length} total</span>
        </div>

        {expenses.length === 0 ? (
          <div className="simple-expenses-empty">
            <div className="simple-expenses-empty-icon">$</div>
            <h3>No expenses yet</h3>
            <p>
              Your recorded travel expenses will appear here.
            </p>

            {trips.length > 0 && (
              <button
                type="button"
                className="secondary-button"
                onClick={openAddForm}
              >
                Add your first expense
              </button>
            )}
          </div>
        ) : (
          <div className="simple-expense-list">
            {[...expenses]
              .sort((a, b) =>
                b.expense_date.localeCompare(a.expense_date)
              )
              .map((expense) => (
                <article
                  className="simple-expense-item"
                  key={expense.id}
                >
                  <div className="simple-expense-icon">
                    {expense.category === "Food"
                      ? "F"
                      : expense.category === "Transportation"
                        ? "T"
                        : expense.category === "Accommodation"
                          ? "A"
                          : expense.category === "Activities"
                            ? "✦"
                            : expense.category === "Shopping"
                              ? "S"
                              : "$"}
                  </div>

                  <div className="simple-expense-info">
                    <h4>{expense.description}</h4>
                    <p>
                      {expense.category} · {getTripName(expense.trip_id)}
                    </p>
                    <span>{formatDate(expense.expense_date)}</span>
                  </div>

                  <div className="simple-expense-right">
                    <strong>${Number(expense.amount).toFixed(2)}</strong>

                    <div className="simple-expense-actions">
                      <button
                        type="button"
                        onClick={() => startEditing(expense)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="simple-expense-delete"
                        onClick={() => void handleDelete(expense.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}