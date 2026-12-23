import { useEffect, useState } from "react";
import type { Trip } from "../routes/trips";
import {
  getTrips,
  addTrip,
  updateTrip,
  deleteTrip,
} from "../routes/trips";

export default function Trips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);

  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budget, setBudget] = useState("0");

  async function loadTrips() {
    try {
      setError("");
      const data = await getTrips();
      setTrips(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load trips."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTrips();
  }, []);

  function resetForm() {
    setName("");
    setStartDate("");
    setEndDate("");
    setBudget("0");
    setEditingTrip(null);
    setShowForm(false);
  }

  function openNewTripForm() {
    resetForm();
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function handleEdit(trip: Trip) {
    setEditingTrip(trip);
    setName(trip.name);
    setStartDate(trip.start_date);
    setEndDate(trip.end_date);
    setBudget(String(trip.budget));
    setShowForm(true);
    setError("");
    setMessage("");
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (endDate < startDate) {
      setError("The end date cannot be before the start date.");
      return;
    }

    const tripData = {
      name: name.trim(),
      start_date: startDate,
      end_date: endDate,
      budget: Number(budget),
    };

    try {
      if (editingTrip) {
        await updateTrip(editingTrip.id, tripData);
        setMessage("Trip updated successfully!");
      } else {
        await addTrip(tripData);
        setMessage("Trip added successfully!");
      }

      resetForm();
      await loadTrips();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this trip?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      await deleteTrip(id);
      setMessage("Trip deleted successfully!");
      await loadTrips();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete trip."
      );
    }
  }

  function formatDate(date: string) {
    return new Date(`${date}T12:00:00`).toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
  }

  function formatBudget(amount: number) {
    return Number(amount).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    });
  }

  function getTripStatus(trip: Trip) {
    const today = new Date().toISOString().split("T")[0];

    if (trip.end_date < today) return "Completed";
    if (trip.start_date > today) return "Upcoming";
    return "In progress";
  }

  if (loading) {
    return <p className="loading-message">Loading your trips...</p>;
  }

  return (
    <section className="trips-page">
      <div className="trips-heading">
        <div>
          <p className="trips-description">
            Plan your next adventure and keep all your trips organized.
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={openNewTripForm}
        >
          + Add Trip
        </button>
      </div>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="success-message" role="status">
          {message}
        </p>
      )}

      {showForm && (
        <div className="form-card trip-form-card">
          <div className="trip-form-heading">
            <div>
              <h2>{editingTrip ? "Edit your trip" : "Plan a new trip"}</h2>
              <p>Fill in the details of your adventure.</p>
            </div>

            <button
              type="button"
              className="trip-close-button"
              aria-label="Close form"
              onClick={resetForm}
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field form-field-full">
                <label htmlFor="trip-name">Trip name</label>
                <input
                  id="trip-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Summer in Italy"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="start-date">Start date</label>
                <input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="end-date">End date</label>
                <input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  min={startDate || undefined}
                  required
                />
              </div>

              <div className="form-field form-field-full">
                <label htmlFor="trip-budget">Estimated budget ($)</label>
                <input
                  id="trip-budget"
                  type="number"
                  min="0"
                  step="0.01"
                  value={budget}
                  onChange={(event) => setBudget(event.target.value)}
                  placeholder="e.g. 1500"
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button type="submit" className="primary-button">
                {editingTrip ? "Save Changes" : "Create Trip"}
              </button>
            </div>
          </form>
        </div>
      )}

      {trips.length === 0 ? (
        <div className="trips-empty">
          <div className="trips-empty-icon">✈</div>
          <h2>Your next adventure starts here</h2>
          <p>
            You haven't planned any trips yet. Create your first trip
            to get started.
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={openNewTripForm}
          >
            + Plan a Trip
          </button>
        </div>
      ) : (
        <div className="trips-grid">
          {trips.map((trip) => {
            const status = getTripStatus(trip);

            return (
              <article className="trip-card" key={trip.id}>
                <div className="trip-card-banner">
                  <span className="trip-card-plane">✈</span>

                  <span
                    className={`trip-status trip-status-${status
                      .toLowerCase()
                      .replace(" ", "-")}`}
                  >
                    {status}
                  </span>
                </div>

                <div className="trip-card-content">
                  <h2>{trip.name}</h2>

                  <div className="trip-card-detail">
                    <span className="trip-detail-icon">▦</span>
                    <span>
                      {formatDate(trip.start_date)}
                      <span className="trip-date-separator"> — </span>
                      {formatDate(trip.end_date)}
                    </span>
                  </div>

                  <div className="trip-card-budget">
                    <div>
                      <span className="trip-budget-label">
                        Planned budget
                      </span>
                      <strong>{formatBudget(trip.budget)}</strong>
                    </div>

                    <span className="trip-budget-icon">$</span>
                  </div>

                  <div className="trip-card-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => handleEdit(trip)}
                    >
                      Edit trip
                    </button>

                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => void handleDelete(trip.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
