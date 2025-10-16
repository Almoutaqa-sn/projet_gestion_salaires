import { CreditCard, Calendar, User, Download } from "lucide-react";

type Paiement = {
  id: number;
  montant: number;
  date: string;
  description?: string;
  employeId: number;
  employe: {
    prenom: string;
    nom: string;
  };
};

type PaiementCardProps = {
  paiement: Paiement;
};

export default function PaiementCard({ paiement }: PaiementCardProps) {
  const generateReceipt = () => {
    // Télécharger un reçu texte
    const content = `REÇU DE PAIEMENT\n\nEmployé: ${paiement.employe.prenom} ${paiement.employe.nom}\nMontant: ${paiement.montant.toLocaleString()} XOF\nDate: ${new Date(paiement.date).toLocaleDateString()}${paiement.description ? `\nDescription: ${paiement.description}` : ''}\n\nPaiement effectué par Caissier`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recu_${paiement.employe.prenom}_${paiement.employe.nom}_${new Date(paiement.date).toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow border border-slate-200">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-slate-600" />
          <span>
            {paiement.employe.prenom} {paiement.employe.nom}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="font-semibold text-green-600">
            {paiement.montant.toLocaleString()} XOF
          </div>
          <button
            onClick={generateReceipt}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
            title="Télécharger le reçu"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="text-sm text-slate-500 flex items-center gap-2">
        <Calendar className="w-4 h-4" />
        {new Date(paiement.date).toLocaleDateString()}
      </div>
      {paiement.description && (
        <p className="text-sm text-slate-600 mt-2">{paiement.description}</p>
      )}
    </div>
  );
}
