"use client";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, DollarSign, Users, Clock, Plus, LogOut, RefreshCw, BarChart3, History, FileText, Receipt } from "lucide-react";
import PaiementCard from "../components/PaiementCard";
import Pagination from "../components/Pagination";
import { getPaiements, createPaiement, getPaiementsByEmploye, Paiement as PaiementType, PaginatedPaiementsResponse } from "../services/paiementService";
import { searchEmployes, getUnpaidEmployes, Employe } from "../services/employeService";
import { getAttendancesByEmploye, Attendance } from "../services/attendanceService";
import { logout } from "../services/authService";
import { generateSimplePaymentReceiptPDF } from "../utils/pdfGenerator";

export default function CaissierDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [activeTab, setActiveTab] = useState('dashboard');
  const [paiementsData, setPaiementsData] = useState<PaginatedPaiementsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Employe[]>([]);
  const [selectedEmploye, setSelectedEmploye] = useState<Employe | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [allEmployes, setAllEmployes] = useState<Employe[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showPaymentMode, setShowPaymentMode] = useState(false);
  const [unpaidEmployes, setUnpaidEmployes] = useState<Employe[]>([]);
  const [selectedPaidEmploye, setSelectedPaidEmploye] = useState<Employe | null>(null);
  const [showPaymentDetails, setShowPaymentDetails] = useState(false);
  const [employePayments, setEmployePayments] = useState<PaiementType[]>([]);
  const [allPaiements, setAllPaiements] = useState<PaiementType[]>([]);
  const [todayAbsences, setTodayAbsences] = useState<Set<number>>(new Set());
  const [payingEmployeId, setPayingEmployeId] = useState<number | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState<number | null>(null);
  const [calculatedSalaries, setCalculatedSalaries] = useState<Record<number, number>>({});

  // Fonction pour calculer le salaire en fonction des absences
  const calculateSalaryWithAbsences = async (employe: Employe): Promise<number> => {
    console.log(`Calcul du salaire pour ${employe.prenom} ${employe.nom} (${employe.typeContrat})`);

    // Pour les employés journaliers, vérifier s'ils sont absents aujourd'hui
    if (employe.typeContrat === 'JOURNALIER') {
      try {
        const today = new Date().toISOString().split('T')[0];
        const attendances = await getAttendancesByEmploye(employe.id);
        const todayAttendance = attendances.find(a => a.date.startsWith(today));

        if (todayAttendance && !todayAttendance.present) {
          console.log(`${employe.prenom} ${employe.nom} est absent aujourd'hui - salaire = 0`);
          return 0;
        }
      } catch (error) {
        console.log(`Erreur vérification présence pour ${employe.prenom} ${employe.nom}, considéré présent:`, error);
      }
      return employe.salaire;
    }

    const today = new Date();
    let periodStart: Date;
    let periodEnd: Date = new Date(today);

    switch (employe.typeContrat) {
      case 'HEBDOMADAIRE':
        const dayOfWeek = today.getDay();
        const monday = new Date(today);
        monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        periodStart = monday;
        break;
      case 'MENSUEL':
        periodStart = new Date(today.getFullYear(), today.getMonth(), 1);
        periodEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        break;
      default:
        return employe.salaire;
    }

    try {
      const allAttendances = await getAttendancesByEmploye(employe.id);

      const periodAttendances = allAttendances.filter(attendance => {
        const attendanceDate = new Date(attendance.date);
        return attendanceDate >= periodStart && attendanceDate <= periodEnd;
      });

      switch (employe.typeContrat) {
        case 'HEBDOMADAIRE':
          // Calculer le nombre de jours travaillés cette semaine
          const workedDays = periodAttendances.filter(a => a.present).length;
          const totalWeekDays = 7; // Lundi à dimanche

          // Si aucune présence enregistrée, considérer comme présent (salaire normal)
          const weeklySalary = workedDays === 0 ? employe.salaire : (employe.salaire / totalWeekDays) * workedDays;
          console.log(`${employe.prenom} ${employe.nom}: ${workedDays}/${totalWeekDays} jours travaillés, salaire = ${weeklySalary}`);
          return weeklySalary;

        case 'MENSUEL':
          // Calculer le nombre de jours travaillés ce mois
          const workedMonthDays = periodAttendances.filter(a => a.present).length;
          const totalMonthDays = periodEnd.getDate(); // Nombre de jours dans le mois

          // Si aucune présence enregistrée, considérer comme présent (salaire normal)
          const monthlySalary = workedMonthDays === 0 ? employe.salaire : (employe.salaire / totalMonthDays) * workedMonthDays;
          console.log(`${employe.prenom} ${employe.nom}: ${workedMonthDays}/${totalMonthDays} jours travaillés, salaire = ${monthlySalary}`);
          return monthlySalary;

        default:
          return employe.salaire;
      }
    } catch (error) {
      console.error(`Erreur lors du calcul du salaire pour ${employe.prenom} ${employe.nom}:`, error);
      // En cas d'erreur, retourner le salaire normal
      return employe.salaire;
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Chargement des paiements
  useEffect(() => {
    const loadPaiements = async () => {
      try {
        const data = await getPaiements(currentPage, 2);
        setPaiementsData(data);
      } catch (error) {
        console.error("Erreur lors du chargement des paiements:", error);
      } finally {
        setLoading(false);
      }
    };
    loadPaiements();
  }, [currentPage]);

  // Fonction pour charger tous les paiements
  const loadAllPaiements = async () => {
    try {
      // Pour l'instant, charger beaucoup de pages (par exemple 100 pour couvrir)
      const response = await getPaiements(1, 100); // Charger beaucoup pour avoir tous
      setAllPaiements(response.data);
      return response.data;
    } catch (error) {
      console.error("Erreur lors du chargement de tous les paiements:", error);
      return [];
    }
  };

  // Fonction pour charger les absences du jour
  const loadTodayAbsences = async (employes: Employe[]) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const absences = new Set<number>();

      // Pour chaque employé, vérifier s'il était absent aujourd'hui
      // Limiter à 10 employés maximum pour éviter trop d'appels API
      const employesToCheck = employes.slice(0, 10);

      for (const employe of employesToCheck) {
        try {
          const attendances = await getAttendancesByEmploye(employe.id);
          const todayAttendance = attendances.find(a => a.date.startsWith(today));
          if (todayAttendance && !todayAttendance.present) {
            absences.add(employe.id);
          }
        } catch (error) {
          // Si erreur, on ne bloque pas le chargement complet
          console.log(`Erreur pour ${employe.prenom} ${employe.nom}, considéré comme présent`);
        }
      }

      setTodayAbsences(absences);
    } catch (error) {
      console.error("Erreur lors du chargement des absences:", error);
      // En cas d'erreur générale, on considère que personne n'est absent
      setTodayAbsences(new Set());
    }
  };

  // Fonction pour charger les employés
  const loadEmployes = async () => {
    try {
      const data = await searchEmployes(""); // "" pour récupérer tous
      setAllEmployes(data);

      // Initialiser les salaires calculés avec le salaire de base
      const initialSalaries = data.reduce((acc, emp) => {
        acc[emp.id] = emp.salaire;
        return acc;
      }, {} as Record<number, number>);
      setCalculatedSalaries(initialSalaries);

      const allPaiementsData = await loadAllPaiements();
      updateUnpaidEmployes(data, allPaiementsData);

      // Charger les absences après avoir chargé les employés
      await loadTodayAbsences(data);

      // Calculer les salaires
      await calculateAllSalaries(data);
    } catch (error) {
      console.error("Erreur lors du chargement des employés:", error);
    }
  };

  // Fonction pour calculer les salaires de tous les employés
  const calculateAllSalaries = async (employes: Employe[]) => {
    const salaries: Record<number, number> = {};
    for (const employe of employes) {
      try {
        const salary = await calculateSalaryWithAbsences(employe);
        salaries[employe.id] = salary;
      } catch (error) {
        console.error(`Erreur calcul salaire pour ${employe.prenom} ${employe.nom}:`, error);
        salaries[employe.id] = employe.salaire; // Fallback
      }
    }
    setCalculatedSalaries(salaries);
  };

  // Chargement initial des employés
  useEffect(() => {
    loadEmployes();
  }, [paiementsData]);

  // Charger les paiements et employés quand on va dans l'onglet reçus
  useEffect(() => {
    if (activeTab === 'receipts') {
      loadAllPaiements();
      // S'assurer que les employés sont chargés pour les reçus
      if (allEmployes.length === 0) {
        loadEmployes();
      }
    }
  }, [activeTab]);

  // Mise à jour périodique des employés (toutes les 30 secondes)
  useEffect(() => {
    const interval = setInterval(() => {
      loadEmployes();
    }, 30000); // 30 secondes

    return () => clearInterval(interval);
  }, [paiementsData]);

  // Fonction pour déterminer les employés non payés
  const updateUnpaidEmployes = (employes: Employe[], paiements: PaiementType[]) => {
    const paidEmployeIds = new Set(paiements.map(p => p.employeId));
    const unpaid = employes.filter(employe => !paidEmployeIds.has(employe.id));
    setUnpaidEmployes(unpaid);
  };

  // Fonction pour vérifier si un employé est payé
  const isEmployePaid = (employeId: number) => {
    return !unpaidEmployes.some(emp => emp.id === employeId);
  };

  // Gestionnaire pour basculer en mode paiement
  const handleAddPaymentClick = async () => {
    try {
      // Recharger les employés et absences
      await loadEmployes();

      // Essayer de récupérer les employés non payés, sinon utiliser une logique de fallback
      let unpaidEmployesData: Employe[] = [];
      try {
        unpaidEmployesData = await getUnpaidEmployes();
      } catch (unpaidError) {
        console.warn("API getUnpaidEmployes non disponible, utilisation de fallback:", unpaidError);
        // Fallback: filtrer les employés qui ne sont pas dans les paiements du jour
        const today = new Date().toISOString().split('T')[0];
        const paidToday = allPaiements
          .filter(p => p.date.startsWith(today))
          .map(p => p.employeId);
        unpaidEmployesData = allEmployes.filter(emp => !paidToday.includes(emp.id));
      }

      setUnpaidEmployes(unpaidEmployesData);
      setShowPaymentMode(true);
    } catch (error) {
      console.error("Erreur lors du chargement des données de paiement:", error);
      // Pas d'alerte - gestion silencieuse des erreurs
    }
  };

  // Gestionnaire pour annuler le mode paiement
  const handleCancelPayment = () => {
    setShowPaymentMode(false);
  };

  // Gestionnaire pour afficher les détails du paiement d'un employé
  const handleEmployeClick = async (employe: Employe) => {
    try {
      const paiements = await getPaiementsByEmploye(employe.id);
      setSelectedPaidEmploye(employe);
      setEmployePayments(paiements);
      setShowPaymentDetails(true);
    } catch (error) {
      console.error("Erreur lors du chargement des paiements:", error);
      // Pas d'alerte - gestion silencieuse des erreurs
    }
  };

  // Gestionnaire pour payer un employé
  const handlePayEmploye = async (employe: Employe) => {
    setPayingEmployeId(employe.id);

    try {
      console.log(`Début du paiement pour ${employe.prenom} ${employe.nom}`);

      // Vérification spéciale pour les employés journaliers absents
      if (employe.typeContrat === 'JOURNALIER') {
        const today = new Date().toISOString().split('T')[0];
        try {
          const attendances = await getAttendancesByEmploye(employe.id);
          const todayAttendance = attendances.find(a => a.date.startsWith(today));

          if (todayAttendance && !todayAttendance.present) {
            alert(`Impossible de payer ${employe.prenom} ${employe.nom} : cet employé journalier est marqué comme absent aujourd'hui.`);
            return;
          }
        } catch (attendanceError) {
          console.log(`Erreur vérification présence pour ${employe.prenom} ${employe.nom}, considéré présent:`, attendanceError);
        }
      }

      // Calculer le salaire en fonction des absences
      console.log(`Calcul du salaire pour ${employe.typeContrat}`);
      const calculatedSalary = await calculateSalaryWithAbsences(employe);
      console.log(`Salaire calculé: ${calculatedSalary} XOF`);

      // Validation des données avant envoi
      if (calculatedSalary === null || calculatedSalary === undefined || isNaN(calculatedSalary)) {
        throw new Error(`Salaire calculé invalide: ${calculatedSalary}`);
      }

      if (!employe.id || isNaN(employe.id)) {
        throw new Error(`ID employé invalide: ${employe.id}`);
      }

      const newPaiement = {
        montant: Number(calculatedSalary), // S'assurer que c'est un nombre
        description: `Paiement salaire ${employe.typeContrat.toLowerCase()} - ${new Date().toLocaleDateString()}`,
        employeId: Number(employe.id), // S'assurer que c'est un nombre
      };

      console.log('Données validées pour le paiement:', newPaiement);

      // Vérification finale
      if (newPaiement.montant <= 0) {
        throw new Error(`Erreur de calcul: le montant calculé est de ${newPaiement.montant} XOF. Vérifiez les données de présence.`);
      }

      console.log('Création du paiement avec les données:', newPaiement);
      const result = await createPaiement(newPaiement);
      console.log('Paiement créé avec succès, résultat:', result);

      // Indication visuelle temporaire de succès
      setPaymentSuccess(employe.id);
      setTimeout(async () => {
        setPaymentSuccess(null);
        setShowPaymentMode(false); // Fermer après le message de succès

        // Recharger les données après la fermeture
        try {
          console.log('Rechargement des données...');
          const [paiementsData, employesData] = await Promise.all([
            getPaiements(currentPage, 2),
            searchEmployes("")
          ]);

          setPaiementsData(paiementsData);
          setAllEmployes(employesData);

          // Mettre à jour la liste des non-payés
          const allPaiementsData = await loadAllPaiements();
          updateUnpaidEmployes(employesData, allPaiementsData);

          console.log('Données rechargées avec succès');
        } catch (reloadError) {
          console.error("Erreur lors du rechargement des données:", reloadError);
          // Ne pas afficher d'alerte pour les erreurs de rechargement
        }
      }, 3000); // Disparaît après 3 secondes
    } catch (error) {
      console.error("Erreur lors du paiement:", error);
      if (!(error instanceof Error) || !error.message.includes("montant calculé est de 0")) {
        alert(`Erreur lors du paiement: ${error instanceof Error ? error.message : String(error)}`);
      }
    } finally {
      setPayingEmployeId(null);
    }
  };

  // Recherche d'employés
  const handleSearch = async (query: string) => {
    if (query.length < 3) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }
    try {
      const results = await searchEmployes(query);
      setSearchResults(results);
      setShowResults(true);
    } catch (error) {
      console.error("Erreur lors de la recherche:", error);
      setSearchResults([]);
      setShowResults(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    handleSearch(query);
  };

  const selectEmploye = (employe: Employe) => {
    setSelectedEmploye(employe);
    setSearchQuery(`${employe.prenom} ${employe.nom}`);
    setShowResults(false);
  };

  const handleAddPaiement = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedEmploye) {
      // Pas d'alerte - validation silencieuse
      return;
    }

    const formData = new FormData(e.currentTarget);
    const newPaiement = {
      montant: Number(formData.get("montant")),
      description: formData.get("description") as string,
      employeId: selectedEmploye.id,
    };

    try {
      await createPaiement(newPaiement);
      // Pas d'alerte - mise à jour silencieuse

      // Indication visuelle temporaire de succès pour paiement manuel
      if (selectedEmploye) {
        setPaymentSuccess(selectedEmploye.id);
        setTimeout(() => setPaymentSuccess(null), 3000);
      }

      setShowForm(false);
      setSelectedEmploye(null);
      setSearchQuery("");

      // Tenter de recharger les données
      try {
        const [data, allPaiementsData] = await Promise.all([
          getPaiements(currentPage, 2),
          loadAllPaiements()
        ]);
        setPaiementsData(data);
      } catch (reloadError) {
        console.error("Erreur lors du rechargement des données:", reloadError);
        // Pas d'alerte - gestion silencieuse des erreurs de rechargement
      }
    } catch (error) {
      console.error("Erreur lors de la création du paiement:", error);
      alert(`Erreur lors de la création du paiement: ${error instanceof Error ? error.message : String(error)}`);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-white shadow-xl border-r border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">
                {user.entrepriseNom ? `${user.entrepriseNom} - ` : ''}Caissier
              </h2>
              <p className="text-sm text-slate-500">Tableau de bord</p>
            </div>
          </div>
        </div>

        <nav className="p-4">
          <ul className="space-y-2">
            <li>
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <BarChart3 className="w-5 h-5" />
                Tableau de bord
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('history')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'history'
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <History className="w-5 h-5" />
                Historique des paiements
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('new-payment')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'new-payment'
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Plus className="w-5 h-5" />
                Nouveau paiement
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('receipts')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'receipts'
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Receipt className="w-5 h-5" />
                Reçus de paiement
              </button>
            </li>
          </ul>
        </nav>

        {/* Footer utilisateur */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold">
              {user.nom ? user.nom.charAt(0).toUpperCase() : 'C'}
            </div>
            <div className="flex-1">
              <p className="font-medium text-slate-800">{user.nom || 'Caissier'}</p>
              <p className="text-sm text-slate-500">Gestion des paiements</p>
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
            {activeTab === 'dashboard' && 'Tableau de bord'}
            {activeTab === 'history' && 'Historique des paiements'}
            {activeTab === 'new-payment' && 'Nouveau paiement'}
            {activeTab === 'receipts' && 'Reçus de paiement'}
          </h1>
          <p className="text-slate-600">
            Bienvenue {user.nom || 'caissier'}, voici votre espace de gestion des paiements
          </p>
        </div>

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-xl shadow p-4 flex items-center gap-4">
                <DollarSign className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-sm text-slate-500">Total payé</p>
                  <p className="text-lg font-bold">
                    {paiementsData ? paiementsData.data.reduce((acc: number, p) => acc + p.montant, 0).toLocaleString() : 0} XOF
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow p-4 flex items-center gap-4">
                <Users className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-sm text-slate-500">Employés payés</p>
                  <p className="text-lg font-bold">{paiementsData ? new Set(paiementsData.data.map((p) => p.employe.nom)).size : 0}</p>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow p-4 flex items-center gap-4">
                <Clock className="w-8 h-8 text-orange-600" />
                <div>
                  <p className="text-sm text-slate-500">Dernier paiement</p>
                  <p className="text-lg font-bold">
                    {paiementsData && paiementsData.data.length > 0 ? new Date(paiementsData.data[paiementsData.data.length - 1].date).toLocaleDateString() : "-"}
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow p-4 flex items-center gap-4">
                <CreditCard className="w-8 h-8 text-purple-600" />
                <div>
                  <p className="text-sm text-slate-500">Nombre de paiements</p>
                  <p className="text-lg font-bold">{paiementsData ? paiementsData.pagination.total : 0}</p>
                </div>
              </div>
            </div>

            {/* Section Liste des employés */}
            <div className="bg-white rounded-xl shadow p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-800">Liste des employés</h2>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-slate-700 font-semibold">
                    <Users className="w-5 h-5" />
                    {allEmployes.length}
                  </div>
                  <button
                    onClick={loadEmployes}
                    className="flex items-center gap-2 px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    title="Actualiser la liste"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Actualiser
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {allEmployes.map((employe) => {
                  const paid = isEmployePaid(employe.id);
                  return (
                    <div
                      key={employe.id}
                      className={`flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 shadow-sm ${
                        paid ? 'cursor-pointer hover:bg-slate-100 transition-colors' : ''
                      }`}
                      onClick={paid ? () => handleEmployeClick(employe) : undefined}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-500 rounded-full flex items-center justify-center text-white font-bold">
                          {employe.prenom[0]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{employe.prenom} {employe.nom}</p>
                          <p className="text-sm text-slate-500">{employe.typeContrat} - {employe.telephone}</p>
                          {paid && <p className="text-xs text-green-600 font-medium">Payé</p>}
                          {paymentSuccess === employe.id && (
                            <p className="text-xs text-green-600 font-medium animate-pulse">✓ Paiement effectué</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-slate-800">
                          {employe.salaire.toLocaleString()} XOF
                        </p>
                        {employe.typeContrat !== 'JOURNALIER' && (
                          <p className="text-xs text-slate-500">
                            {employe.typeContrat.toLowerCase()}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            {/* Liste des paiements */}
            <div className="bg-white rounded-xl shadow p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Historique des paiements</h2>
                <button
                  onClick={() => {
                    const loadPaiements = async () => {
                      try {
                        const [data, allPaiementsData] = await Promise.all([
                          getPaiements(currentPage, 2),
                          loadAllPaiements()
                        ]);
                        setPaiementsData(data);
                      } catch (error) {
                        console.error("Erreur lors du rechargement des paiements:", error);
                      }
                    };
                    loadPaiements();
                  }}
                  className="flex items-center gap-2 px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  title="Actualiser les paiements"
                >
                  <RefreshCw className="w-4 h-4" />
                  Actualiser
                </button>
              </div>
              {loading ? (
                <p className="text-slate-500">Chargement...</p>
              ) : !paiementsData || paiementsData.data.length === 0 ? (
                <p className="text-slate-500">Aucun paiement enregistré.</p>
              ) : (
                <div className="grid gap-4">
                  {paiementsData.data.map((paiement: PaiementType) => (
                    <PaiementCard key={paiement.id} paiement={paiement} />
                  ))}
                </div>
              )}
            </div>

            {/* Pagination */}
            {paiementsData && paiementsData.pagination.totalPages > 1 && (
              <div className="mt-6">
                <Pagination
                  currentPage={currentPage}
                  totalPages={paiementsData.pagination.totalPages}
                  onPageChange={setCurrentPage}
                  className="justify-center"
                />
              </div>
            )}
          </div>
        )}

        {activeTab === 'new-payment' && (
          <div className="space-y-6">
            {/* Boutons d'action */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">Nouveau paiement</h2>
                <p className="text-slate-600">Effectuer un paiement pour un employé</p>
              </div>
              <div className="flex gap-3">
                {!showPaymentMode ? (
                  <>
                    <button
                      onClick={handleAddPaymentClick}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow hover:bg-green-700 transition-colors"
                    >
                      <Plus className="w-4 h-4" /> Paiement rapide
                    </button>
                    <button
                      onClick={async () => {
                        // Synchronisation simplifiée et robuste
                        try {
                          await loadEmployes();
                          // Pas d'alerte - synchronisation silencieuse
                        } catch (error) {
                          console.error("Erreur lors de la synchronisation:", error);
                          // Pas d'alerte - gestion silencieuse des erreurs
                        }
                      }}
                      className="bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow hover:bg-orange-700 transition-colors"
                      title="Actualiser les données des employés"
                    >
                      <RefreshCw className="w-4 h-4" /> Actualiser
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleCancelPayment}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow hover:bg-gray-700 transition-colors"
                  >
                    Annuler
                  </button>
                )}
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Paiement manuel
                </button>
              </div>
            </div>

            {/* Employés non payés */}
            {showPaymentMode && (
              <div className="bg-white rounded-xl shadow p-4">
                <h3 className="text-lg font-semibold mb-4">Employés non payés</h3>
                {unpaidEmployes.length === 0 ? (
                  <p className="text-slate-500">Tous les employés ont été payés.</p>
                ) : (
                  <div className="grid gap-4">
                    {unpaidEmployes.map((employe) => {
                      const wasAbsent = todayAbsences.has(employe.id);
                      const salaryIsZero = calculatedSalaries[employe.id] === 0;
                      const cannotPay = wasAbsent || salaryIsZero;
                      
                      return (
                        <div key={employe.id} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                          <div className="flex justify-between items-center">
                            <div>
                              <h4 className="font-semibold text-slate-800">
                                {employe.prenom} {employe.nom}
                              </h4>
                              <p className="text-sm text-slate-600">
                                Contrat: {employe.typeContrat} | Téléphone: {employe.telephone}
                              </p>
                              <p className="text-sm font-medium text-green-600">
                                Salaire calculé: {calculatedSalaries[employe.id]?.toLocaleString() || 0} XOF
                              </p>
                              {cannotPay && (
                                <p className="text-xs text-red-600 font-medium mt-1">
                                  ⚠️ {wasAbsent ? "Absent aujourd'hui" : "Salaire nul"} - paiement impossible
                                </p>
                              )}
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <button
                                onClick={() => handlePayEmploye(employe)}
                                disabled={cannotPay || payingEmployeId === employe.id}
                                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                                  cannotPay
                                    ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                                    : payingEmployeId === employe.id
                                    ? 'bg-blue-600 text-white cursor-wait'
                                    : 'bg-green-600 text-white hover:bg-green-700'
                                }`}
                                title={
                                  cannotPay
                                    ? `Impossible de payer : ${wasAbsent ? "employé absent" : "salaire nul"}`
                                    : payingEmployeId === employe.id
                                    ? "Vérification en cours..."
                                    : "Effectuer le paiement"
                                }
                              >
                                {payingEmployeId === employe.id ? (
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                ) : (
                                  <DollarSign className="w-4 h-4" />
                                )}
                                {payingEmployeId === employe.id ? 'Vérification...' : 'Payer'}
                              </button>
                              {cannotPay && (
                                <span className="text-xs text-red-600 font-medium">
                                  {wasAbsent ? "Absent" : "Salaire nul"}
                                </span>
                              )}
                              {paymentSuccess === employe.id && (
                                <span className="text-xs text-green-600 font-medium animate-pulse">
                                  ✓ Paiement effectué
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'receipts' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow p-4">
              <h2 className="text-lg font-semibold mb-4">Reçus de paiement</h2>
              <p className="text-slate-600 mb-4">
                Liste de tous les paiements effectués - Téléchargez les reçus individuels
              </p>

              {allPaiements.length === 0 ? (
                <p className="text-slate-500">Aucun paiement trouvé.</p>
              ) : (
                <div className="space-y-4">
                  {allPaiements.map((paiement) => {
                    // Utiliser directement les informations de l'employé incluses dans le paiement
                    const employe = paiement.employe;
                    return (
                      <div
                        key={paiement.id}
                        className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-teal-500 rounded-full flex items-center justify-center text-white font-bold">
                            {employe ? employe.prenom[0] : '?'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">
                              {employe ? `${employe.prenom} ${employe.nom}` : 'Employé inconnu'}
                            </p>
                            <p className="text-sm text-slate-500">
                              {paiement.montant.toLocaleString()} XOF - {new Date(paiement.date).toLocaleDateString()}
                            </p>
                            {paiement.description && (
                              <p className="text-xs text-slate-400">{paiement.description}</p>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            if (employe) {
                              generateSimplePaymentReceiptPDF({
                                prenom: employe.prenom,
                                nom: employe.nom,
                                montant: paiement.montant,
                                datePaiement: paiement.date,
                                modePaiement: paiement.caissier ? paiement.caissier.nom : 'Wave'
                              });
                            }
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          disabled={!employe}
                        >
                          <FileText className="w-4 h-4" />
                          Télécharger PDF
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal d'ajout de paiement */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold mb-4">Ajouter un paiement</h2>
            <form onSubmit={handleAddPaiement} className="space-y-4">
              {/* Recherche d'employé */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rechercher un employé
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Tapez au moins 3 lettres (nom, prénom ou contrat)..."
                  className="w-full border p-2 rounded"
                  required
                />
                {showResults && searchResults.length > 0 && (
                  <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-b-md shadow-lg max-h-40 overflow-y-auto">
                    {searchResults.map((employe) => (
                      <div
                        key={employe.id}
                        onClick={() => selectEmploye(employe)}
                        className="p-2 hover:bg-gray-100 cursor-pointer border-b last:border-b-0"
                      >
                        <div className="font-medium">
                          {employe.prenom} {employe.nom}
                        </div>
                        <div className="text-sm text-gray-500">
                          {employe.typeContrat} - {employe.telephone}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {showResults && searchResults.length === 0 && searchQuery.length >= 3 && (
                  <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-b-md shadow-lg p-2 text-gray-500">
                    Aucun employé trouvé
                  </div>
                )}
              </div>

              {/* Affichage de l'employé sélectionné */}
              {selectedEmploye && (
                <div className="bg-green-50 border border-green-200 rounded p-3">
                  <div className="text-sm text-green-800">
                    Employé sélectionné: <strong>{selectedEmploye.prenom} {selectedEmploye.nom}</strong>
                  </div>
                  <div className="text-xs text-green-600">
                    Contrat: {selectedEmploye.typeContrat} | Salaire: {selectedEmploye.salaire.toLocaleString()} XOF
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Montant à payer
                </label>
                <input
                  type="number"
                  name="montant"
                  placeholder="Montant"
                  className="w-full border p-2 rounded"
                  required
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (optionnel)
                </label>
                <input
                  type="text"
                  name="description"
                  placeholder="Description du paiement"
                  className="w-full border p-2 rounded"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setSelectedEmploye(null);
                    setSearchQuery("");
                    setSearchResults([]);
                  }}
                  className="px-4 py-2 border rounded hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  disabled={!selectedEmploye}
                >
                  Enregistrer le paiement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal détails du paiement */}
      {showPaymentDetails && selectedPaidEmploye && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Détails du paiement</h2>
              <button
                onClick={() => setShowPaymentDetails(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded p-4">
                <h3 className="font-semibold text-blue-800">Informations de l'employé</h3>
                <p className="text-blue-700"><strong>Nom:</strong> {selectedPaidEmploye.prenom} {selectedPaidEmploye.nom}</p>
                <p className="text-blue-700"><strong>Type de contrat:</strong> {selectedPaidEmploye.typeContrat}</p>
                <p className="text-blue-700"><strong>Téléphone:</strong> {selectedPaidEmploye.telephone}</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Historique des paiements</h3>
                {employePayments.length === 0 ? (
                  <p className="text-gray-500">Aucun paiement trouvé.</p>
                ) : (
                  <div className="space-y-2">
                    {employePayments.map((paiement) => (
                      <div key={paiement.id} className="bg-gray-50 border border-gray-200 rounded p-3">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium text-gray-800">Montant: {paiement.montant.toLocaleString()} XOF</p>
                            <p className="text-sm text-gray-600">Date: {new Date(paiement.date).toLocaleDateString()}</p>
                            {paiement.description && (
                              <p className="text-sm text-gray-600">Description: {paiement.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button
                  onClick={() => {
                    // Générer un reçu PDF
                    const total = employePayments.reduce((sum, p) => sum + p.montant, 0);

                    generateSimplePaymentReceiptPDF({
                      prenom: selectedPaidEmploye.prenom,
                      nom: selectedPaidEmploye.nom,
                      montant: total,
                      datePaiement: new Date().toISOString(),
                      modePaiement: user.nom || 'Wave'
                    });
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  Télécharger PDF
                </button>
                <button
                  onClick={() => setShowPaymentDetails(false)}
                  className="px-4 py-2 border rounded hover:bg-gray-50"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

