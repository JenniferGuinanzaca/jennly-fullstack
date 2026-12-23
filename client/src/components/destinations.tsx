import { useEffect, useState } from "react";
import {
  getDestinations,
  addDestination,
  updateDestination,
  deleteDestination,
} from "../routes/destinations";
import type { Destination } from "../routes/destinations";
import { getTrips } from "../routes/trips";
import type { Trip } from "../routes/trips";

export default function Destinations() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingDestination, setEditingDestination] =
    useState<Destination | null>(null);

  const [destination, setDestination] = useState("");
  const [country, setCountry] = useState("");
  const [category, setCategory] = useState("City");
  const [tripId, setTripId] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [visited, setVisited] = useState(false);
  const [notes, setNotes] = useState("");

  async function loadData() {
    try {
      setError("");

      const [destinationData, tripData] = await Promise.all([
        getDestinations(),
        getTrips(),
      ]);

      setDestinations(destinationData);
      setTrips(tripData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong loading destinations."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  function resetForm() {
    setDestination("");
    setCountry("");
    setCategory("City");
    setTripId("");
    setVisitDate("");
    setVisited(false);
    setNotes("");
    setEditingDestination(null);
    setShowForm(false);
  }

  function startEditing(item: Destination) {
    setEditingDestination(item);
    setDestination(item.destination);
    setCountry(item.country);
    setCategory(item.category);
    setTripId(item.trip_id?.toString() ?? "");
    setVisitDate(item.visit_date ?? "");
    setVisited(item.visited);
    setNotes(item.notes ?? "");
    setShowForm(true);
    setMessage("");
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!tripId) {
      setError("Please choose a trip for this destination.");
      return;
    }

    try {
      const destinationData = {
        destination: destination.trim(),
        country: country.trim(),
        category,
        trip_id: Number(tripId),
        visit_date: visitDate || null,
        visited,
        notes: notes.trim() || null,
      };

      if (editingDestination) {
        await updateDestination(editingDestination.id, destinationData);
        setMessage("Destination updated successfully!");
      } else {
        await addDestination(destinationData);
        setMessage("Destination added successfully!");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong saving the destination."
      );
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this destination?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await deleteDestination(id);
      setMessage("Destination deleted successfully!");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong deleting the destination."
      );
    }
  }

  if (loading) {
    return <p>Loading your destinations...</p>;
  }

  return (
    <section>
      <h2>My Destinations</h2>
      <p>Explore and organize the places you want to visit.</p>

      <button
        type="button"
        onClick={() => {
          resetForm();
          setShowForm(true);
          setMessage("");
          setError("");
        }}
      >
        + Add Destination
      </button>

      {message && <p>{message}</p>}
      {error && <p role="alert">{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit}>
          <h3>
            {editingDestination ? "Edit Destination" : "Add a Destination"}
          </h3>

          <label htmlFor="destination">City or Place</label>
          <input
            id="destination"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="e.g. Rome"
            required
          />

          <label htmlFor="country">Country</label>
          <input
            id="country"
            value={country}
            onChange={(event) => setCountry(event.target.value)}
            placeholder="e.g. Italy"
            required
          />

          <label htmlFor="trip">Trip</label>
          <select
            id="trip"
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

          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="City">City</option>
            <option value="Nature">Nature</option>
            <option value="Beach">Beach</option>
            <option value="Historical Site">Historical Site</option>
            <option value="Food">Food</option>
            <option value="Other">Other</option>
          </select>

          <label htmlFor="visitDate">Visit Date</label>
          <input
            id="visitDate"
            type="date"
            value={visitDate}
            onChange={(event) => setVisitDate(event.target.value)}
          />

          <label htmlFor="visited">
            <input
              id="visited"
              type="checkbox"
              checked={visited}
              onChange={(event) => setVisited(event.target.checked)}
            />
            Already visited
          </label>

          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Things to remember about this place..."
          />

          <button type="submit">
            {editingDestination ? "Save Changes" : "Add Destination"}
          </button>

          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        </form>
      )}

      {destinations.length === 0 ? (
        <p>You haven't added any destinations yet.</p>
      ) : (
        <div>
          {destinations.map((item) => {
            const trip = trips.find((trip) => trip.id === item.trip_id);

            return (
              <article key={item.id}>
                <h3>{item.destination}</h3>
                <p>{item.country}</p>
                <p>Category: {item.category}</p>
                <p>Trip: {trip?.name ?? "No trip assigned"}</p>
                <p>
                  Visit date: {item.visit_date || "Not scheduled"}
                </p>
                <p>
                  Status: {item.visited ? "Visited" : "Not visited yet"}
                </p>

                {item.notes && <p>Notes: {item.notes}</p>}

                <button
                  type="button"
                  onClick={() => startEditing(item)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => void handleDelete(item.id)}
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
