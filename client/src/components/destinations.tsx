import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  getDestinations,
  addDestination,
  updateDestination,
  deleteDestination,
} from "../routes/destinations";
import type { Destination } from "../routes/destinations";
import { getTrips } from "../routes/trips";
import type { Trip } from "../routes/trips";

const categories = [
  "City",
  "Nature",
  "Beach",
  "Historical Site",
  "Food",
  "Other",
];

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
  const [saving, setSaving] = useState(false);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!tripId) {
      setError("Please choose a trip for this destination.");
      return;
    }

    setSaving(true);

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
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Are you sure you want to delete this destination?")) {
      return;
    }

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

  function getTripName(id: number | null) {
    return trips.find((trip) => trip.id === id)?.name ?? "Trip not found";
  }

  function formatDate(date: string | null) {
    if (!date) return "Date not set";

    return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  if (loading) {
    return <div className="destinations-loading">Loading destinations...</div>;
  }

  return (
    <section className="destinations-page">
      <div className="destinations-heading">
        <div>
          <p className="destinations-description">
            Keep all the places you want to explore in one place.
          </p>
        </div>

        <button
          className="primary-button"
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
            setMessage("");
            setError("");
          }}
        >
          + Add destination
        </button>
      </div>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message" role="alert">{error}</p>}

      {showForm && (
        <form className="card destination-form" onSubmit={handleSubmit}>
          <div className="destination-form-heading">
            <div>
              <h3>{editingDestination ? "Edit destination" : "Add a destination"}</h3>
              <p>Save a place you want to visit on one of your trips.</p>
            </div>

            <button
              className="destination-close-button"
              type="button"
              onClick={resetForm}
              aria-label="Close form"
            >
              ×
            </button>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="destination-name">City or place</label>
              <input
                id="destination-name"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                placeholder="e.g. Rome"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="destination-country">Country</label>
              <input
                id="destination-country"
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                placeholder="e.g. Italy"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="destination-trip">Trip</label>
              <select
                id="destination-trip"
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
            </div>

            <div className="form-field">
              <label htmlFor="destination-category">Category</label>
              <select
                id="destination-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="destination-date">Visit date</label>
              <input
                id="destination-date"
                type="date"
                value={visitDate}
                onChange={(event) => setVisitDate(event.target.value)}
              />
            </div>

            <div className="form-field destination-visited-field">
              <label htmlFor="destination-visited">Visit status</label>
              <label className="destination-checkbox-label">
                <input
                  id="destination-visited"
                  type="checkbox"
                  checked={visited}
                  onChange={(event) => setVisited(event.target.checked)}
                />
                I've already visited this place
              </label>
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="destination-notes">Notes</label>
              <textarea
                id="destination-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Add any details, ideas, or things to remember..."
                rows={3}
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel
            </button>
            <button className="primary-button" type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingDestination
                  ? "Save changes"
                  : "Add destination"}
            </button>
          </div>
        </form>
      )}

      {destinations.length === 0 ? (
        <div className="destinations-empty">
          <div className="destinations-empty-icon">✈</div>
          <h3>No destinations saved yet</h3>
          <p>Add the places you want to explore on your next trip.</p>
          <button
            className="primary-button"
            type="button"
            onClick={() => setShowForm(true)}
          >
            Add your first destination
          </button>
        </div>
      ) : (
        <div className="destinations-grid">
          {destinations.map((item) => (
            <article className="destination-card" key={item.id}>
              <div className="destination-card-top">
                <span className="destination-category">{item.category}</span>
                <span
                  className={`destination-visit-status ${
                    item.visited ? "destination-visited" : "destination-not-visited"
                  }`}
                >
                  {item.visited ? "Visited" : "Want to visit"}
                </span>
              </div>

              <div className="destination-card-main">
                <div className="destination-pin">⌖</div>
                <h3>{item.destination}</h3>
                <p className="destination-country">{item.country}</p>
              </div>

              <div className="destination-card-details">
                <div>
                  <span className="destination-detail-label">TRIP</span>
                  <span>{getTripName(item.trip_id)}</span>
                </div>
                <div>
                  <span className="destination-detail-label">VISIT DATE</span>
                  <span>{formatDate(item.visit_date)}</span>
                </div>
              </div>

              {item.notes && (
                <p className="destination-notes">{item.notes}</p>
              )}

              <div className="destination-card-actions">
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => startEditing(item)}
                >
                  Edit
                </button>
                <button
                  className="destination-delete-button"
                  type="button"
                  onClick={() => void handleDelete(item.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}