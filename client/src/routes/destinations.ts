import { supabase } from "../supabase";

export type Destination = {
  id: number;
  destination: string;
  country: string;
  category: string;
  trip_id: number | null;
  visit_date: string | null;
  visited: boolean;
  notes: string | null;
  user_id: string;
};

const API_URL = import.meta.env.VITE_API_URL;

async function getAuthHeaders() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("You must be logged in to access destinations.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.access_token}`,
  };
}

export async function getDestinations(
  tripId?: number
): Promise<Destination[]> {
  const headers = await getAuthHeaders();

  const url = tripId
    ? `${API_URL}/destinations?trip_id=${tripId}`
    : `${API_URL}/destinations`;

  const response = await fetch(url, { headers });

  if (!response.ok) {
    throw new Error("Failed to load destinations.");
  }

  return response.json();
}

export async function addDestination(destination: {
  destination: string;
  country: string;
  category: string;
  trip_id: number;
  visit_date?: string | null;
  visited?: boolean;
  notes?: string | null;
}): Promise<Destination> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/destinations`, {
    method: "POST",
    headers,
    body: JSON.stringify(destination),
  });

  if (!response.ok) {
    throw new Error("Failed to add destination.");
  }

  return response.json();
}

export async function updateDestination(
  id: number,
  destination: {
    destination: string;
    country: string;
    category: string;
    trip_id: number;
    visit_date?: string | null;
    visited?: boolean;
    notes?: string | null;
  }
): Promise<Destination> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/destinations/${id}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(destination),
  });

  if (!response.ok) {
    throw new Error("Failed to update destination.");
  }

  return response.json();
}

export async function deleteDestination(
  id: number
): Promise<{ message: string }> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/destinations/${id}`, {
    method: "DELETE",
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to delete destination.");
  }

  return response.json();
}
