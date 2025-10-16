import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  Users,
  BarChart3,
  Settings,
  LogOut,
  Calendar,
  Building2,
  Plus,
  RefreshCw,
  DollarSign,
  TrendingUp,
  UserCheck
} from "lucide-react";
import EmployeCard from "../components/EmployeCard";
import EmployeFormModal from "../components/EmployeFormModal";
import UserCard from "../components/UserCard";
import UserFormModal from "../components/UserFormModal";
import Pagination from "../components/Pagination";
import Payslip from "../components/Payslip";
import { getEmployes, deleteEmploye, Employe, PaginatedEmployesResponse } from "../services/employeService";
import { getEntreprises, getEntreprise, updateEntreprise, Entreprise } from "../services/entrepriseService";
import { getAttendancesByEntreprise, markAttendance, updateAttendance, Attendance, getMonthlyStats, MonthlyStats as AttendanceStats, getAttendancesByEntreprisePaginated, PaginatedResult } from "../services/attendanceService";
import { getMonthlyStats as getPaiementStats, MonthlyStats as PaiementStats } from "../services/paiementService";
import { getPayrollCycles, getActivePayrollCycles, PayrollCycle, calculatePayrollCycle, approvePayrollCycle, processPayrollCycle, cancelPayrollCycle, PayrollCalculation, createPayrollCycle } from "../services/payrollService";
import { getUsers, deleteUser, User } from "../services/userService";
import { generatePayslipPDF } from "../utils/pdfGenerator";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function DashboardAdmin() {
  const { entrepriseId } = useParams<{ entrepriseId: string }>();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [activeTab, setActiveTab] = useState("overview");
  const [employes, setEmployes] = useState<Employe[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 4,
    total: 0,
    totalPages: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEmploye, setSelectedEmploye] = useState<Employe | null>(null);
  const [entreprise, setEntreprise] = useState<Entreprise | null>(null);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceStats, setAttendanceStats] = useState<AttendanceStats[]>([]);
  const [paiementStats, setPaiementStats] = useState<PaiementStats[]>([]);
  const [chartYear, setChartYear] = useState(new Date().getFullYear());
  const [planningEmployes, setPlanningEmployes] = useState<Employe[]>([]);
  const [planningPagination, setPlanningPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  const [payrollCycles, setPayrollCycles] = useState<PayrollCycle[]>([]);
  const [activePayrollCycles, setActivePayrollCycles] = useState<PayrollCycle[]>([]);
  const [showPayrollModal, setShowPayrollModal] = useState(false);
  const [selectedPayrollCycle, setSelectedPayrollCycle] = useState<PayrollCycle | null>(null);
  const [payrollCalculations, setPayrollCalculations] = useState<PayrollCalculation[]>([]);
  const [showCalculationsModal, setShowCalculationsModal] = useState(false);
  const [processingPayroll, setProcessingPayroll] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showPayslipModal, setShowPayslipModal] = useState(false);
  const [selectedPaie, setSelectedPaie] = useState<any>(null);
  const [entreprises, setEntreprises] = useState<Array<{id: number, nom: string, devise: string}>>([]);
  const [selectedEntrepriseId, setSelectedEntrepriseId] = useState<number | undefined>(entrepriseId ? parseInt(entrepriseId) : undefined);

  const handleLogout = () => {
    // plus tard tu ajouteras ton service logout
    window.location.href = "/login";
  };

  const fetchEmployes = async (page: number = 1) => {
    setLoading(true);
    setError(null);
    try {
      const entrepriseIdNum = entrepriseId ? parseInt(entrepriseId) : undefined;
      const response = await getEmployes(page, pagination.limit, entrepriseIdNum);
      setEmployes(response.data);
      setPagination(response.pagination);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    fetchEmployes(page);
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchEmployes();
    } else if (activeTab === 'planning') {
      fetchPlanningEmployes();
      fetchAttendances();
    } else if (activeTab === 'overview') {
      fetchChartData();
      if (user.role === 'SUPER_ADMIN') {
        fetchEntreprises();
      }
    } else if (activeTab === 'payroll') {
      fetchPayrollCycles();
      fetchActivePayrollCycles();
    } else if (activeTab === 'user-management') {
      fetchUsers();
    }
  }, [activeTab, chartYear, selectedEntrepriseId]);

  useEffect(() => {
    fetchEntreprise();
  }, [entrepriseId]);

  const handleEditEmploye = (employe: Employe) => {
    setSelectedEmploye(employe);
    setShowEditModal(true);
  };

  const handleCreateEmploye = () => {
    setSelectedEmploye(null);
    setShowCreateModal(true);
  };

  const fetchEntreprise = async () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    console.log('fetchEntreprise called');
    console.log('User data from localStorage:', user);

    // Use user data from login directly (most reliable)
    if (user.entrepriseNom) {
      console.log('Using entreprise name from user data:', user.entrepriseNom);
      const entrepriseData = {
        id: user.entrepriseId || parseInt(entrepriseId || '0'),
        nom: user.entrepriseNom,
        devise: 'XOF',
        logo: user.entrepriseLogo
      };
      setEntreprise(entrepriseData as any);
      console.log('Entreprise set to:', entrepriseData);

      // Try to update with fresh API data if available (but don't fail if not)
      if (entrepriseId) {
        try {
          console.log('Trying to fetch fresh entreprise data from API');
          const freshData = await getEntreprise(parseInt(entrepriseId));
          console.log('Fresh entreprise data received, updating:', freshData);
          setEntreprise(freshData);
        } catch (err) {
          console.log('API fetch failed, keeping user data:', err);
          // Keep the user data, don't change anything
        }
      }
      return;
    }

    // Fallback: try API if no user data
    if (entrepriseId) {
      try {
        console.log('No user entreprise data, fetching from API:', entrepriseId);
        const data = await getEntreprise(parseInt(entrepriseId));
        console.log('Entreprise data received from API:', data);
        setEntreprise(data);
        return;
      } catch (err) {
        console.error('Error fetching entreprise from API:', err);
      }
    }

    // Last fallback
    console.log('No entreprise data available at all');
    setEntreprise({
      id: parseInt(entrepriseId || '0'),
      nom: 'Entreprise',
      devise: 'XOF'
    } as any);
  };

  const handleDeleteEmploye = async (employe: Employe) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer ${employe.prenom} ${employe.nom} ?`)) {
      try {
        await deleteEmploye(employe.id, entrepriseId ? parseInt(entrepriseId) : undefined);
        fetchEmployes(); // Refresh the list
      } catch (err: any) {
        setError(err.message);
      }
    }
  };

  const fetchAttendances = async () => {
    try {
      const entrepriseIdNum = entrepriseId ? parseInt(entrepriseId) : undefined;
      const data = await getAttendancesByEntreprise(entrepriseIdNum);
      setAttendances(data);
    } catch (err: any) {
      console.error('Error fetching attendances:', err);
    }
  };

  const fetchPlanningEmployes = async (page: number = 1) => {
    setLoading(true);
    setError(null);
    try {
      const entrepriseIdNum = entrepriseId ? parseInt(entrepriseId) : undefined;
      const response = await getEmployes(page, planningPagination.limit, entrepriseIdNum);
      setPlanningEmployes(response.data);
      setPlanningPagination(response.pagination);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePlanningPageChange = (page: number) => {
    fetchPlanningEmployes(page);
  };

  const handleMarkAttendance = async (employeId: number, present: boolean, heuresTravaillees?: number) => {
    try {
      await markAttendance({
        employeId,
        date: selectedDate,
        present,
        heuresTravaillees: present ? heuresTravaillees : undefined
      });
      fetchAttendances(); // Refresh the list
    } catch (err: any) {
      setError(err.message);
    }
  };

  const getAttendanceForEmploye = (employeId: number) => {
    return attendances.find(a =>
      a.employeId === employeId &&
      a.date.startsWith(selectedDate)
    );
  };

  const fetchChartData = async () => {
    try {
      const entrepriseIdNum = user.role === 'SUPER_ADMIN' ? selectedEntrepriseId : (entrepriseId ? parseInt(entrepriseId) : undefined);
      const [attendanceData, paiementData] = await Promise.all([
        getMonthlyStats(entrepriseIdNum, chartYear),
        getPaiementStats(entrepriseIdNum, chartYear)
      ]);
      setAttendanceStats(attendanceData);
      setPaiementStats(paiementData);
    } catch (err: any) {
      console.error('Error fetching chart data:', err);
    }
  };

  const fetchEntreprises = async () => {
    if (user.role !== 'SUPER_ADMIN') return;

    try {
      const response = await getEntreprises(1, 100); // Récupérer beaucoup d'entreprises
      setEntreprises(response.data.map(ent => ({
        id: ent.id,
        nom: ent.nom,
        devise: ent.devise
      })));
    } catch (err: any) {
      console.error('Error fetching entreprises:', err);
    }
  };

  const fetchPayrollCycles = async () => {
    try {
      const entrepriseIdNum = entrepriseId ? parseInt(entrepriseId) : undefined;
      const response = await getPayrollCycles(1, 10, entrepriseIdNum);
      setPayrollCycles(response.data);
    } catch (err: any) {
      console.error('Error fetching payroll cycles:', err);
    }
  };

  const fetchActivePayrollCycles = async () => {
    try {
      const cycles = await getActivePayrollCycles();
      setActivePayrollCycles(cycles);
    } catch (err: any) {
      console.error('Error fetching active payroll cycles:', err);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCalculateCycle = async (cycle: PayrollCycle) => {
    try {
      const result = await calculatePayrollCycle(cycle.id);
      setPayrollCalculations(result.calculations);
      setSelectedPayrollCycle(cycle);
      setShowCalculationsModal(true);
      fetchActivePayrollCycles();
      fetchPayrollCycles();
    } catch (err: any) {
      console.error('Error calculating cycle:', err);
      alert('Erreur lors du calcul du cycle: ' + err.message);
    }
  };

  const handleApproveCycle = async (cycle: PayrollCycle) => {
    try {
      await approvePayrollCycle(cycle.id);
      fetchActivePayrollCycles();
      fetchPayrollCycles();
    } catch (err: any) {
      console.error('Error approving cycle:', err);
      alert('Erreur lors de l\'approbation du cycle: ' + err.message);
    }
  };

  const handleProcessCycle = async (cycle: PayrollCycle) => {
    if (!confirm('Êtes-vous sûr de vouloir traiter ce cycle de paie ? Cette action créera les paiements pour tous les employés.')) {
      return;
    }

    setProcessingPayroll(true);
    try {
      await processPayrollCycle(cycle.id, []); // Les calculs sont récupérés côté serveur
      fetchActivePayrollCycles();
      fetchPayrollCycles();
    } catch (err: any) {
      console.error('Error processing cycle:', err);
      alert('Erreur lors du traitement du cycle: ' + err.message);
    } finally {
      setProcessingPayroll(false);
    }
  };

  const handleCancelCycle = async (cycle: PayrollCycle) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler ce cycle de paie ?')) {
      return;
    }

    try {
      await cancelPayrollCycle(cycle.id);
      fetchActivePayrollCycles();
      fetchPayrollCycles();
    } catch (err: any) {
      console.error('Error canceling cycle:', err);
      alert('Erreur lors de l\'annulation du cycle: ' + err.message);
    }
  };

  const handleCreateUser = () => {
    setSelectedUser(null);
    setShowCreateUserModal(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setShowEditUserModal(true);
  };

  const handleDeleteUser = async (user: User) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer ${user.nom} ?`)) {
      try {
        await deleteUser(user.id);
        fetchUsers(); // Refresh the list
      } catch (err: any) {
        setError(err.message);
      }
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation de la taille (2MB max)
    if (file.size > 2 * 1024 * 1024) {
      alert('Le fichier est trop volumineux. Taille maximum: 2MB');
      return;
    }

    // Validation du type de fichier
    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner un fichier image valide');
      return;
    }

    const formData = new FormData();
    formData.append('logo', file);

    try {
      setLoading(true);
      await updateEntreprise(entreprise!.id, formData);
      // Refresh entreprise data
      fetchEntreprise();
      alert('Logo mis à jour avec succès !');
    } catch (err: any) {
      console.error('Error uploading logo:', err);
      alert('Erreur lors du téléchargement du logo: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogoDelete = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer le logo de l\'entreprise ?')) {
      return;
    }

    try {
      setLoading(true);
      await updateEntreprise(entreprise!.id, { logo: undefined });
      // Refresh entreprise data
      fetchEntreprise();
      alert('Logo supprimé avec succès !');
    } catch (err: any) {
      console.error('Error deleting logo:', err);
      alert('Erreur lors de la suppression du logo: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPayslip = async (paie: any) => {
    try {
      await generatePayslipPDF({
        employe: {
          prenom: paie.employe.prenom,
          nom: paie.employe.nom,
          telephone: paie.employe.telephone,
          typeContrat: paie.employe.typeContrat,
          salaire: paie.employe.salaire
        },
        cycle: {
          nom: paie.cycle.nom,
          dateDebut: paie.cycle.dateDebut,
          dateFin: paie.cycle.dateFin
        },
        salaireBrut: paie.salaireBrut,
        retenues: paie.retenues,
        salaireNet: paie.salaireNet,
        nombreAbsences: paie.nombreAbsences,
        statut: paie.statut,
        createdAt: paie.createdAt
      });
    } catch (error) {
      console.error('Erreur lors du téléchargement du bulletin:', error);
      alert('Erreur lors du téléchargement du bulletin PDF');
    }
  };

  const handleViewPayslip = (paie: any) => {
    setSelectedPaie(paie);
    setShowPayslipModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-gray-300 shadow-xl border-r border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            {(() => {
              console.log('Sidebar render - entreprise:', entreprise);
              console.log('Sidebar render - nom:', entreprise?.nom);
              console.log('Sidebar render - logo:', entreprise?.logo);
              return entreprise?.logo ? (
                <img
                  src={`http://localhost:3000/uploads/${entreprise.logo}`}
                  alt="Logo entreprise"
                  className="w-10 h-10 rounded-lg object-cover"
                  onError={(e) => {
                    console.log('Logo failed to load, showing fallback');
                    // Fallback to default icon if logo fails to load
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null;
            })()}
            <div className={`w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center ${entreprise?.logo ? 'hidden' : ''}`}>
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">
                {entreprise?.nom || 'Admin'}
              </h2>
              <p className="text-sm text-slate-500">Tableau de bord</p>
            </div>
          </div>
        </div>

        <nav className="p-4">
          <ul className="space-y-2">
            <li>
              <button
                onClick={() => setActiveTab("overview")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "overview"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <BarChart3 className="w-5 h-5" />
                Vue d'ensemble
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab("users")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "users"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Users className="w-5 h-5" />
              Employés
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab("user-management")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "user-management"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <UserCheck className="w-5 h-5" />
              Utilisateurs
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab("planning")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "planning"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Calendar className="w-5 h-5" />
                Planning
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab("payroll")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "payroll"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <DollarSign className="w-5 h-5" />
                Cycles de paie
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab("settings")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "settings"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Settings className="w-5 h-5" />
                Paramètres
              </button>
            </li>
          </ul>
        </nav>

        {/* Footer utilisateur */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
              {user.nom.charAt(0)}
            </div>
            <div className="flex-1">
              <p className="font-medium text-slate-800">{user.nom}</p>
              <p className="text-sm text-slate-500">{user.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Déconnexion
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            {entreprise ? `${entreprise.nom} - ` : "Chargement... - "}
            {activeTab === "overview" && "Vue d'ensemble"}
            {activeTab === "users" && "Gestion des employés"}
            {activeTab === "user-management" && "Gestion des utilisateurs"}
            {activeTab === "planning" && "Planning"}
            {activeTab === "payroll" && "Cycles de paie"}
            {activeTab === "settings" && "Paramètres"}
          </h1>
          <p className="text-slate-600">
            Bienvenue {user.nom}, voici votre tableau de bord entreprise
          </p>
        </div>

        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Sélecteurs */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">Évolution des statistiques</h2>
                <p className="text-slate-600">Suivi des présences et paiements</p>
              </div>
              <div className="flex items-center gap-4">
                {user.role === 'SUPER_ADMIN' && (
                  <>
                    <label className="text-sm font-medium text-slate-700">Entreprise:</label>
                    <select
                      value={selectedEntrepriseId || ''}
                      onChange={(e) => setSelectedEntrepriseId(e.target.value ? parseInt(e.target.value) : undefined)}
                      className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    >
                      <option value="">Toutes les entreprises</option>
                      {entreprises.map((ent) => (
                        <option key={ent.id} value={ent.id}>
                          {ent.nom}
                        </option>
                      ))}
                    </select>
                  </>
                )}
                <label className="text-sm font-medium text-slate-700">Année:</label>
                <select
                  value={chartYear}
                  onChange={(e) => setChartYear(parseInt(e.target.value))}
                  className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
                  <option value={new Date().getFullYear() - 1}>{new Date().getFullYear() - 1}</option>
                  <option value={new Date().getFullYear() - 2}>{new Date().getFullYear() - 2}</option>
                </select>
                <button
                  onClick={fetchChartData}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Actualiser
                </button>
              </div>
            </div>

            {/* Graphiques */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Graphique des présences */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Évolution des présences</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={attendanceStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="month"
                      tickFormatter={(month) => {
                        const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
                        return months[month - 1];
                      }}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(month) => {
                        const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
                        return months[month - 1];
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="presences" stroke="#10b981" name="Présences" strokeWidth={2} />
                    <Line type="monotone" dataKey="absences" stroke="#ef4444" name="Absences" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Graphique des heures travaillées */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Heures travaillées par mois</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={attendanceStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="month"
                      tickFormatter={(month) => {
                        const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
                        return months[month - 1];
                      }}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(month) => {
                        const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
                        return months[month - 1];
                      }}
                    />
                    <Bar dataKey="heuresTotales" fill="#3b82f6" name="Heures travaillées" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Graphique des paiements */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Montant total des paiements</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={paiementStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="month"
                      tickFormatter={(month) => {
                        const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
                        return months[month - 1];
                      }}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(month) => {
                        const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
                        return months[month - 1];
                      }}
                      formatter={(value) => [`${value.toLocaleString()} XOF`, 'Montant']}
                    />
                    <Line type="monotone" dataKey="totalMontant" stroke="#f59e0b" name="Montant total" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Graphique du nombre de paiements */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Nombre de paiements par mois</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={paiementStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="month"
                      tickFormatter={(month) => {
                        const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
                        return months[month - 1];
                      }}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(month) => {
                        const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
                        return months[month - 1];
                      }}
                    />
                    <Bar dataKey="nombrePaiements" fill="#8b5cf6" name="Nombre de paiements" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div className="space-y-6">
            {/* Header avec bouton ajouter */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">Employés</h2>
                <p className="text-slate-600">Gérez vos employés</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => fetchEmployes(pagination.page)}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Actualiser
                </button>
                <button
                  onClick={handleCreateEmploye}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter
                </button>
              </div>
            </div>

            {/* Liste des employés */}
            <div className="bg-gray-400 rounded-xl shadow-sm border border-green-600 p-6">
              {loading && (
                <div className="text-center py-8">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto text-green-600 mb-4" />
                  <p className="text-slate-600">Chargement des employés...</p>
                </div>
              )}

              {error && (
                <div className="text-center py-8">
                  <p className="text-red-600 mb-4">Erreur: {error}</p>
                  <button
                    onClick={() => fetchEmployes(1)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Réessayer
                  </button>
                </div>
              )}

              {!loading && !error && employes.length === 0 && (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-4">Aucun employé trouvé</p>
                  <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                    Ajouter le premier employé
                  </button>
                </div>
              )}

              {!loading && !error && employes.length > 0 && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {employes.map((employe) => (
                      <EmployeCard
                        key={employe.id}
                        employe={employe}
                        onEdit={handleEditEmploye}
                        onDelete={handleDeleteEmploye}
                      />
                    ))}
                  </div>

                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.totalPages}
                    onPageChange={handlePageChange}
                    className="mt-8"
                  />
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === "planning" && (
          <div className="space-y-6">
            {/* Header avec sélecteur de date */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">Pointage des employés</h2>
                <p className="text-slate-600">Marquez la présence des employés</p>
              </div>
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium text-slate-700">Date:</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
                <button
                  onClick={() => {
                    fetchPlanningEmployes(planningPagination.page);
                    fetchAttendances();
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Actualiser
                </button>
              </div>
            </div>

            {/* Liste des employés pour pointage */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              {loading && (
                <div className="text-center py-8">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto text-green-600 mb-4" />
                  <p className="text-slate-600">Chargement des employés...</p>
                </div>
              )}

              {error && (
                <div className="text-center py-8">
                  <p className="text-red-600 mb-4">Erreur: {error}</p>
                  <button
                    onClick={() => fetchEmployes(1)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Réessayer
                  </button>
                </div>
              )}

              {!loading && !error && planningEmployes.length > 0 && (
                <>
                  <div className="space-y-4">
                    {planningEmployes.map((employe) => {
                      const attendance = getAttendanceForEmploye(employe.id);
                      return (
                        <div key={employe.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                          <div>
                            <h3 className="font-medium text-slate-800">{employe.prenom} {employe.nom}</h3>
                            <p className="text-sm text-slate-500">{employe.typeContrat}</p>
                          </div>
                          <div className="flex items-center gap-4">
                            {attendance ? (
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-1 rounded text-sm ${
                                  attendance.present
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {attendance.present ? 'Présent' : 'Absent'}
                                </span>
                                {attendance.present && attendance.heuresTravaillees && (
                                  <span className="text-sm text-slate-600">
                                    {attendance.heuresTravaillees}h
                                  </span>
                                )}
                                <button
                                  onClick={() => handleMarkAttendance(employe.id, !attendance.present)}
                                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                                >
                                  Modifier
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleMarkAttendance(employe.id, true, 8)}
                                  className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                                >
                                  Présent (8h)
                                </button>
                                <button
                                  onClick={() => handleMarkAttendance(employe.id, false)}
                                  className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                                >
                                  Absent
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <Pagination
                    currentPage={planningPagination.page}
                    totalPages={planningPagination.totalPages}
                    onPageChange={handlePlanningPageChange}
                    className="mt-8"
                  />
                </>
              )}

              {!loading && !error && planningEmployes.length === 0 && (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-4">Aucun employé trouvé</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "payroll" && (
          <div className="space-y-6">
            {/* Header avec boutons d'action */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">Cycles de paie</h2>
                <p className="text-slate-600">Gérez les cycles de paiement des employés</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    fetchPayrollCycles();
                    fetchActivePayrollCycles();
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Actualiser
                </button>
                <button
                  onClick={() => setShowPayrollModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Nouveau cycle
                </button>
              </div>
            </div>

            {/* Cycles actifs */}
            {activePayrollCycles.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-blue-800 mb-4">Cycles actifs</h3>
                <div className="grid gap-4">
                  {activePayrollCycles.map((cycle) => (
                    <div key={cycle.id} className="bg-white p-4 rounded-lg border border-blue-200">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-semibold text-slate-800">{cycle.nom}</h4>
                          <p className="text-sm text-slate-600">
                            {new Date(cycle.dateDebut).toLocaleDateString()} - {new Date(cycle.dateFin).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-slate-500">
                            Statut: <span className={`font-medium ${
                              cycle.statut === 'BROUILLON' ? 'text-gray-600' :
                              cycle.statut === 'CALCULE' ? 'text-orange-600' :
                              cycle.statut === 'APPROUVE' ? 'text-green-600' : 'text-red-600'
                            }`}>{cycle.statut}</span>
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {cycle.statut === 'BROUILLON' && (
                            <button
                              onClick={() => handleCalculateCycle(cycle)}
                              className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                            >
                              Calculer
                            </button>
                          )}
                          {cycle.statut === 'CALCULE' && (
                            <button
                              onClick={() => handleApproveCycle(cycle)}
                              className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                            >
                              Approuver
                            </button>
                          )}
                          {cycle.statut === 'APPROUVE' && (
                            <button
                              onClick={() => handleProcessCycle(cycle)}
                              disabled={processingPayroll}
                              className="px-3 py-1 bg-purple-600 text-white text-sm rounded hover:bg-purple-700 disabled:opacity-50"
                            >
                              {processingPayroll ? 'Traitement...' : 'Traiter'}
                            </button>
                          )}
                          <button
                            onClick={() => handleCancelCycle(cycle)}
                            className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                          >
                            Annuler
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Liste des cycles */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Historique des cycles</h3>
              {payrollCycles.length === 0 ? (
                <p className="text-slate-500">Aucun cycle de paie trouvé.</p>
              ) : (
                <div className="space-y-4">
                  {payrollCycles.map((cycle) => (
                    <div key={cycle.id} className="border border-slate-200 rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-semibold text-slate-800">{cycle.nom}</h4>
                          <p className="text-sm text-slate-600">
                            {new Date(cycle.dateDebut).toLocaleDateString()} - {new Date(cycle.dateFin).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-slate-500">
                            {cycle.nombreEmployes} employés • {cycle.totalMontant?.toLocaleString() || 0} XOF
                          </p>
                          <p className="text-sm text-slate-500">
                            Statut: <span className={`font-medium ${
                              cycle.statut === 'TRAITE' ? 'text-green-600' :
                              cycle.statut === 'ANNULE' ? 'text-red-600' : 'text-gray-600'
                            }`}>{cycle.statut}</span>
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedPayrollCycle(cycle);
                              setShowCalculationsModal(true);
                            }}
                            className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                          >
                            Détails
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "user-management" && (
          <div className="space-y-6">
            {/* Header avec bouton ajouter */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">Utilisateurs</h2>
                <p className="text-slate-600">Gérez les administrateurs et caissiers</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => fetchUsers()}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Actualiser
                </button>
                <button
                  onClick={handleCreateUser}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un caissier
                </button>
              </div>
            </div>

            {/* Liste des utilisateurs */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              {loading && (
                <div className="text-center py-8">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-4" />
                  <p className="text-slate-600">Chargement des utilisateurs...</p>
                </div>
              )}

              {error && (
                <div className="text-center py-8">
                  <p className="text-red-600 mb-4">Erreur: {error}</p>
                  <button
                    onClick={() => fetchUsers()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Réessayer
                  </button>
                </div>
              )}

              {!loading && !error && users.length === 0 && (
                <div className="text-center py-8">
                  <UserCheck className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-4">Aucun utilisateur trouvé</p>
                  <button
                    onClick={handleCreateUser}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Ajouter le premier caissier
                  </button>
                </div>
              )}

              {!loading && !error && users.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {users.map((user) => (
                    <UserCard
                      key={user.id}
                      user={user}
                      onEdit={handleEditUser}
                      onDelete={handleDeleteUser}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-semibold text-slate-800 mb-6">Paramètres de l'entreprise</h2>

              {/* Section Logo */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-slate-800">Logo de l'entreprise</h3>

                <div className="flex items-center gap-6">
                  {/* Affichage du logo actuel */}
                  <div className="flex flex-col items-center">
                    <div className="w-24 h-24 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center bg-slate-50">
                      {entreprise?.logo ? (
                        <img
                          src={`http://localhost:3000/uploads/${entreprise.logo}`}
                          alt="Logo entreprise"
                          className="w-full h-full object-cover rounded-lg"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                          }}
                        />
                      ) : null}
                      <div className={`w-12 h-12 bg-slate-400 rounded-lg flex items-center justify-center ${entreprise?.logo ? 'hidden' : ''}`}>
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <p className="text-sm text-slate-500 mt-2">Logo actuel</p>
                  </div>

                  {/* Upload de nouveau logo */}
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Modifier le logo
                    </label>
                    <div className="space-y-3">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                      <p className="text-xs text-slate-500">
                        Formats acceptés: JPG, PNG, GIF. Taille max: 2MB
                      </p>
                      {entreprise?.logo && (
                        <p className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                          ✅ Logo actuel: {entreprise.logo}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bouton de suppression */}
                {entreprise?.logo && (
                  <div className="flex gap-3">
                    <button
                      onClick={handleLogoDelete}
                      className="px-4 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      Supprimer le logo
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Modal de création d'employé */}
        <EmployeFormModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={fetchEmployes}
          employe={null}
          isEdit={false}
          entrepriseId={entrepriseId ? parseInt(entrepriseId) : undefined}
        />

        {/* Modal de modification d'employé */}
        <EmployeFormModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          onSuccess={fetchEmployes}
          employe={selectedEmploye}
          isEdit={true}
          entrepriseId={entrepriseId ? parseInt(entrepriseId) : undefined}
        />

        {/* Modal de création d'utilisateur */}
        <UserFormModal
          isOpen={showCreateUserModal}
          onClose={() => setShowCreateUserModal(false)}
          onSuccess={fetchUsers}
          user={null}
          isEdit={false}
        />

        {/* Modal de modification d'utilisateur */}
        <UserFormModal
          isOpen={showEditUserModal}
          onClose={() => setShowEditUserModal(false)}
          onSuccess={fetchUsers}
          user={selectedUser}
          isEdit={true}
        />

        {/* Modal de création de cycle de paie */}
        {showPayrollModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h2 className="text-lg font-semibold mb-4">Nouveau cycle de paie</h2>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                try {
                  await createPayrollCycle({
                    nom: formData.get("nom") as string,
                    dateDebut: formData.get("dateDebut") as string,
                    dateFin: formData.get("dateFin") as string,
                    commentaires: formData.get("commentaires") as string,
                    entrepriseId: entrepriseId ? parseInt(entrepriseId) : undefined
                  });
                  setShowPayrollModal(false);
                  fetchPayrollCycles();
                  fetchActivePayrollCycles();
                } catch (err: any) {
                  alert('Erreur lors de la création du cycle: ' + err.message);
                }
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom du cycle
                  </label>
                  <input
                    type="text"
                    name="nom"
                    placeholder="Ex: Paie Octobre 2024"
                    className="w-full border p-2 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de début
                  </label>
                  <input
                    type="date"
                    name="dateDebut"
                    className="w-full border p-2 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de fin
                  </label>
                  <input
                    type="date"
                    name="dateFin"
                    className="w-full border p-2 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Commentaires (optionnel)
                  </label>
                  <textarea
                    name="commentaires"
                    placeholder="Commentaires sur ce cycle..."
                    className="w-full border p-2 rounded"
                    rows={3}
                  />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowPayrollModal(false)}
                    className="px-4 py-2 border rounded hover:bg-gray-50"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Créer le cycle
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal des calculs de paie */}
        {showCalculationsModal && selectedPayrollCycle && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Calculs du cycle: {selectedPayrollCycle.nom}</h2>
                <button
                  onClick={() => setShowCalculationsModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded p-4">
                  <h3 className="font-semibold text-blue-800">Informations du cycle</h3>
                  <p className="text-blue-700">
                    Période: {new Date(selectedPayrollCycle.dateDebut).toLocaleDateString()} - {new Date(selectedPayrollCycle.dateFin).toLocaleDateString()}
                  </p>
                  <p className="text-blue-700">
                    Statut: <span className={`font-medium ${
                      selectedPayrollCycle.statut === 'BROUILLON' ? 'text-gray-600' :
                      selectedPayrollCycle.statut === 'CALCULE' ? 'text-orange-600' :
                      selectedPayrollCycle.statut === 'APPROUVE' ? 'text-green-600' : 'text-red-600'
                    }`}>{selectedPayrollCycle.statut}</span>
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">Calculs des salaires</h3>
                  {payrollCalculations.length === 0 ? (
                    <p className="text-gray-500">Aucun calcul disponible.</p>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {payrollCalculations.map((calc, index) => (
                        <div key={index} className="bg-gray-50 border border-gray-200 rounded p-3">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-medium text-gray-800">
                                {calc.employe.prenom} {calc.employe.nom}
                              </p>
                              <p className="text-sm text-gray-600">
                                Contrat: {calc.employe.typeContrat} • Salaire de base: {calc.employe.salaire.toLocaleString()} XOF
                              </p>
                              <p className="text-xs text-gray-500">{calc.description}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="text-right mr-4">
                                <p className="font-semibold text-green-600">
                                  {calc.montant.toLocaleString()} XOF
                                </p>
                              </div>
                              <button
                                onClick={() => handleViewPayslip(calc)}
                                className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                                title="Voir le bulletin de paie"
                              >
                                Voir
                              </button>
                              <button
                                onClick={() => handleDownloadPayslip(calc)}
                                className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                                title="Télécharger le bulletin PDF"
                              >
                                PDF
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <button
                    onClick={() => setShowCalculationsModal(false)}
                    className="px-4 py-2 border rounded hover:bg-gray-50"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal du bulletin de paie */}
        {showPayslipModal && selectedPaie && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-6 border-b border-slate-200">
                <h2 className="text-lg font-semibold">Bulletin de paie</h2>
                <button
                  onClick={() => setShowPayslipModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-xl"
                >
                  ✕
                </button>
              </div>

              <div className="p-6">
                <Payslip
                  paie={selectedPaie}
                  onDownloadPDF={() => handleDownloadPayslip(selectedPaie)}
                />
              </div>

              <div className="flex justify-end gap-2 p-6 border-t border-slate-200">
                <button
                  onClick={() => setShowPayslipModal(false)}
                  className="px-4 py-2 border rounded hover:bg-gray-50"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
