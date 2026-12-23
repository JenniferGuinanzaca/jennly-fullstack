import { useEffect, useState } from "react";
import { getTrips } from "../routes/trips";
import type { Trip } from "../routes/trips";
import { getDestinations } from "../routes/destinations";
import type { Destination } from "../routes/destinations";
import { getTripTasks } from "../routes/tripTasks";
import type { TripTask } from "../routes/tripTasks";

type CalendarEvent = {
  id: string;
  title: string;
  date: string;
  type: "Trip" | "Destination" | "Task";
};

export default function Calendar() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCalendar() {
      try {
        const [trips, destinations]: [Trip[], Destination[]] =
          await Promise.all([
            getTrips(),
            getDestinations(),
          ]);

        const taskResults: TripTask[][] = await Promise.all(
          trips.map((trip) => getTripTasks(trip.id))
        );

        const tripEvents: CalendarEvent[] = trips.flatMap((trip) => [
          {
            id: `trip-start-${trip.id}`,
            title: `${trip.name} — Start`,
            date: trip.start_date,
            type: "Trip",
          },
          {
            id: `trip-end-${trip.id}`,
            title: `${trip.name} — End`,
            date: trip.end_date,
            type: "Trip",
          },
        ]);

        const destinationEvents: CalendarEvent[] = destinations
          .filter((destination) => destination.visit_date)
          .map((destination) => ({
            id: `destination-${destination.id}`,
            title: destination.destination,
            date: destination.visit_date!,
            type: "Destination",
          }));

        const taskEvents: CalendarEvent[] = taskResults
          .flat()
          .filter((task) => task.due_date && !task.completed)
          .map((task) => ({
            id: `task-${task.id}`,
            title: task.title,
            date: task.due_date!,
            type: "Task",
          }));

        setEvents([
          ...tripEvents,
          ...destinationEvents,
          ...taskEvents,
        ]);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong loading the calendar."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadCalendar();
  }, []);

  if (loading) {
    return <p>Loading your calendar...</p>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  const sortedEvents = [...events].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return (
    <section>
      <h2>Travel Calendar</h2>
      <p>Keep track of your trips, destinations, and deadlines.</p>

      {sortedEvents.length === 0 ? (
        <p>
          No upcoming events yet. Add trips and dates to get started!
        </p>
      ) : (
        <div>
          {sortedEvents.map((event) => (
            <article key={event.id}>
              <h3>{event.title}</h3>

              <p>
                {new Date(`${event.date}T12:00:00`).toLocaleDateString(
                  "en-US",
                  {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  }
                )}
              </p>

              <p>{event.type}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
