
import { useEffect, useState } from "react";
import type { TripTask } from "../routes/tripTasks";
import { getTrips } from "../routes/trips";
import type { Trip } from "../routes/trips";
import {
  getTripTasks,
  addTripTask,
  updateTripTask,
  deleteTripTask,
} from "../routes/tripTasks";


export default function ToDoList() {
  const [tasks, setTasks] = useState<TripTask[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<TripTask | null>(null);

  const [tripId, setTripId] = useState("");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [completed, setCompleted] = useState(false);

  async function loadData() {
    try {
      setError("");

      const tripData = await getTrips();

      const taskResults = await Promise.all(
        tripData.map((trip) => getTripTasks(trip.id))
      );

      setTrips(tripData);
      setTasks(taskResults.flat());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong loading tasks."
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
    setTitle("");
    setDueDate("");
    setCompleted(false);
    setEditingTask(null);
    setShowForm(false);
  }

  function startEditing(task: TripTask) {
    setEditingTask(task);
    setTripId(task.trip_id.toString());
    setTitle(task.title);
    setDueDate(task.due_date ?? "");
    setCompleted(task.completed);
    setShowForm(true);
    setMessage("");
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!tripId) {
      setError("Please choose a trip.");
      return;
    }

    try {
      const taskData = {
        trip_id: Number(tripId),
        title: title.trim(),
        due_date: dueDate || null,
        completed,
      };

      if (editingTask) {
        await updateTripTask(editingTask.id, taskData);
        setMessage("Task updated successfully!");
      } else {
        await addTripTask(taskData);
        setMessage("Task added successfully!");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong saving the task."
      );
    }
  }

  async function toggleCompleted(task: TripTask) {
    try {
      await updateTripTask(task.id, {
        trip_id: task.trip_id,
        title: task.title,
        due_date: task.due_date,
        completed: !task.completed,
      });

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong updating the task."
      );
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await deleteTripTask(id);
      setMessage("Task deleted successfully!");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong deleting the task."
      );
    }
  }

  if (loading) {
    return <p>Loading your to-do list...</p>;
  }

  return (
    <section>
      <h2>My To-do List</h2>
      <p>Keep track of everything you need to do before your trips.</p>

      <button
        type="button"
        onClick={() => {
          resetForm();
          setShowForm(true);
          setMessage("");
          setError("");
        }}
      >
        + Add Task
      </button>

      {message && <p>{message}</p>}
      {error && <p role="alert">{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit}>
          <h3>{editingTask ? "Edit Task" : "Add a Task"}</h3>

          <label htmlFor="taskTitle">Task</label>
          <input
            id="taskTitle"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Book flights"
            required
          />

          <label htmlFor="taskTrip">Trip</label>
          <select
            id="taskTrip"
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

          <label htmlFor="taskDueDate">Due Date</label>
          <input
            id="taskDueDate"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />

          <label>
            <input
              type="checkbox"
              checked={completed}
              onChange={(event) => setCompleted(event.target.checked)}
            />
            Completed
          </label>

          <button type="submit">
            {editingTask ? "Save Changes" : "Add Task"}
          </button>

          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        </form>
      )}

      {tasks.length === 0 ? (
        <p>You haven't added any tasks yet.</p>
      ) : (
        <div>
          {tasks.map((task) => {
            const trip = trips.find(
              (item) => item.id === task.trip_id
            );

            return (
              <article key={task.id}>
                <h3>
                  {task.completed ? "✓ " : ""}
                  {task.title}
                </h3>

                <p>Trip: {trip?.name ?? "Unknown trip"}</p>

                <p>
                  Due date: {task.due_date || "No due date"}
                </p>

                <p>
                  Status: {task.completed ? "Completed" : "To do"}
                </p>

                <button
                  type="button"
                  onClick={() => void toggleCompleted(task)}
                >
                  {task.completed ? "Mark Incomplete" : "Mark Complete"}
                </button>

                <button
                  type="button"
                  onClick={() => startEditing(task)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => void handleDelete(task.id)}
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
