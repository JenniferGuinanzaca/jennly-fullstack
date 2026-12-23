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
        const tripData = await getTrips();
        const destinationData = await getDestinations();

        const taskResults = await Promise.all(
          tripData.map((trip) => getTripTasks(trip.id))
        );

        const expenseResults = await Promise.all(
          tripData.map((trip) => getExpenses(trip.id))
        );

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

  const upcomingTrips = trips.filter(
    (trip) => trip.end_date >= today
  );

  const incompleteTasks = tasks.filter(
    (task) => !task.completed
  );

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  if (loading) {
    return <p>Loading your travel overview...</p>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  return (
    <section>
      <h2>Overview</h2>
      <p>Here's a look at your travel plans.</p>

      <div>
        <h3>Upcoming Trips</h3>
        <p>{upcomingTrips.length}</p>
      </div>

      <div>
        <h3>Saved Destinations</h3>
        <p>{destinations.length}</p>
      </div>

      <div>
        <h3>Tasks To Complete</h3>
        <p>{incompleteTasks.length}</p>
      </div>

      <div>
        <h3>Total Expenses</h3>
        <p>
          {totalExpenses.toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
          })}
        </p>
      </div>
    </section>
  );
}