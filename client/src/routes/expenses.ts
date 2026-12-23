import { supabase } from "../supabase";

export type Expense = {
  id: number;
  trip_id: number;
  user_id: string;
  description: string;
  category: string;
  amount: number;
  expense_date: string;
  created_at: string;
};

const API_URL = import.meta.env.VITE_API_URL;

async function getAuthHeaders() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("You must be logged in to access expenses.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.access_token}`,
  };
}

export async function getExpenses(tripId: number): Promise<Expense[]> {
  const headers = await getAuthHeaders();

  const response = await fetch(
    `${API_URL}/expenses?trip_id=${tripId}`,
    { headers }
  );

  if (!response.ok) {
    throw new Error("Failed to load expenses.");
  }

  return response.json();
}

export async function addExpense(expense: {
  trip_id: number;
  description: string;
  category: string;
  amount: number;
  expense_date?: string;
}): Promise<Expense> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/expenses`, {
    method: "POST",
    headers,
    body: JSON.stringify(expense),
  });

  if (!response.ok) {
    throw new Error("Failed to create expense.");
  }

  return response.json();
}

export async function updateExpense(
  id: number,
  expense: {
    description: string;
    category: string;
    amount: number;
    expense_date: string;
  }
): Promise<Expense> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/expenses/${id}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(expense),
  });

  if (!response.ok) {
    throw new Error("Failed to update expense.");
  }

  return response.json();
}

export async function deleteExpense(
  id: number
): Promise<{ message: string }> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/expenses/${id}`, {
    method: "DELETE",
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to delete expense.");
  }

  return response.json();
}
