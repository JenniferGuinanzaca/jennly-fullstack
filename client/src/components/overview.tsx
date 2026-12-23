import { useEffect, useState } from "react";
import { getTrips } from "../routes/trips";
import type { Trip } from "../routes/trips";
import { getDestinations } from "../routes/destinations";
import type { Destination } from "../routes/destinations";
import { getTripTasks } from "../routes/tripTasks";
import type { TripTask } from "../routes/tripTasks";
import { getExpenses } from "../routes/expenses";
import type { Expense } from "../routes/expenses";

export default function Overview() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [tasks, setTasks] = useState<TripTask[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOverview() {
      try {
        setError("");

        const [tripData, destinationData] = await Promise.all([
          getTrips(),
          getDestinations(),
        ]);

        const [taskResults, expenseResults] = await Promise.all([
          Promise.all(
            tripData.map((trip) => getTripTasks(trip.id))
          ),
          Promise.all(
            tripData.map((trip) => getExpenses(trip.id))
          ),
        ]);

        setTrips(tripData);
        setDestinations(destinationData);
        setTasks(taskResults.flat());
        setExpenses(expenseResults.flat());
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong loading your dashboard."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadOverview();
  }, []);

  const today = new Date().toISOString().split("T")[0];

  const upcomingTrips = trips
    .filter((trip) => trip.end_date >= today)
    .sort((a, b) => a.start_date.localeCompare(b.start_date));

  const incompleteTasks = tasks.filter((task) => !task.completed);

  const upcomingTasks = incompleteTasks
    .filter((task) => task.due_date && task.due_date >= today)
    .sort((a, b) =>
      (a.due_date ?? "").localeCompare(b.due_date ?? "")
    )
    .slice(0, 5);

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  const recentDestinations = [...destinations].slice(-4).reverse();

  function formatDate(date: string) {
    if (!date) return "Date not set";

    return new Date(`${date}T12:00:00`).toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
  }

  function formatCurrency(amount: number) {
    return amount.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    });
  }

  if (loading) {
    return (
      <section className="overview-page">
        <div className="empty-state">
          Loading your travel overview...
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="overview-page">
        <p className="error-message">{error}</p>
      </section>
    );
  }

  return (
    <section className="overview-page">
      <div className="overview-intro">
        <p>
          Here's a little look at everything you're planning.
        </p>
      </div>

      <div className="overview-grid">
        <article className="overview-card">
          <div className="overview-card-top">
            <span className="overview-card-icon">✈</span>
            <span className="overview-card-label">
              Upcoming trips
            </span>
          </div>
          <p className="overview-card-value">
            {upcomingTrips.length}
          </p>
          <span className="overview-card-note">
            Trips on your calendar
          </span>
        </article>

        <article className="overview-card">
          <div className="overview-card-top">
            <span className="overview-card-icon">◎</span>
            <span className="overview-card-label">
              Destinations
            </span>
          </div>
          <p className="overview-card-value">
            {destinations.length}
          </p>
          <span className="overview-card-note">
            Places you've saved
          </span>
        </article>

        <article className="overview-card">
          <div className="overview-card-top">
            <span className="overview-card-icon">☑</span>
            <span className="overview-card-label">
              To-do tasks
            </span>
          </div>
          <p className="overview-card-value">
            {incompleteTasks.length}
          </p>
          <span className="overview-card-note">
            Still on your list
          </span>
        </article>

        <article className="overview-card">
          <div className="overview-card-top">
            <span className="overview-card-icon">$</span>
            <span className="overview-card-label">
              Total expenses
            </span>
          </div>
          <p className="overview-card-value overview-expense-value">
            {formatCurrency(totalExpenses)}
          </p>
          <span className="overview-card-note">
            Across your trips
          </span>
        </article>
      </div>

      <div className="overview-lower">
        <section className="overview-panel">
          <div className="overview-panel-heading">
            <div>
              <h2>Upcoming trips</h2>
              <p>Your next adventures</p>
            </div>
            <span className="overview-panel-symbol">✈</span>
          </div>

          {upcomingTrips.length === 0 ? (
            <div className="overview-empty">
              <span>🌷</span>
              <p>No upcoming trips yet.</p>
              <small>Your next adventure starts here.</small>
            </div>
          ) : (
            <div className="overview-trip-list">
              {upcomingTrips.slice(0, 4).map((trip) => (
                <article
                  className="overview-trip-item"
                  key={trip.id}
                >
                  <div className="overview-trip-icon">✈</div>

                  <div className="overview-trip-info">
                    <h3>{trip.name}</h3>
                    <p>
                      {formatDate(trip.start_date)}
                      {" — "}
                      {formatDate(trip.end_date)}
                    </p>
                  </div>

                  <span className="overview-trip-arrow">↗</span>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="overview-panel">
          <div className="overview-panel-heading">
            <div>
              <h2>Tasks to finish</h2>
              <p>Little things to get done</p>
            </div>
            <span className="overview-panel-symbol">☑</span>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="overview-empty">
              <span>✨</span>
              <p>You're all caught up!</p>
              <small>No upcoming tasks to finish.</small>
            </div>
          ) : (
            <div className="overview-task-list">
              {upcomingTasks.map((task) => (
                <article
                  className="overview-task-item"
                  key={task.id}
                >
                  <span className="overview-task-dot" />

                  <div className="overview-task-info">
                    <h3>{task.title}</h3>
                    <p>
                      {task.due_date
                        ? `Due ${formatDate(task.due_date)}`
                        : "No due date"}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="overview-panel overview-destinations-panel">
        <div className="overview-panel-heading">
          <div>
            <h2>Saved destinations</h2>
            <p>Places you'd love to explore</p>
          </div>
          <span className="overview-panel-symbol">◎</span>
        </div>

        {recentDestinations.length === 0 ? (
          <div className="overview-empty">
            <span>🌍</span>
            <p>No destinations saved yet.</p>
            <small>Add somewhere you've been dreaming about.</small>
          </div>
        ) : (
          <div className="overview-destination-list">
            {recentDestinations.map((destination) => (
              <article
                className="overview-destination-item"
                key={destination.id}
              >
                <span className="overview-destination-icon">
                  📍
                </span>

                <div>
                  <h3>{destination.destination}</h3>
                  <p>
                    {destination.country}
                    {destination.category
                      ? ` · ${destination.category}`
                      : ""}
                  </p>
                </div>

                {destination.visited && (
                  <span className="overview-visited">
                    Visited
                  </span>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
