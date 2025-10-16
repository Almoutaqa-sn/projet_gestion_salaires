import React from 'react';
import { Check } from 'lucide-react';

interface PaymentReceiptProps {
  prenom: string;
  nom: string;
  montant: number;
  datePaiement: string;
  modePaiement?: string;
}

export default function PaymentReceipt({
  prenom,
  nom,
  montant,
  datePaiement,
  modePaiement = 'Wave'
}: PaymentReceiptProps) {
  // Formater le montant avec espaces
  const formatMontant = (montant: number) => {
    return montant.toLocaleString('fr-FR').replace(/,/g, ' ') + ' FCFA';
  };

  // Formater la date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center p-8">
      <div className="bg-white rounded-2xl shadow-2xl p-10 max-w-md w-full relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500 rounded-full opacity-10 -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500 rounded-full opacity-10 -ml-16 -mb-16"></div>

        {/* Header */}
        <div className="text-center mb-8 relative">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500 rounded-full mb-4 shadow-lg">
            <Check className="w-8 h-8 text-white" strokeWidth={3} />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Reçu de Paiement</h1>
          <div className="w-20 h-1 bg-gradient-to-r from-emerald-500 to-blue-500 mx-auto rounded-full"></div>
        </div>

        {/* Content */}
        <div className="space-y-6 mb-8">
          {/* Name Section */}
          <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-5 border border-gray-100">
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Prénom</span>
            </div>
            <p className="text-xl font-semibold text-gray-800">{prenom}</p>
          </div>

          <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-5 border border-gray-100">
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Nom</span>
            </div>
            <p className="text-xl font-semibold text-gray-800">{nom}</p>
          </div>

          {/* Amount Section */}
          <div className="bg-gradient-to-br from-emerald-50 to-blue-50 rounded-xl p-6 border-2 border-emerald-200 shadow-sm">
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-sm font-semibold text-emerald-700 uppercase tracking-wide">Montant Reçu</span>
            </div>
            <p className="text-4xl font-bold text-emerald-600">{formatMontant(montant)}</p>
          </div>

          {/* Date Section */}
          <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-5 border border-gray-100">
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Date de Paiement</span>
            </div>
            <p className="text-xl font-semibold text-gray-800">{formatDate(datePaiement)}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-6 border-t-2 border-dashed border-gray-200">
          <div className="flex justify-end">
            <p className="text-sm text-gray-500 italic">
              Paiement effectué par <span className="font-semibold text-gray-700">{modePaiement}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}