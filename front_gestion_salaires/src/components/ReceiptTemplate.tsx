interface ReceiptTemplateProps {
  prenom: string;
  nom: string;
  montant: number;
  date: string;
  description?: string;
}

export const ReceiptTemplate = ({ prenom, nom, montant, date, description }: ReceiptTemplateProps) => {
  return (
    <div style={{
      width: '595px', // Largeur A4
      minHeight: '842px', // Hauteur A4
      padding: '40px',
      backgroundColor: 'white',
      fontFamily: 'Arial, sans-serif',
    }}>
      <div style={{
        textAlign: 'center',
        marginBottom: '30px',
      }}>
        <h1 style={{
          fontSize: '24px',
          color: '#1f2937',
          marginBottom: '10px',
        }}>Reçu de Paiement</h1>
        <div style={{
          width: '100px',
          height: '4px',
          background: '#10b981',
          margin: '0 auto',
        }}></div>
      </div>

      <div style={{
        marginBottom: '30px',
        padding: '20px',
        border: '2px solid #e5e7eb',
        borderRadius: '8px',
      }}>
        <h2 style={{
          fontSize: '18px',
          color: '#374151',
          marginBottom: '15px',
        }}>Informations de l'employé</h2>
        <div style={{
          marginBottom: '10px',
        }}>
          <strong>Nom complet:</strong> {prenom} {nom}
        </div>
        <div style={{
          marginBottom: '10px',
        }}>
          <strong>Date:</strong> {date}
        </div>
        <div style={{
          fontSize: '20px',
          color: '#059669',
          marginTop: '20px',
          padding: '15px',
          backgroundColor: '#ecfdf5',
          borderRadius: '6px',
        }}>
          <strong>Montant:</strong> {montant.toLocaleString()} XOF
        </div>
        {description && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            backgroundColor: '#f3f4f6',
            borderRadius: '4px',
          }}>
            <strong>Description:</strong> {description}
          </div>
        )}
      </div>

      <div style={{
        marginTop: '40px',
        borderTop: '2px dashed #e5e7eb',
        paddingTop: '20px',
        textAlign: 'center',
        color: '#6b7280',
        fontSize: '14px',
      }}>
        <p>Ce reçu est généré automatiquement et ne nécessite pas de signature.</p>
        <p style={{
          marginTop: '10px',
          fontSize: '12px',
        }}>Date d'émission: {new Date().toLocaleDateString()}</p>
      </div>
    </div>
  );
};
