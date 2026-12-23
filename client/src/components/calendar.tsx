import { useEffect, useMemo, useState } from "react";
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

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function Calendar() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  useEffect(() => {
    async function loadCalendar() {
      try {
        setError("");

        const [trips, destinations]: [Trip[], Destination[]] =
          await Promise.all([getTrips(), getDestinations()]);

        const taskResults: TripTask[][] = await Promise.all(
          trips.map((trip) => getTripTasks(trip.id))
        );

        const tripEvents: CalendarEvent[] = trips.flatMap((trip) => [
          {
            id: `trip-start-${trip.id}`,
            title: `${trip.name} starts`,
            date: trip.start_date,
            type: "Trip",
          },
          {
            id: `trip-end-${trip.id}`,
            title: `${trip.name} ends`,
            date: trip.end_date,
            type: "Trip",
          },
        ]);

        const destinationEvents: CalendarEvent[] = destinations
          .filter((item) => item.visit_date)
          .map((item) => ({
            id: `destination-${item.id}`,
            title: item.destination,
            date: item.visit_date as string,
            type: "Destination",
          }));

        const taskEvents: CalendarEvent[] = taskResults
          .flat()
          .filter((task) => task.due_date && !task.completed)
          .map((task) => ({
            id: `task-${task.id}`,
            title: task.title,
            date: task.due_date as string,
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
            : "Something went wrong loading your calendar."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadCalendar();
  }, []);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const startDay = firstDay.getDay();
    const gridStart = new Date(year, month, 1 - startDay);

    return Array.from({ length: 42 }, (_, index) => {
      const day = new Date(gridStart);
      day.setDate(gridStart.getDate() + index);
      return day;
    });
  }, [currentMonth]);

  const eventsByDate = useMemo(() => {
    const grouped: Record<string, CalendarEvent[]> = {};

    events.forEach((event) => {
      if (!grouped[event.date]) {
        grouped[event.date] = [];
      }

      grouped[event.date].push(event);
    });

    return grouped;
  }, [events]);

  function changeMonth(amount: number) {
    setCurrentMonth((previous) =>
      new Date(
        previous.getFullYear(),
        previous.getMonth() + amount,
        1
      )
    );
  }

  function goToToday() {
    const today = new Date();
    setCurrentMonth(
      new Date(today.getFullYear(), today.getMonth(), 1)
    );
  }

  const todayKey = dateKey(new Date());

  const monthLabel = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  if (loading) {
    return (
      <div className="calendar-loading">
        Loading your calendar...
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-message" role="alert">
        {error}
      </div>
    );
  }

  return (
    <section className="calendar-page">
      <div className="calendar-intro">
        <p>
          Your trips, destination dates, and travel deadlines,
          all in one place.
        </p>
      </div>

      <div className="travel-calendar">
        <div className="calendar-toolbar">
          <div>
            <h2>{monthLabel}</h2>
            <p>Keep track of your travel plans.</p>
          </div>

          <div className="calendar-controls">
            <button
              type="button"
              className="calendar-today-button"
              onClick={goToToday}
            >
              Today
            </button>

            <button
              type="button"
              className="calendar-arrow-button"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
            >
              ‹
            </button>

            <button
              type="button"
              className="calendar-arrow-button"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
            >
              ›
            </button>
          </div>
        </div>

        <div className="calendar-grid">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
            (day) => (
              <div className="calendar-weekday" key={day}>
                {day}
              </div>
            )
          )}

          {calendarDays.map((day) => {
            const key = dateKey(day);
            const dayEvents = eventsByDate[key] ?? [];
            const isCurrentMonth =
              day.getMonth() === currentMonth.getMonth();
            const isToday = key === todayKey;

            return (
              <div
                className={[
                  "calendar-day",
                  !isCurrentMonth ? "calendar-outside-month" : "",
                  isToday ? "calendar-is-today" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                key={key}
              >
                <span className="calendar-day-number">
                  {day.getDate()}
                </span>

                <div className="calendar-day-events">
                  {dayEvents.slice(0, 3).map((event) => (
                    <div
                      className={`calendar-event calendar-event-${event.type.toLowerCase()}`}
                      key={event.id}
                      title={`${event.type}: ${event.title}`}
                    >
                      <span className="calendar-event-dot" />
                      <span className="calendar-event-title">
                        {event.title}
                      </span>
                    </div>
                  ))}

                  {dayEvents.length > 3 && (
                    <span className="calendar-more">
                      +{dayEvents.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span>
            <i className="legend-trip" />
            Trips
          </span>
          <span>
            <i className="legend-destination" />
            Destinations
          </span>
          <span>
            <i className="legend-task" />
            Tasks
          </span>
        </div>
      </div>

      <div className="calendar-upcoming">
        <div className="calendar-upcoming-heading">
          <h3>Upcoming events</h3>
          <span>{events.length} total</span>
        </div>

        {events.length === 0 ? (
          <p className="calendar-empty">
            Nothing on your calendar yet. Add a trip, destination,
            or task with a date to see it here.
          </p>
        ) : (
          <div className="calendar-upcoming-list">
            {[...events]
              .filter((event) => event.date >= todayKey)
              .sort((a, b) => a.date.localeCompare(b.date))
              .slice(0, 6)
              .map((event) => (
                <div
                  className="calendar-upcoming-item"
                  key={event.id}
                >
                  <div
                    className={`calendar-upcoming-marker calendar-marker-${event.type.toLowerCase()}`}
                  />

                  <div className="calendar-upcoming-info">
                    <strong>{event.title}</strong>
                    <span>{event.type}</span>
                  </div>

                  <time>
                    {new Date(`${event.date}T12:00:00`).toLocaleDateString(
                      "en-US",
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }
                    )}
                  </time>
                </div>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}