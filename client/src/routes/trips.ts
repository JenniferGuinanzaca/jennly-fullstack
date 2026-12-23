import { supabase } from "../supabase";

export type Trip = {
  id: number;
  user_id: string;
  name: string;
  start_date: string;
  end_date: string;
  budget: number;
  created_at: string;
};

const API_URL = import.meta.env.VITE_API_URL;

async function getAuthHeaders() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("You must be logged in to access trips.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.access_token}`,
  };
}

export async function getTrips(): Promise<Trip[]> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/trips`, {
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to load trips.");
  }

  return response.json();
}

export async function addTrip(trip: {
  name: string;
  start_date: string;
  end_date: string;
  budget?: number;
}): Promise<Trip> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/trips`, {
    method: "POST",
    headers,
    body: JSON.stringify(trip),
  });

  if (!response.ok) {
    throw new Error("Failed to create trip.");
  }

  return response.json();
}

export async function updateTrip(
  id: number,
  trip: {
    name: string;
    start_date: string;
    end_date: string;
    budget: number;
  }
): Promise<Trip> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/trips/${id}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(trip),
  });

  if (!response.ok) {
    throw new Error("Failed to update trip.");
  }

  return response.json();
}

export async function deleteTrip(id: number): Promise<{ message: string }> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/trips/${id}`, {
    method: "DELETE",
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to delete trip.");
  }

  return response.json();
}
