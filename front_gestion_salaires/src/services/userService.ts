const API_URL = "http://localhost:3000/users";

export interface User {
  id: number;
  nom: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'CAISSIER';
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserData {
  nom: string;
  email: string;
  password: string;
  role: 'CAISSIER'; // Pour les admins normaux, seulement CAISSIER
}

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

export async function createUser(userData: CreateUserData): Promise<User> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de la création de l'utilisateur");
  }

  return data.user;
}

export async function getUsers(): Promise<User[]> {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de la récupération des utilisateurs");
  }

  return data;
}

export async function deleteUser(userId: number): Promise<void> {
  const response = await fetch(`${API_URL}/${userId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de la suppression de l'utilisateur");
  }
}