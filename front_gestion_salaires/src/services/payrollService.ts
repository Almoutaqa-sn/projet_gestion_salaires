const API_URL = "http://localhost:3000/payroll-cycles";

export interface PayrollCycle {
  id: number;
  nom: string;
  dateDebut: string;
  dateFin: string;
  statut: 'BROUILLON' | 'CALCULE' | 'APPROUVE' | 'TRAITE' | 'ANNULE';
  totalMontant: number | null;
  nombreEmployes: number;
  commentaires: string | null;
  createdBy: number;
  approvedBy: number | null;
  approvedAt: string | null;
  processedAt: string | null;
  createdAt: string;
  updatedAt: string;
  entreprise: {
    id: number;
    nom: string;
  };
  paiements: Array<{
    id: number;
    montant: number;
    employe: {
      id: number;
      prenom: string;
      nom: string;
    };
  }>;
}

export interface PayrollCalculation {
  employeId: number;
  employe: {
    id: number;
    prenom: string;
    nom: string;
    typeContrat: string;
    salaire: number;
  };
  montant: number;
  description: string;
}

export interface PayrollStats {
  totalMontant: number;
  nombreEmployes: number;
  nombrePaiements: number;
  statut: string;
}

export interface PaginatedPayrollCyclesResponse {
  data: PayrollCycle[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function getPayrollCycles(page: number = 1, limit: number = 10, entrepriseId?: number): Promise<PaginatedPayrollCyclesResponse> {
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

export async function getActivePayrollCycles(): Promise<PayrollCycle[]> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/active`, {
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

export async function getPayrollCycleById(id: number): Promise<PayrollCycle> {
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

export async function createPayrollCycle(cycle: {
  nom: string;
  dateDebut: string;
  dateFin: string;
  commentaires?: string;
  entrepriseId?: number;
}): Promise<PayrollCycle> {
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
    body: JSON.stringify(cycle),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}

export async function updatePayrollCycle(id: number, updates: Partial<PayrollCycle>): Promise<PayrollCycle> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(updates),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}

export async function deletePayrollCycle(id: number): Promise<void> {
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

export async function calculatePayrollCycle(id: number): Promise<{
  cycleId: number;
  calculations: PayrollCalculation[];
  summary: {
    totalMontant: number;
    nombreEmployes: number;
  };
}> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/${id}/calculate`, {
    method: "POST",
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

export async function approvePayrollCycle(id: number): Promise<PayrollCycle> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/${id}/approve`, {
    method: "POST",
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

export async function processPayrollCycle(id: number, calculations: PayrollCalculation[]): Promise<PayrollCycle> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/${id}/process`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ calculations }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}

export async function cancelPayrollCycle(id: number): Promise<PayrollCycle> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/${id}/cancel`, {
    method: "POST",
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

export async function getPayrollCycleStats(id: number): Promise<PayrollStats> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/${id}/stats`, {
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