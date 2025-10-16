import React from 'react';
import { Phone, Calendar, BadgeDollarSign, FileText, Edit, Trash2 } from 'lucide-react';

export default function EmployeCard({
  employe,
  onClick,
  onEdit,
  onDelete
}: {
  employe: any;
  onClick?: (employe: any) => void;
  onEdit?: (employe: any) => void;
  onDelete?: (employe: any) => void;
}) {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow ${onClick ? 'cursor-pointer' : ''}`}
      onClick={() => onClick && onClick(employe)}
    >
      {/* Header avec initiales */}
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center text-white font-semibold text-lg">
          {employe.prenom.charAt(0)}
        </div>
        <div>
          <h3 className="font-semibold text-slate-800">
            {employe.prenom} {employe.nom}
          </h3>
          <p className="text-sm text-slate-600">Contrat : {employe.typeContrat}</p>
        </div>
      </div>

      {/* Infos */}
      <div className="space-y-2 text-sm text-slate-600">
        {employe.telephone && (
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4" />
            {employe.telephone}
          </div>
        )}
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Type de contrat : {employe.typeContrat}
        </div>
        <div className="flex items-center gap-2">
          <BadgeDollarSign className="w-4 h-4" />
          Salaire : {employe.salaire.toLocaleString()} XOF
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          Ajouté le {new Date(employe.createdAt).toLocaleDateString()}
        </div>
      </div>

      {/* Actions */}
      {(onEdit || onDelete) && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-slate-200">
          {onEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(employe);
              }}
              className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm"
            >
              <Edit className="w-4 h-4" />
              Modifier
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(employe);
              }}
              className="flex items-center gap-2 px-3 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm"
            >
              <Trash2 className="w-4 h-4" />
              Supprimer
            </button>
          )}
        </div>
      )}
    </div>
  );
}
