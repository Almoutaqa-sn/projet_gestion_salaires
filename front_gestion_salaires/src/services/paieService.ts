const API_URL = "http://localhost:3000/paies";

export interface Paie {
  id: number;
  employeId: number;
  employe: {
    id: number;
    prenom: string;
    nom: string;
    telephone: string;
    typeContrat: string;
    salaire: number;
  };
  cycleId: number;
  cycle: {
    id: number;
    nom: string;
    dateDebut: string;
    dateFin: string;
    statut: string;
  };
  salaireBrut: number;
  retenues: number;
  salaireNet: number;
  nombreAbsences: number;
  statut: 'EN_ATTENTE' | 'PAYEE' | 'ANNULEE';
  commentaires?: string;
  createdAt: string;
  updatedAt: string;
  paiements: PaiementPaie[];
}

export interface PaiementPaie {
  id: number;
  paieId: number;
  caissierId: number;
  caissier: {
    id: number;
    nom: string;
  };
  modePaiement: 'ESPECES' | 'VIREMENT' | 'CHEQUE' | 'CARTE_BANCAIRE';
  montant: number;
  statut: 'EN_COURS' | 'VALIDE' | 'ANNULE' | 'REJETE';
  commentaires?: string;
  datePaiement: string;
  createdAt: string;
  updatedAt: string;
}

export interface CyclePaie {
  id: number;
  nom: string;
  dateDebut: string;
  dateFin: string;
  entrepriseId: number;
  statut: 'EN_COURS' | 'CALCULE' | 'APPROUVE' | 'TRAITE' | 'ANNULE';
  createdBy: number;
  commentaires?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaieStats {
  totalBrut: number;
  totalRetenues: number;
  totalNet: number;
  nombrePaies: number;
  nombrePayees: number;
}

export interface PaginatedPaiesResponse {
  data: Paie[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function getPaies(page: number = 1, limit: number = 10, entrepriseId?: number): Promise<PaginatedPaiesResponse> {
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

export async function getPaieById(id: number): Promise<Paie> {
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

export async function getPaiesByCycle(cycleId: number): Promise<Paie[]> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/cycle/${cycleId}`, {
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

export async function getPaiesByEmploye(employeId: number): Promise<Paie[]> {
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

export async function creerCyclePaie(data: {
  nom: string;
  dateDebut: string;
  dateFin: string;
}): Promise<CyclePaie> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/cycle/creer`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Erreur serveur");
  }

  return result;
}

export async function calculerPaies(cycleId: number): Promise<{
  message: string;
  paies: Paie[];
}> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/cycle/${cycleId}/calculer`, {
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

export async function effectuerPaiement(data: {
  paieId: number;
  modePaiement: 'ESPECES' | 'VIREMENT' | 'CHEQUE' | 'CARTE_BANCAIRE';
  montant: number;
  commentaires?: string;
}): Promise<PaiementPaie> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/paiement`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Erreur serveur");
  }

  return result;
}

export async function getStatsCycle(cycleId: number): Promise<PaieStats> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/cycle/${cycleId}/stats`, {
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

export async function getPaiesNonPayees(cycleId: number): Promise<Paie[]> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const response = await fetch(`${API_URL}/cycle/${cycleId}/non-payees`, {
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