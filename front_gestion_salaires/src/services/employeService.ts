const API_URL = "http://localhost:3000/employes";

export interface Employe {
  id: number;
  prenom: string;
  nom: string;
  telephone: string;
  typeContrat: 'JOURNALIER' | 'HEBDOMADAIRE' | 'MENSUEL';
  salaire: number;
  entrepriseId: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeData {
  prenom: string;
  nom: string;
  telephone: string;
  typeContrat: 'JOURNALIER' | 'HEBDOMADAIRE' | 'MENSUEL';
  salaire: number;
  entrepriseId?: number; // Optional for super admin
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedEmployesResponse {
  data: Employe[];
  pagination: PaginationMeta;
}

export async function getEmployes(page: number = 1, limit: number = 4, entrepriseId?: number): Promise<PaginatedEmployesResponse> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const url = new URL(API_URL);
  url.searchParams.append('page', page.toString());
  url.searchParams.append('limit', limit.toString());
  if (entrepriseId) {
    url.searchParams.append('entrepriseId', entrepriseId.toString());
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}

export async function createEmploye(employe: CreateEmployeData): Promise<Employe> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(employe),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}

export async function getUnpaidEmployes(): Promise<Employe[]> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/unpaid`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}

export async function updateEmploye(id: number, employe: Partial<CreateEmployeData>, entrepriseId?: number): Promise<Employe> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const url = new URL(`${API_URL}/${id}`);
  if (entrepriseId) {
    url.searchParams.append('entrepriseId', entrepriseId.toString());
  }

  const response = await fetch(url.toString(), {
    method: "PUT",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(employe),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}

export async function deleteEmploye(id: number, entrepriseId?: number): Promise<void> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const url = new URL(`${API_URL}/${id}`);
  if (entrepriseId) {
    url.searchParams.append('entrepriseId', entrepriseId.toString());
  }

  const response = await fetch(url.toString(), {
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message || "Erreur serveur");
  }
}

export async function searchEmployes(query: string): Promise<Employe[]> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const url = new URL(`${API_URL}/search`);
  url.searchParams.append('q', query);

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}