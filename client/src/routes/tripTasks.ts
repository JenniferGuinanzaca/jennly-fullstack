import { supabase } from "../supabase";

export type TripTask = {
  id: number;
  trip_id: number;
  user_id: string;
  title: string;
  due_date: string | null;
  completed: boolean;
  created_at: string;
};

const API_URL = import.meta.env.VITE_API_URL;

async function getAuthHeaders() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("You must be logged in to access trip tasks.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.access_token}`,
  };
}

export async function getTripTasks(tripId: number): Promise<TripTask[]> {
  const headers = await getAuthHeaders();

  const response = await fetch(
    `${API_URL}/trip-tasks?trip_id=${tripId}`,
    { headers }
  );

  if (!response.ok) {
    throw new Error("Failed to load trip tasks.");
  }

  return response.json();
}

export async function addTripTask(task: {
  trip_id: number;
  title: string;
  due_date?: string | null;
}): Promise<TripTask> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/trip-tasks`, {
    method: "POST",
    headers,
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    throw new Error("Failed to create trip task.");
  }

  return response.json();
}

export async function updateTripTask(
  id: number,
  task: {
    trip_id: number;
    title: string;
    due_date?: string | null;
    completed: boolean;
  }
): Promise<TripTask> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/trip-tasks/${id}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    throw new Error("Failed to update trip task.");
  }

  return response.json();
}

export async function deleteTripTask(
  id: number
): Promise<{ message: string }> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/trip-tasks/${id}`, {
    method: "DELETE",
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to delete trip task.");
  }

  return response.json();
}
