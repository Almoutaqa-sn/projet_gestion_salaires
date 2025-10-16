import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Edit, Trash2, MapPin, Calendar, Phone, Briefcase, Building2, Eye } from 'lucide-react';
import { deleteEntreprise } from '../services/entrepriseService';
import EntrepriseFormModal from './EntrepriseFormModal';

export default function EntrepriseDetailsModal({ isOpen, onClose, entreprise, onSuccess }) {
  const navigate = useNavigate();
  const [showEditModal, setShowEditModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer l'entreprise "${entreprise.nom}" ? Cette action est irréversible.`)) {
      return;
    }

    setLoading(true);
    try {
      await deleteEntreprise(entreprise.id);
      onSuccess();
      onClose();
    } catch (error) {
      alert(`Erreur lors de la suppression: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !entreprise) return null;

  return (
    <>
      <div className="fixed inset-0  bg-gray-400 bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white font-semibold text-lg">
                {entreprise.nom.charAt(0)}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-800">{entreprise.nom}</h2>
                <p className="text-sm text-slate-500">Détails de l'entreprise</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Informations principales */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Nom de l'entreprise
                  </label>
                  <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
                    <Building2 className="w-4 h-4 text-slate-500" />
                    <span className="text-slate-800">{entreprise.nom}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Devise
                  </label>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-800">{entreprise.devise}</span>
                  </div>
                </div>

                {entreprise.adresse && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Adresse
                    </label>
                    <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
                      <MapPin className="w-4 h-4 text-slate-500" />
                      <span className="text-slate-800">{entreprise.adresse}</span>
                    </div>
                  </div>
                )}

                {entreprise.telephone && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Téléphone
                    </label>
                    <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
                      <Phone className="w-4 h-4 text-slate-500" />
                      <span className="text-slate-800">{entreprise.telephone}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {entreprise.secteur && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Secteur d'activité
                    </label>
                    <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
                      <Briefcase className="w-4 h-4 text-slate-500" />
                      <span className="text-slate-800">{entreprise.secteur}</span>
                    </div>
                  </div>
                )}

                {entreprise.logo && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Logo
                    </label>
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <img
                        src={entreprise.logo}
                        alt={`Logo ${entreprise.nom}`}
                        className="w-16 h-16 object-contain rounded"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Date de création
                  </label>
                  <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    <span className="text-slate-800">
                      {new Date(entreprise.createdAt).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Dernière modification
                  </label>
                  <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    <span className="text-slate-800">
                      {new Date(entreprise.updatedAt).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 p-6 border-t border-slate-200 bg-slate-50">
            <button
              onClick={() => navigate(`/dashboard-admin/${entreprise.id}`)}
              className="flex-1 px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Eye className="w-4 h-4" />
              Détail
            </button>
            <button
              onClick={() => setShowEditModal(true)}
              className="flex-1 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Edit className="w-4 h-4" />
              Modifier
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="flex-1 px-4 py-2 bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Suppression...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Supprimer
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <EntrepriseFormModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSuccess={() => {
          setShowEditModal(false);
          onSuccess();
        }}
        entreprise={entreprise}
        isEdit={true}
      />
    </>
  );
}