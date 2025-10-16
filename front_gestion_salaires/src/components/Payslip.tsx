import React from 'react';
import { FileText, Download } from 'lucide-react';

interface PayslipProps {
  paie: {
    id: number;
    employe: {
      id: number;
      prenom: string;
      nom: string;
      telephone: string;
      typeContrat: string;
      salaire: number;
    };
    cycle: {
      id: number;
      nom: string;
      dateDebut: string;
      dateFin: string;
    };
    salaireBrut: number;
    retenues: number;
    salaireNet: number;
    nombreAbsences: number;
    statut: string;
    createdAt: string;
  };
  onDownloadPDF?: () => void;
}

export default function Payslip({ paie, onDownloadPDF }: PayslipProps) {
  const formatMontant = (montant: number) => {
    return montant.toLocaleString('fr-FR').replace(/,/g, ' ') + ' XOF';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold mb-2">BULLETIN DE PAIE</h1>
            <p className="text-blue-100">{paie.cycle.nom}</p>
            <p className="text-sm text-blue-100">
              Période: {formatDate(paie.cycle.dateDebut)} - {formatDate(paie.cycle.dateFin)}
            </p>
          </div>
          {onDownloadPDF && (
            <button
              onClick={onDownloadPDF}
              className="flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              Télécharger PDF
            </button>
          )}
        </div>
      </div>

      {/* Employee Information */}
      <div className="p-6 border-b border-slate-200">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Informations de l'employé</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-600">Nom complet:</span>
              <span className="font-medium">{paie.employe.prenom} {paie.employe.nom}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Téléphone:</span>
              <span className="font-medium">{paie.employe.telephone}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-600">Type de contrat:</span>
              <span className="font-medium">{paie.employe.typeContrat}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Salaire de base:</span>
              <span className="font-medium">{formatMontant(paie.employe.salaire)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Salary Breakdown */}
      <div className="p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Détail de la rémunération</h2>

        <div className="space-y-4">
          {/* Gross Salary */}
          <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg">
            <div>
              <h3 className="font-medium text-slate-800">Salaire brut</h3>
              <p className="text-sm text-slate-600">Salaire avant déductions</p>
            </div>
            <span className="text-lg font-semibold text-slate-800">{formatMontant(paie.salaireBrut)}</span>
          </div>

          {/* Deductions */}
          <div className="flex justify-between items-center p-4 bg-red-50 rounded-lg">
            <div>
              <h3 className="font-medium text-red-800">Retenues</h3>
              <p className="text-sm text-red-600">Charges sociales et autres déductions</p>
            </div>
            <span className="text-lg font-semibold text-red-800">-{formatMontant(paie.retenues)}</span>
          </div>

          {/* Absences */}
          {paie.nombreAbsences > 0 && (
            <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg">
              <div>
                <h3 className="font-medium text-orange-800">Absences</h3>
                <p className="text-sm text-orange-600">Nombre de jours d'absence: {paie.nombreAbsences}</p>
              </div>
              <span className="text-sm text-orange-800">Déjà déduit du salaire brut</span>
            </div>
          )}

          {/* Net Salary */}
          <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg border-2 border-green-200">
            <div>
              <h3 className="font-bold text-green-800 text-lg">Salaire net à payer</h3>
              <p className="text-sm text-green-600">Montant après déductions</p>
            </div>
            <span className="text-2xl font-bold text-green-800">{formatMontant(paie.salaireNet)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-slate-50 p-6 border-t border-slate-200">
        <div className="flex justify-between items-center text-sm text-slate-600">
          <div>
            <p>Statut: <span className={`font-medium ${
              paie.statut === 'PAYEE' ? 'text-green-600' :
              paie.statut === 'EN_ATTENTE' ? 'text-orange-600' : 'text-slate-600'
            }`}>{paie.statut}</span></p>
          </div>
          <div className="text-right">
            <p>Généré le: {formatDate(paie.createdAt)}</p>
            <p className="text-xs">Ce bulletin est généré automatiquement</p>
          </div>
        </div>
      </div>
    </div>
  );
}