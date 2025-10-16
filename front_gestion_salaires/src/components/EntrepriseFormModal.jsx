import React, { useState, useEffect } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import { createEntreprise, updateEntreprise } from '../services/entrepriseService';

export default function EntrepriseFormModal({ isOpen, onClose, onSuccess, entreprise = null, isEdit = false }) {
  const [formData, setFormData] = useState({
    nom: '',
    adresse: '',
    telephone: '',
    secteur: '',
    devise: 'XOF',
    logo: null,
    adminNom: '',
    adminEmail: '',
    adminPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Remplir les données du formulaire lors de la modification
  useEffect(() => {
    if (isEdit && entreprise) {
      setFormData({
        nom: entreprise.nom || '',
        adresse: entreprise.adresse || '',
        telephone: entreprise.telephone || '',
        secteur: entreprise.secteur || '',
        devise: entreprise.devise || 'XOF',
        logo: null,
        adminNom: '',
        adminEmail: '',
        adminPassword: ''
      });
    } else if (!isEdit) {
      // Réinitialiser le formulaire pour la création
      setFormData({
        nom: '',
        adresse: '',
        telephone: '',
        secteur: '',
        devise: 'XOF',
        logo: null,
        adminNom: '',
        adminEmail: '',
        adminPassword: ''
      });
    }
  }, [isEdit, entreprise, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    setFormData(prev => ({
      ...prev,
      logo: e.target.files[0]
    }));
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setLoading(true);
  //   setError(null);

  //   try {
  //     if (!isEdit && (!formData.adminNom || !formData.adminEmail || !formData.adminPassword)) {
  //       throw new Error('Tous les champs de l\'admin sont requis');
  //     }

  //     const formDataToSend = new FormData();
  //     formDataToSend.append('nom', formData.nom);
  //     if (formData.adresse) formDataToSend.append('adresse', formData.adresse);
  //     if (formData.telephone) formDataToSend.append('telephone', formData.telephone);
  //     if (formData.secteur) formDataToSend.append('secteur', formData.secteur);
  //     if (formData.devise) formDataToSend.append('devise', formData.devise);
  //     if (formData.logo) formDataToSend.append('logo', formData.logo);
  //     if (!isEdit) {
  //       formDataToSend.append('adminNom', formData.adminNom);
  //       formDataToSend.append('adminEmail', formData.adminEmail);
  //       formDataToSend.append('adminPassword', formData.adminPassword);
  //     }

  //     if (isEdit && entreprise) {
  //       await updateEntreprise(entreprise.id, formDataToSend);
  //     } else {
  //       await createEntreprise(formDataToSend);
  //     }

  //     onSuccess();
  //     onClose();
  //   } catch (err) {
  //     setError(err.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError(null);

  try {
    if (!isEdit && (!formData.adminNom || !formData.adminEmail || !formData.adminPassword)) {
      throw new Error("Tous les champs de l'admin sont requis");
    }

    const payload = {
      nom: formData.nom,
      adresse: formData.adresse,
      telephone: formData.telephone,
      secteur: formData.secteur,
      devise: formData.devise,
      logo: formData.logo, // si backend le supporte
      admin: {
        nom: formData.adminNom,
        email: formData.adminEmail,
        password: formData.adminPassword,
      }
    };

    if (isEdit && entreprise) {
      await updateEntreprise(entreprise.id, payload);
    } else {
      await createEntreprise(payload);
    }

    onSuccess();
    onClose();
  } catch (err) {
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
            {isEdit ? 'Modifier l\'Entreprise' : 'Nouvelle Entreprise'}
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
              {/* Nom */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nom de l'entreprise *
                </label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Entrez le nom de l'entreprise"
                />
              </div>

              {/* Adresse */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Adresse
                </label>
                <input
                  type="text"
                  name="adresse"
                  value={formData.adresse}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Entrez l'adresse"
                />
              </div>

              {/* Téléphone */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Téléphone
                </label>
                <input
                  type="tel"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Entrez le numéro de téléphone"
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* Secteur */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Secteur
                </label>
                <input
                  type="text"
                  name="secteur"
                  value={formData.secteur}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Entrez le secteur d'activité"
                />
              </div>

              {/* Devise */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Devise
                </label>
                <select
                  name="devise"
                  value={formData.devise}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="XOF">XOF (Franc CFA)</option>
                  <option value="EUR">EUR (Euro)</option>
                  <option value="USD">USD (Dollar)</option>
                </select>
              </div>

              {/* Logo */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Logo
                </label>
                <input
                  type="file"
                  name="logo"
                  onChange={handleFileChange}
                  accept="image/*"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Section Admin - Only show when creating */}
          {!isEdit && (
            <div className="border-t border-slate-200 pt-4 mt-6">
              <h3 className="text-lg font-medium text-slate-800 mb-4">Informations de l'Admin Principal</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  {/* Nom Admin */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Nom de l'Admin *
                    </label>
                    <input
                      type="text"
                      name="adminNom"
                      value={formData.adminNom}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Entrez le nom de l'admin"
                    />
                  </div>

                  {/* Email Admin */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Email de l'Admin *
                    </label>
                    <input
                      type="email"
                      name="adminEmail"
                      value={formData.adminEmail}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="admin@entreprise.com"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Mot de passe Admin */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Mot de passe de l'Admin *
                    </label>
                    <input
                      type="password"
                      name="adminPassword"
                      value={formData.adminPassword}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Entrez un mot de passe"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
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
              className="flex-1 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center justify-center gap-2"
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