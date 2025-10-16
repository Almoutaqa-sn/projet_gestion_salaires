const API_URL = "http://localhost:3000/entreprises";

export interface Entreprise {
  id: number;
  nom: string;
  adresse?: string;
  telephone?: string;
  secteur?: string;
  devise: string;
  logo?: string;
  createdAt: string;
  updatedAt: string;
  employeeCount?: number;
}

export interface CreateEntrepriseData {
  nom: string;
  adresse?: string;
  telephone?: string;
  secteur?: string;
  devise?: string;
  logo?: string;
  admin: {
    nom: string;
    email: string;
    password: string;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedEntreprisesResponse {
  data: Entreprise[];
  pagination: PaginationMeta;
}

export async function getEntreprises(page: number = 1, limit: number = 4): Promise<PaginatedEntreprisesResponse> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const url = new URL(API_URL);
  url.searchParams.append('page', page.toString());
  url.searchParams.append('limit', limit.toString());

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

export async function createEntreprise(entreprise: CreateEntrepriseData | FormData): Promise<Entreprise> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const isFormData = entreprise instanceof FormData;
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      ...(isFormData ? {} : { "Content-Type": "application/json" })
    },
    body: isFormData ? entreprise : JSON.stringify(entreprise),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}

export async function updateEntreprise(id: number, entreprise: Partial<Omit<Entreprise, "id" | "createdAt" | "updatedAt">> | FormData): Promise<Entreprise> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const isFormData = entreprise instanceof FormData;
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Authorization": `Bearer ${token}`,
      ...(isFormData ? {} : { "Content-Type": "application/json" })
    },
    body: isFormData ? entreprise : JSON.stringify(entreprise),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}

export async function getEntreprise(id: number): Promise<Entreprise> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/${id}`, {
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

export async function deleteEntreprise(id: number): Promise<void> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/${id}`, {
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