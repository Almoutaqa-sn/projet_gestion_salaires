const API_URL = "http://localhost:3000/attendances";

export interface Attendance {
  id: number;
  date: string;
  present: boolean;
  heuresTravaillees: number | null;
  employeId: number;
  entrepriseId: number;
  employe: {
    id: number;
    prenom: string;
    nom: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateAttendanceData {
  employeId: number;
  date: string;
  present: boolean;
  heuresTravaillees?: number;
}

export interface UpdateAttendanceData {
  present: boolean;
  heuresTravaillees?: number;
}

export interface MonthlyStats {
  month: number;
  presences: number;
  absences: number;
  heuresTotales: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function getAttendancesByEntreprise(entrepriseId?: number): Promise<Attendance[]> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const url = new URL(API_URL);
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

export async function getAttendancesByEntreprisePaginated(entrepriseId?: number, page: number = 1, limit: number = 10): Promise<PaginatedResult<Attendance>> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token manquant");
  }

  const url = new URL(`${API_URL}/paginated`);
  if (entrepriseId) {
    url.searchParams.append('entrepriseId', entrepriseId.toString());
  }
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

export async function getAttendancesByEmploye(employeId: number): Promise<Attendance[]> {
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

export async function markAttendance(attendance: CreateAttendanceData): Promise<Attendance> {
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
    body: JSON.stringify(attendance),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur serveur");
  }

  return data;
}

export async function updateAttendance(id: number, attendance: UpdateAttendanceData): Promise<Attendance> {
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
    body: JSON.stringify(attendance),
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

  const url = new URL(`${API_URL}/monthly-stats`);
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