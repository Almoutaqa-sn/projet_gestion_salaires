import React from 'react';
import { MapPin, Calendar, Phone, Briefcase, Eye, Users } from 'lucide-react';

export default function EntrepriseCard({ entreprise, onClick }) {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow ${onClick ? 'cursor-pointer' : ''}`}
      onClick={() => onClick && onClick(entreprise)}
    >
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 bg-blue-500  rounded-lg flex items-center justify-center text-white font-semibold text-lg">
          {entreprise.nom.charAt(0)}
        </div>
        <div>
          <h3 className="font-semibold text-slate-800">{entreprise.nom}</h3>
          <p className="text-sm text-slate-600">{entreprise.devise}</p>
        </div>
      </div>

      <div className="space-y-2 text-sm text-slate-600">
        {entreprise.adresse && (
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            {entreprise.adresse}
          </div>
        )}
        {entreprise.telephone && (
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4" />
            {entreprise.telephone}
          </div>
        )}
        {entreprise.secteur && (
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            {entreprise.secteur}
          </div>
        )}
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          Créée le {new Date(entreprise.createdAt).toLocaleDateString()}
        </div>
        {entreprise.employeeCount !== undefined && (
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            {entreprise.employeeCount} employé{entreprise.employeeCount !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Bouton Détails */}
      <div className="mt-4 pt-4 border-t border-slate-200">
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onClick) onClick(entreprise);
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
        >
          <Eye className="w-4 h-4" />
          Détails
        </button>
      </div>
    </div>
  );
}
