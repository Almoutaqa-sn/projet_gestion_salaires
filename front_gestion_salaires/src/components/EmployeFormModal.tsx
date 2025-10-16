import React, { useState, useEffect } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import { createEmploye, updateEmploye, Employe, CreateEmployeData } from '../services/employeService';
import { getEntreprises, Entreprise } from '../services/entrepriseService';

interface EmployeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  employe?: Employe | null;
  isEdit?: boolean;
  entrepriseId?: number;
}

export default function EmployeFormModal({
  isOpen,
  onClose,
  onSuccess,
  employe = null,
  isEdit = false,
  entrepriseId
}: EmployeFormModalProps) {
  const [formData, setFormData] = useState<CreateEmployeData>({
    prenom: '',
    nom: '',
    telephone: '',
    typeContrat: 'JOURNALIER',
    salaire: 0,
    entrepriseId: undefined
  });
  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string>('');

  // Get user role from localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUserRole(payload.role || '');
      } catch (e) {
        console.error('Error parsing token:', e);
      }
    }
  }, []);

  // Fetch entreprises for super admin
  useEffect(() => {
    if (isOpen && userRole === 'SUPER_ADMIN') {
      const fetchEntreprises = async () => {
        try {
          const response = await getEntreprises(1, 100); // Get all entreprises
          setEntreprises(response.data);
        } catch (err) {
          console.error('Error fetching entreprises:', err);
        }
      };
      fetchEntreprises();
    }
  }, [isOpen, userRole]);

  // Fill form data when editing
  useEffect(() => {
    if (isEdit && employe) {
      setFormData({
        prenom: employe.prenom,
        nom: employe.nom,
        telephone: employe.telephone,
        typeContrat: employe.typeContrat,
        salaire: employe.salaire,
        entrepriseId: userRole === 'SUPER_ADMIN' && !entrepriseId ? employe.entrepriseId : entrepriseId
      });
    } else if (!isEdit) {
      // Reset form for creation
      setFormData({
        prenom: '',
        nom: '',
        telephone: '',
        typeContrat: 'JOURNALIER',
        salaire: 0,
        entrepriseId: entrepriseId || (userRole === 'SUPER_ADMIN' ? undefined : undefined)
      });
    }
  }, [isEdit, employe, isOpen, userRole, entrepriseId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'salaire' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEdit && employe) {
        // Update existing employe
        const dataToSend = {
          prenom: formData.prenom,
          nom: formData.nom,
          telephone: formData.telephone,
          typeContrat: formData.typeContrat,
          salaire: formData.salaire
        };

        await updateEmploye(employe.id, dataToSend, entrepriseId);
      } else {
        // Create new employe
        const dataToSend = { ...formData };

        // For regular admin, entrepriseId is not needed (handled by backend)
        if (userRole !== 'SUPER_ADMIN') {
          const { entrepriseId, ...rest } = dataToSend;
          await createEmploye(rest);
        } else {
          // For super admin, entrepriseId is required if not provided as prop
          if (!entrepriseId && !dataToSend.entrepriseId) {
            throw new Error('Veuillez sélectionner une entreprise');
          }
          const finalData = entrepriseId ? { ...dataToSend, entrepriseId } : dataToSend;
          await createEmploye(finalData);
        }
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-400 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800">
            {isEdit ? 'Modifier l\'Employé' : 'Nouvel Employé'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              {/* Prénom */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Prénom *
                </label>
                <input
                  type="text"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Entrez le prénom"
                />
              </div>

              {/* Nom */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nom *
                </label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Entrez le nom"
                />
              </div>

              {/* Téléphone */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Téléphone *
                </label>
                <input
                  type="tel"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Entrez le numéro de téléphone"
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* Type de contrat */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Type de contrat *
                </label>
                <select
                  name="typeContrat"
                  value={formData.typeContrat}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  <option value="JOURNALIER">Journalier</option>
                  <option value="HEBDOMADAIRE">Hebdomadaire</option>
                  <option value="MENSUEL">Mensuel</option>
                </select>
              </div>

              {/* Salaire */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Salaire *
                </label>
                <input
                  type="number"
                  name="salaire"
                  value={formData.salaire}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Entrez le salaire"
                />
              </div>

              {/* Entreprise selection for super admin */}
              {userRole === 'SUPER_ADMIN' && !entrepriseId && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Entreprise *
                  </label>
                  <select
                    name="entrepriseId"
                    value={formData.entrepriseId || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, entrepriseId: Number(e.target.value) }))}
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Sélectionnez une entreprise</option>
                    {entreprises.map((entreprise) => (
                      <option key={entreprise.id} value={entreprise.id}>
                        {entreprise.nom}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg mt-4">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {isEdit ? 'Modification...' : 'Création...'}
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {isEdit ? 'Modifier' : 'Créer'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}