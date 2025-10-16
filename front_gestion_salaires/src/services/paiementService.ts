const API_URL = "http://localhost:3000/paiements";

export interface Paiement {
  id: number;
  montant: number;
  date: string;
  description: string | undefined;
  employeId: number;
  employe: {
    id: number;
    prenom: string;
    nom: string;
  };
  caissierId?: number;
  caissier?: {
    id: number;
    nom: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaiementData {
  montant: number;
  description?: string;
  employeId: number;
}

export interface MonthlyStats {
  month: number;
  totalMontant: number;
  nombrePaiements: number;
}

export interface PaginatedPaiementsResponse {
  data: Paiement[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function getPaiements(page: number = 1, limit: number = 10, entrepriseId?: number): Promise<PaginatedPaiementsResponse> {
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

export async function createPaiement(paiement: CreatePaiementData): Promise<Paiement> {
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
    body: JSON.stringify(paiement),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}

export async function getPaiementsByEmploye(employeId: number): Promise<Paiement[]> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/employe/${employeId}`, {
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

export async function createPaiementWithCalculatedSalary(employeId: number, startDate: string, endDate: string, description?: string): Promise<Paiement> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/calculate`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ employeId, startDate, endDate, description }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}

export async function getMonthlyStats(entrepriseId?: number, year?: number): Promise<MonthlyStats[]> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const url = new URL(`${API_URL}/stats/monthly`);
  if (entrepriseId) {
    url.searchParams.append('entrepriseId', entrepriseId.toString());
  }
  if (year) {
    url.searchParams.append('year', year.toString());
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