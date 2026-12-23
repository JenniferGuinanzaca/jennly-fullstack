import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { TripTask } from "../routes/tripTasks";
import type { Trip } from "../routes/trips";
import { getTrips } from "../routes/trips";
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
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<TripTask | null>(null);

  const [title, setTitle] = useState("");
  const [tripId, setTripId] = useState("");
  const [dueDate, setDueDate] = useState("");

  async function loadData() {
    try {
      setError("");
      const tripData = await getTrips();
      const results = await Promise.all(
        tripData.map((trip) => getTripTasks(trip.id))
      );

      setTrips(tripData);
      setTasks(results.flat());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load tasks."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  function resetForm() {
    setTitle("");
    setTripId("");
    setDueDate("");
    setEditingTask(null);
    setShowForm(false);
  }

  function editTask(task: TripTask) {
    setEditingTask(task);
    setTitle(task.title);
    setTripId(String(task.trip_id));
    setDueDate(task.due_date ?? "");
    setShowForm(true);
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!tripId) {
      setError("Please select a trip.");
      return;
    }

    try {
      const taskData = {
        trip_id: Number(tripId),
        title: title.trim(),
        due_date: dueDate || null,
        completed: editingTask?.completed ?? false,
      };

      if (editingTask) {
        await updateTripTask(editingTask.id, taskData);
      } else {
        await addTripTask(taskData);
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save task."
      );
    }
  }

  async function toggleTask(task: TripTask) {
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
        err instanceof Error ? err.message : "Could not update task."
      );
    }
  }

  async function removeTask(id: number) {
    if (!window.confirm("Delete this task?")) return;

    try {
      await deleteTripTask(id);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete task."
      );
    }
  }

  function getTripName(id: number) {
    return trips.find((trip) => trip.id === id)?.name ?? "My trip";
  }

  function formatDate(date: string | null) {
    if (!date) return "No due date";

    return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  const pendingTasks = tasks.filter((task) => !task.completed);
  const completedTasks = tasks.filter((task) => task.completed);

  function renderTask(task: TripTask) {
    return (
      <article className="checklist-row" key={task.id}>
        <button
          type="button"
          className={`checklist-check ${
            task.completed ? "is-checked" : ""
          }`}
          onClick={() => void toggleTask(task)}
          aria-label={
            task.completed ? "Mark task incomplete" : "Complete task"
          }
        >
          {task.completed ? "✓" : ""}
        </button>

        <div className="checklist-task-content">
          <span className={task.completed ? "task-done" : ""}>
            {task.title}
          </span>
          <small>
            {getTripName(task.trip_id)}
            {task.due_date && ` · ${formatDate(task.due_date)}`}
          </small>
        </div>

        <div className="checklist-actions">
          <button
            type="button"
            onClick={() => editTask(task)}
            aria-label="Edit task"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => void removeTask(task.id)}
            aria-label="Delete task"
            className="checklist-delete"
          >
            Delete
          </button>
        </div>
      </article>
    );
  }

  if (loading) {
    return <p className="checklist-loading">Loading your tasks...</p>;
  }

  return (
    <section className="checklist-page">
      <div className="checklist-header">
        <div>
          <p className="checklist-eyebrow">STAY ON TRACK</p>
          <p className="checklist-subtitle">
            All the little things to get done before your adventures.
          </p>
        </div>

        <button
          type="button"
          className="checklist-add-button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Add task
        </button>
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}

      {showForm && (
        <form className="checklist-form" onSubmit={handleSubmit}>
          <div className="checklist-form-heading">
            <h3>{editingTask ? "Edit task" : "New task"}</h3>
            <button type="button" onClick={resetForm}>✕</button>
          </div>

          <label htmlFor="checklist-title">What needs to get done?</label>
          <input
            id="checklist-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Book my flights"
            required
          />

          <div className="checklist-form-grid">
            <div>
              <label htmlFor="checklist-trip">Trip</label>
              <select
                id="checklist-trip"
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

            <div>
              <label htmlFor="checklist-date">Due date</label>
              <input
                id="checklist-date"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </div>
          </div>

          <div className="checklist-form-actions">
            <button type="button" onClick={resetForm}>
              Cancel
            </button>
            <button type="submit" className="checklist-save-button">
              {editingTask ? "Save changes" : "Add task"}
            </button>
          </div>
        </form>
      )}

      <div className="checklist-summary">
        <span>{pendingTasks.length} tasks left</span>
        <span>{completedTasks.length} completed</span>
      </div>

      <div className="checklist-section">
        <h3>To do <span>{pendingTasks.length}</span></h3>

        {pendingTasks.length > 0 ? (
          <div className="checklist-list">
            {pendingTasks.map(renderTask)}
          </div>
        ) : (
          <div className="checklist-empty">
            <span>✧</span>
            <p>You're all caught up!</p>
            <small>Add a task whenever something comes up.</small>
          </div>
        )}
      </div>

      <div className="checklist-section completed-section">
        <h3>Completed <span>{completedTasks.length}</span></h3>

        {completedTasks.length > 0 ? (
          <div className="checklist-list">
            {completedTasks.map(renderTask)}
          </div>
        ) : (
          <p className="checklist-no-completed">
            Tasks you finish will show up here.
          </p>
        )}
      </div>
    </section>
  );
}