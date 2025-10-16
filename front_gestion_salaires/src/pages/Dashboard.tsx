

import { logout } from "../services/authService";
import EntrepriseCard from "../components/EntrepriseCard";
import EntrepriseFormModal from "../components/EntrepriseFormModal";
import EntrepriseDetailsModal from "../components/EntrepriseDetailsModal";
import Pagination from "../components/Pagination";
import { getEntreprises, Entreprise, PaginatedEntreprisesResponse } from "../services/entrepriseService";
import { getMonthlyStats as getAttendanceStats, MonthlyStats as AttendanceStats } from "../services/attendanceService";
import { getMonthlyStats as getPaiementStats, MonthlyStats as PaiementStats } from "../services/paiementService";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

import React, { useState, useEffect } from 'react';
import {
  Building2,
  BarChart3,
  Settings,
  LogOut,
  Users,
  Calendar,
  Plus,
  RefreshCw,
  DollarSign,
  TrendingUp
} from 'lucide-react';

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [activeTab, setActiveTab] = useState('overview');
  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 4,
    total: 0,
    totalPages: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedEntreprise, setSelectedEntreprise] = useState<Entreprise | null>(null);
  const [attendanceStats, setAttendanceStats] = useState<AttendanceStats[]>([]);
  const [paiementStats, setPaiementStats] = useState<PaiementStats[]>([]);
  const [chartYear, setChartYear] = useState(new Date().getFullYear());

  const fetchEntreprises = async (page: number = 1) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getEntreprises(page, pagination.limit);
      setEntreprises(response.data);
      setPagination(response.pagination);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    fetchEntreprises(page);
  };

  useEffect(() => {
    if (activeTab === 'entreprises') {
      fetchEntreprises();
    } else if (activeTab === 'overview') {
      fetchChartData();
    }
  }, [activeTab, chartYear]);

  const handleLogout = () => {
   logout();
   window.location.href = "/login";
  };

  const handleCardClick = (entreprise: Entreprise) => {
    setSelectedEntreprise(entreprise);
    setShowDetailsModal(true);
  };

  const fetchChartData = async () => {
    try {
      // Pour le super admin, récupérer les statistiques globales de toutes ses entreprises
      // Les services sont déjà configurés pour gérer cela côté backend
      const [attendanceData, paiementData] = await Promise.all([
        getAttendanceStats(undefined, chartYear), // undefined = toutes les entreprises du super admin
        getPaiementStats(undefined, chartYear)
      ]);
      setAttendanceStats(attendanceData);
      setPaiementStats(paiementData);
    } catch (err: any) {
      console.error('Error fetching chart data:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-white shadow-xl border-r border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">Super Admin</h2>
              <p className="text-sm text-slate-500">Panel de contrôle</p>
            </div>
          </div>
        </div>
        
        <nav className="p-4">
          <ul className="space-y-2">
            <li>
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'overview' 
                    ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <BarChart3 className="w-5 h-5" />
                Vue d'ensemble
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('entreprises')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'entreprises' 
                    ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                  : 'text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Building2 className="w-5 h-5" />
                Entreprises
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'settings' 
                    ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Settings className="w-5 h-5" />
                Paramètres
              </button>
            </li>
          </ul>
        </nav>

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
          <h1 className="text-3xl font-bold text-slate-400 mb-2">
            {activeTab === 'overview' && "Vue d'ensemble"}
            {activeTab === 'entreprises' && 'Gestion des Entreprises'}
            {activeTab === 'settings' && 'Paramètres'}
          </h1>
          <p className="text-slate-600">
            {/* Bienvenue {user.nom}, voici votre tableau de bord administrateur */}
          </p>
        </div>

        {activeTab === 'overview' && (
          <div className="max-w-7xl mx-auto">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Card 1 */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-gray-500 text-sm mb-2">Entreprises actives</p>
                    <p className="text-4xl font-bold">24</p>
                    <p className="text-green-500 text-sm mt-2">+3 ce mois</p>
                  </div>
                  <div className="bg-blue-600 p-3 rounded-xl">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-gray-500 text-sm mb-2">Employés totaux</p>
                    <p className="text-4xl font-bold">1,243</p>
                    <p className="text-green-500 text-sm mt-2">+12% vs mois dernier</p>
                  </div>
                  <div className="bg-purple-600 p-3 rounded-xl">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-gray-500 text-sm mb-2">Masse salariale</p>
                    <p className="text-4xl font-bold">580,000</p>
                    <p className="text-xl font-semibold text-gray-700">FCFA</p>
                    <p className="text-green-500 text-sm mt-2">+5.4% ce mois</p>
                  </div>
                  <div className="bg-green-600 p-3 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>

              {/* Card 4 */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-gray-500 text-sm mb-2">Paiements effectués</p>
                    <p className="text-4xl font-bold">96.5%</p>
                    <p className="text-green-500 text-sm mt-2">560,000 FCFA</p>
                  </div>
                  <div className="bg-orange-500 p-3 rounded-xl">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Evolution Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="text-xl font-bold mb-2">Évolution de la masse salariale</h3>
                <p className="text-gray-500 text-sm mb-6">Comparaison total vs payé (6 derniers mois)</p>

                <div className="relative h-80">
                  <svg className="w-full h-full" viewBox="0 0 700 320">
                    {/* Y-axis labels */}
                    <text x="10" y="40" className="text-xs fill-gray-500">600000</text>
                    <text x="10" y="100" className="text-xs fill-gray-500">450000</text>
                    <text x="10" y="160" className="text-xs fill-gray-500">300000</text>
                    <text x="10" y="220" className="text-xs fill-gray-500">150000</text>
                    <text x="30" y="280" className="text-xs fill-gray-500">0</text>

                    {/* X-axis labels */}
                    <text x="90" y="305" className="text-xs fill-gray-500">Jan</text>
                    <text x="190" y="305" className="text-xs fill-gray-500">Fév</text>
                    <text x="290" y="305" className="text-xs fill-gray-500">Mar</text>
                    <text x="390" y="305" className="text-xs fill-gray-500">Avr</text>
                    <text x="490" y="305" className="text-xs fill-gray-500">Mai</text>
                    <text x="590" y="305" className="text-xs fill-gray-500">Juin</text>

                    {/* Payé area (teal/green gradient) */}
                    <defs>
                      <linearGradient id="payeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{stopColor: 'rgba(16, 185, 129, 0.4)', stopOpacity: 1}} />
                        <stop offset="100%" style={{stopColor: 'rgba(16, 185, 129, 0.05)', stopOpacity: 1}} />
                      </linearGradient>
                    </defs>

                    <path
                      d="M 80,130 L 180,125 L 280,115 L 380,120 L 480,105 L 580,95 L 680,90 L 680,270 L 80,270 Z"
                      fill="url(#payeGradient)"
                      stroke="rgb(16, 185, 129)"
                      strokeWidth="2"
                    />

                    {/* Total area (blue gradient) */}
                    <defs>
                      <linearGradient id="totalGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{stopColor: 'rgba(59, 130, 246, 0.3)', stopOpacity: 1}} />
                        <stop offset="100%" style={{stopColor: 'rgba(59, 130, 246, 0.05)', stopOpacity: 1}} />
                      </linearGradient>
                    </defs>

                    <path
                      d="M 80,110 L 180,100 L 280,105 L 380,90 L 480,85 L 580,75 L 680,70 L 680,270 L 80,270 Z"
                      fill="url(#totalGradient)"
                      stroke="rgb(59, 130, 246)"
                      strokeWidth="2"
                    />
                  </svg>

                  {/* Legend */}
                  <div className="flex items-center gap-6 mt-4 ml-16">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      <span className="text-sm text-blue-500">Total</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <span className="text-sm text-green-500">Payé</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tendance Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="text-xl font-bold mb-2">Tendance mensuelle</h3>
                <p className="text-gray-500 text-sm mb-6">Croissance de la masse salariale</p>

                <div className="relative h-80">
                  <svg className="w-full h-full" viewBox="0 0 700 320">
                    {/* Y-axis labels */}
                    <text x="10" y="40" className="text-xs fill-gray-500">600000</text>
                    <text x="10" y="100" className="text-xs fill-gray-500">450000</text>
                    <text x="10" y="160" className="text-xs fill-gray-500">300000</text>
                    <text x="10" y="220" className="text-xs fill-gray-500">150000</text>
                    <text x="30" y="280" className="text-xs fill-gray-500">0</text>

                    {/* X-axis labels */}
                    <text x="90" y="305" className="text-xs fill-gray-500">Jan</text>
                    <text x="190" y="305" className="text-xs fill-gray-500">Fév</text>
                    <text x="290" y="305" className="text-xs fill-gray-500">Mar</text>
                    <text x="390" y="305" className="text-xs fill-gray-500">Avr</text>
                    <text x="490" y="305" className="text-xs fill-gray-500">Mai</text>
                    <text x="590" y="305" className="text-xs fill-gray-500">Juin</text>

                    {/* Grid lines (subtle) */}
                    <line x1="80" y1="40" x2="680" y2="40" stroke="#e5e7eb" strokeWidth="1" />
                    <line x1="80" y1="100" x2="680" y2="100" stroke="#e5e7eb" strokeWidth="1" />
                    <line x1="80" y1="160" x2="680" y2="160" stroke="#e5e7eb" strokeWidth="1" />
                    <line x1="80" y1="220" x2="680" y2="220" stroke="#e5e7eb" strokeWidth="1" />
                    <line x1="80" y1="280" x2="680" y2="280" stroke="#e5e7eb" strokeWidth="1" />

                    {/* Line chart */}
                    <path
                      d="M 80,120 L 180,105 L 280,95 L 380,110 L 480,100 L 580,85 L 680,70"
                      fill="none"
                      stroke="rgb(59, 130, 246)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Data points */}
                    <circle cx="80" cy="120" r="6" fill="white" stroke="rgb(59, 130, 246)" strokeWidth="3" />
                    <circle cx="180" cy="105" r="6" fill="white" stroke="rgb(59, 130, 246)" strokeWidth="3" />
                    <circle cx="280" cy="95" r="6" fill="white" stroke="rgb(59, 130, 246)" strokeWidth="3" />
                    <circle cx="380" cy="110" r="6" fill="white" stroke="rgb(59, 130, 246)" strokeWidth="3" />
                    <circle cx="480" cy="100" r="6" fill="white" stroke="rgb(59, 130, 246)" strokeWidth="3" />
                    <circle cx="580" cy="85" r="6" fill="white" stroke="rgb(59, 130, 246)" strokeWidth="3" />
                    <circle cx="680" cy="70" r="6" fill="white" stroke="rgb(59, 130, 246)" strokeWidth="3" />

                    {/* Filled circles for emphasis */}
                    <circle cx="80" cy="120" r="4" fill="rgb(59, 130, 246)" />
                    <circle cx="180" cy="105" r="4" fill="rgb(59, 130, 246)" />
                    <circle cx="280" cy="95" r="4" fill="rgb(59, 130, 246)" />
                    <circle cx="380" cy="110" r="4" fill="rgb(59, 130, 246)" />
                    <circle cx="480" cy="100" r="4" fill="rgb(59, 130, 246)" />
                    <circle cx="580" cy="85" r="4" fill="rgb(59, 130, 246)" />
                    <circle cx="680" cy="70" r="4" fill="rgb(59, 130, 246)" />
                  </svg>

                  {/* Legend */}
                  <div className="flex items-center gap-2 mt-4 ml-16">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-sm text-blue-500">Total</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'entreprises' && (
          <div className="space-y-6">
            {/* Header avec bouton ajouter */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-slate-400">Entreprises</h2>
                <p className="text-slate-600">Gérez vos entreprises</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => fetchEntreprises(pagination.page)}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Actualiser
                </button>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter
                </button>
              </div>
            </div>

            {/* Liste des entreprises */}
            <div className="bg-blue-200 rounded-xl shadow-sm border border-slate-200 p-6">
              {loading && (
                <div className="text-center py-8">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-4" />
                  <p className="text-slate-600">Chargement des entreprises...</p>
                </div>
              )}

              {error && (
                <div className="text-center py-8">
                  <p className="text-red-600 mb-4">Erreur: {error}</p>
                  <button
                    onClick={() => fetchEntreprises(1)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Réessayer
                  </button>
                </div>
              )}

              {!loading && !error && entreprises.length === 0 && (
                <div className="text-center py-8">
                  <Building2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-4">Aucune entreprise trouvée</p>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    Créer la première entreprise
                  </button>
                </div>
              )}

              {!loading && !error && entreprises.length > 0 && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {entreprises.map((entreprise) => (
                      <EntrepriseCard
                        key={entreprise.id}
                        entreprise={entreprise}
                        onClick={handleCardClick}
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

        {activeTab === 'settings' && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <p className="text-slate-600">Paramètres système (contenu à venir)</p>
          </div>
        )}

        {/* Modal de création d'entreprise */}
        <EntrepriseFormModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={fetchEntreprises}
        />

        {/* Modal de détails d'entreprise */}
        <EntrepriseDetailsModal
          isOpen={showDetailsModal}
          onClose={() => setShowDetailsModal(false)}
          entreprise={selectedEntreprise}
          onSuccess={() => {
            setShowDetailsModal(false);
            fetchEntreprises(pagination.page);
          }}
        />
      </div>
    </div>
  );
}
