import React from 'react';
import { Mail, Calendar, Shield, Edit, Trash2 } from 'lucide-react';
import { User } from '../services/userService';

export default function UserCard({
  user,
  onEdit,
  onDelete
}: {
  user: User;
  onEdit?: (user: User) => void;
  onDelete?: (user: User) => void;
}) {
  const getRoleColor = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'bg-purple-100 text-purple-800';
      case 'ADMIN':
        return 'bg-blue-100 text-blue-800';
      case 'CAISSIER':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'Super Admin';
      case 'ADMIN':
        return 'Administrateur';
      case 'CAISSIER':
        return 'Caissier';
      default:
        return role;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
      {/* Header avec initiales */}
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white font-semibold text-lg">
          {user.nom.charAt(0)}
        </div>
        <div>
          <h3 className="font-semibold text-slate-800">
            {user.nom}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <Shield className="w-4 h-4" />
            <span className={`px-2 py-1 rounded text-xs font-medium ${getRoleColor(user.role)}`}>
              {getRoleLabel(user.role)}
            </span>
          </div>
        </div>
      </div>

      {/* Infos */}
      <div className="space-y-2 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4" />
          {user.email}
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          Créé le {new Date(user.createdAt).toLocaleDateString()}
        </div>
      </div>

      {/* Actions */}
      {(onEdit || onDelete) && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-slate-200">
          {onEdit && user.role === 'CAISSIER' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(user);
              }}
              className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm"
            >
              <Edit className="w-4 h-4" />
              Modifier
            </button>
          )}
          {onDelete && user.role === 'CAISSIER' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(user);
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