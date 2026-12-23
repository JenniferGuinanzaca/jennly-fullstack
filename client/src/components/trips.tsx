import { useEffect, useState } from "react";
import {
  getTrips,
  addTrip,
  updateTrip,
  deleteTrip,
} from "../routes/trips";
import type { Trip } from "../routes/trips";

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
      setError(err instanceof Error ? err.message : "Failed to load trips.");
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

  function handleEdit(trip: Trip) {
    setEditingTrip(trip);
    setName(trip.name);
    setStartDate(trip.start_date);
    setEndDate(trip.end_date);
    setBudget(String(trip.budget));
    setShowForm(true);
    setMessage("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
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
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm("Are you sure you want to delete this trip?");

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      await deleteTrip(id);
      setMessage("Trip deleted successfully!");
      await loadTrips();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete trip.");
    }
  }

  if (loading) {
    return <p>Loading your trips...</p>;
  }

  return (
    <section id="trips">
      <h2>My Trips</h2>
      <p>Plan your next adventure and keep all your trips organized.</p>

      <button
        type="button"
        onClick={() => {
          setEditingTrip(null);
          setName("");
          setStartDate("");
          setEndDate("");
          setBudget("0");
          setShowForm(!showForm);
          setError("");
          setMessage("");
        }}
      >
        {showForm ? "Cancel" : "+ Add Trip"}
      </button>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      {showForm && (
        <form onSubmit={handleSubmit}>
          <h3>{editingTrip ? "Edit Trip" : "Create a New Trip"}</h3>

          <label htmlFor="trip-name">Trip Name</label>
          <input
            id="trip-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Example: Summer in Italy"
            required
          />

          <label htmlFor="start-date">Start Date</label>
          <input
            id="start-date"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            required
          />

          <label htmlFor="end-date">End Date</label>
          <input
            id="end-date"
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            min={startDate || undefined}
            required
          />

          <label htmlFor="trip-budget">Budget ($)</label>
          <input
            id="trip-budget"
            type="number"
            min="0"
            step="0.01"
            value={budget}
            onChange={(event) => setBudget(event.target.value)}
            required
          />

          <button type="submit">
            {editingTrip ? "Save Changes" : "Create Trip"}
          </button>

          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        </form>
      )}

      {trips.length === 0 ? (
        <p>You haven't planned any trips yet. Add your first adventure!</p>
      ) : (
        <div>
          {trips.map((trip) => (
            <article key={trip.id}>
              <h3>{trip.name}</h3>

              <p>
                {trip.start_date} – {trip.end_date}
              </p>

              <p>
                Budget:{" "}
                {Number(trip.budget).toLocaleString("en-US", {
                  style: "currency",
                  currency: "USD",
                })}
              </p>

              <button type="button" onClick={() => handleEdit(trip)}>
                Edit
              </button>

              <button type="button" onClick={() => handleDelete(trip.id)}>
                Delete
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
