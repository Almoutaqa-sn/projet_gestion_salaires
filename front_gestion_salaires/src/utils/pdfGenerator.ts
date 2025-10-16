import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface PaymentReceiptData {
  prenom: string;
  nom: string;
  montant: number;
  datePaiement: string;
  modePaiement?: string;
}

export interface PayslipData {
  employe: {
    prenom: string;
    nom: string;
    telephone: string;
    typeContrat: string;
    salaire: number;
  };
  cycle: {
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
}

export const generatePaymentReceiptPDF = async (data: PaymentReceiptData): Promise<void> => {
  try {
    // Créer un élément temporaire pour rendre le composant
    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.style.top = '-9999px';
    tempDiv.style.width = '400px'; // Largeur fixe pour le PDF
    document.body.appendChild(tempDiv);

    // Importer dynamiquement le composant PaymentReceipt
    const { default: PaymentReceipt } = await import('../components/PaymentReceipt');

    // Utiliser ReactDOM pour rendre le composant
    const React = (await import('react')).default;
    const ReactDOM = (await import('react-dom/client')).default;

    const root = ReactDOM.createRoot(tempDiv);
    root.render(React.createElement(PaymentReceipt, data));

    // Attendre que le composant soit rendu
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Convertir en canvas
    const canvas = await html2canvas(tempDiv, {
      scale: 2, // Haute résolution
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#f1f5f9', // Couleur de fond
      width: 400,
      height: tempDiv.offsetHeight
    });

    // Créer le PDF
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Calculer les dimensions pour centrer le contenu
    const imgWidth = 210; // Largeur A4 en mm
    const pageHeight = 297; // Hauteur A4 en mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    // Centrer horizontalement et verticalement
    const x = 0;
    const y = (pageHeight - imgHeight) / 2;

    pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);

    // Générer le nom du fichier
    const fileName = `recu_paiement_${data.prenom}_${data.nom}_${new Date().toISOString().split('T')[0]}.pdf`;

    // Télécharger le PDF
    pdf.save(fileName);

    // Nettoyer
    root.unmount();
    document.body.removeChild(tempDiv);

  } catch (error) {
    console.error('Erreur lors de la génération du PDF:', error);
    throw new Error('Impossible de générer le reçu PDF');
  }
};

// Fonction pour générer un bulletin de paie en PDF
export const generatePayslipPDF = async (data: PayslipData): Promise<void> => {
 try {
   const pdf = new jsPDF({
     orientation: 'portrait',
     unit: 'mm',
     format: 'a4'
   });

   // Couleurs
   const primaryColor = [59, 130, 246]; // blue-500
   const secondaryColor = [16, 185, 129]; // emerald-500
   const accentColor = [245, 158, 11]; // amber-500

   let yPosition = 20;

   // Titre principal
   pdf.setFontSize(20);
   pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
   pdf.text('BULLETIN DE PAIE', 105, yPosition, { align: 'center' });
   yPosition += 10;

   // Nom du cycle
   pdf.setFontSize(14);
   pdf.setTextColor(31, 41, 55); // gray-800
   pdf.text(data.cycle.nom, 105, yPosition, { align: 'center' });
   yPosition += 8;

   // Période
   const dateDebut = new Date(data.cycle.dateDebut).toLocaleDateString('fr-FR');
   const dateFin = new Date(data.cycle.dateFin).toLocaleDateString('fr-FR');
   pdf.setFontSize(10);
   pdf.setTextColor(107, 114, 128); // gray-500
   pdf.text(`Période: ${dateDebut} - ${dateFin}`, 105, yPosition, { align: 'center' });
   yPosition += 15;

   // Ligne décorative
   pdf.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
   pdf.setLineWidth(0.5);
   pdf.line(20, yPosition, 190, yPosition);
   yPosition += 15;

   // Section Informations employé
   pdf.setFontSize(14);
   pdf.setTextColor(31, 41, 55);
   pdf.text('INFORMATIONS DE L\'EMPLOYÉ', 20, yPosition);
   yPosition += 10;

   // Cadre pour les informations
   pdf.setDrawColor(229, 231, 235); // gray-200
   pdf.setFillColor(249, 250, 251); // gray-50
   pdf.rect(20, yPosition - 5, 170, 35, 'FD');
   pdf.setLineWidth(0.3);
   pdf.rect(20, yPosition - 5, 170, 35);

   pdf.setFontSize(10);
   pdf.setTextColor(31, 41, 55);

   // Informations en deux colonnes
   pdf.text('Nom complet:', 25, yPosition + 3);
   pdf.text(`${data.employe.prenom} ${data.employe.nom}`, 70, yPosition + 3);

   pdf.text('Téléphone:', 25, yPosition + 10);
   pdf.text(data.employe.telephone, 70, yPosition + 10);

   pdf.text('Type de contrat:', 25, yPosition + 17);
   pdf.text(data.employe.typeContrat, 70, yPosition + 17);

   pdf.text('Salaire de base:', 25, yPosition + 24);
   const salaireBaseFormatted = data.employe.salaire.toLocaleString('fr-FR').replace(/,/g, ' ') + ' XOF';
   pdf.text(salaireBaseFormatted, 70, yPosition + 24);

   yPosition += 45;

   // Section Détail de la rémunération
   pdf.setFontSize(14);
   pdf.setTextColor(31, 41, 55);
   pdf.text('DÉTAIL DE LA RÉMUNÉRATION', 20, yPosition);
   yPosition += 15;

   // Fonction helper pour créer une ligne de détail
   const createDetailLine = (label: string, value: string, y: number, isTotal: boolean = false) => {
     if (isTotal) {
       pdf.setFillColor(236, 253, 245); // emerald-50
       pdf.rect(20, y - 3, 170, 12, 'F');
       pdf.setDrawColor(16, 185, 129); // emerald-500
       pdf.setLineWidth(0.5);
       pdf.rect(20, y - 3, 170, 12);
       pdf.setTextColor(16, 185, 129);
       pdf.setFontSize(12);
     } else {
       pdf.setDrawColor(229, 231, 235);
       pdf.setLineWidth(0.3);
       pdf.rect(20, y - 3, 170, 10);
       pdf.setTextColor(31, 41, 55);
       pdf.setFontSize(10);
     }

     pdf.text(label, 25, y + 3);
     pdf.text(value, 175, y + 3, { align: 'right' });
   };

   // Salaire brut
   const salaireBrutFormatted = data.salaireBrut.toLocaleString('fr-FR').replace(/,/g, ' ') + ' XOF';
   createDetailLine('Salaire brut', salaireBrutFormatted, yPosition);
   yPosition += 12;

   // Retenues
   if (data.retenues > 0) {
     const retenuesFormatted = '-' + data.retenues.toLocaleString('fr-FR').replace(/,/g, ' ') + ' XOF';
     createDetailLine('Retenues (charges sociales)', retenuesFormatted, yPosition);
     yPosition += 12;
   }

   // Absences
   if (data.nombreAbsences > 0) {
     createDetailLine(`Absences (${data.nombreAbsences} jour(s))`, 'Déjà déduit du salaire brut', yPosition);
     yPosition += 12;
   }

   // Salaire net
   const salaireNetFormatted = data.salaireNet.toLocaleString('fr-FR').replace(/,/g, ' ') + ' XOF';
   createDetailLine('SALAIRE NET À PAYER', salaireNetFormatted, yPosition, true);
   yPosition += 20;

   // Section statut et date
   pdf.setFontSize(10);
   pdf.setTextColor(107, 114, 128);
   const statutText = `Statut: ${data.statut}`;
   const dateText = `Généré le: ${new Date(data.createdAt).toLocaleDateString('fr-FR')}`;

   pdf.text(statutText, 20, yPosition);
   pdf.text(dateText, 190, yPosition, { align: 'right' });
   yPosition += 10;

   pdf.setFontSize(8);
   pdf.text('Ce bulletin de paie est généré automatiquement et fait office de justificatif officiel.', 105, yPosition, { align: 'center' });

   // Générer le nom du fichier
   const fileName = `bulletin_paie_${data.employe.prenom}_${data.employe.nom}_${data.cycle.nom.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;

   // Télécharger le PDF
   pdf.save(fileName);

 } catch (error) {
   console.error('Erreur lors de la génération du bulletin PDF:', error);
   throw new Error('Impossible de générer le bulletin PDF');
 }
};

// Fonction alternative utilisant une approche plus simple avec du HTML pur
export const generateSimplePaymentReceiptPDF = (data: PaymentReceiptData): void => {
  try {
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Couleurs
    const primaryColor = [16, 185, 129]; // emerald-500
    const secondaryColor = [59, 130, 246]; // blue-500

    // Titre
    pdf.setFontSize(24);
    pdf.setTextColor(31, 41, 55); // gray-800
    pdf.text('REÇU DE PAIEMENT', 105, 30, { align: 'center' });

    // Ligne décorative
    pdf.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.setLineWidth(1);
    pdf.line(80, 35, 130, 35);

    // Cercle avec check
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.circle(105, 50, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(16);
    pdf.text('✓', 105, 55, { align: 'center' });

    let yPosition = 80;

    // Fonction helper pour créer une section
    const createSection = (label: string, value: string, y: number) => {
      // Fond gris clair
      pdf.setFillColor(249, 250, 251); // gray-50
      pdf.rect(20, y - 5, 170, 15, 'F');

      // Bordure
      pdf.setDrawColor(229, 231, 235); // gray-200
      pdf.rect(20, y - 5, 170, 15);

      // Label
      pdf.setFontSize(10);
      pdf.setTextColor(107, 114, 128); // gray-500
      pdf.text(label.toUpperCase(), 25, y + 2);

      // Valeur
      pdf.setFontSize(16);
      pdf.setTextColor(31, 41, 55); // gray-800
      pdf.text(value, 25, y + 10);
    };

    // Sections
    createSection('Prénom', data.prenom, yPosition);
    yPosition += 25;

    createSection('Nom', data.nom, yPosition);
    yPosition += 25;

    // Section montant spéciale
    pdf.setFillColor(236, 253, 245); // emerald-50
    pdf.rect(20, yPosition - 5, 170, 20, 'F');
    pdf.setDrawColor(16, 185, 129); // emerald-500
    pdf.setLineWidth(0.5);
    pdf.rect(20, yPosition - 5, 170, 20);

    pdf.setFontSize(10);
    pdf.setTextColor(16, 185, 129); // emerald-500
    pdf.text('MONTANT REÇU', 25, yPosition + 2);

    pdf.setFontSize(24);
    pdf.setTextColor(16, 185, 129); // emerald-500
    const montantFormatted = data.montant.toLocaleString('fr-FR').replace(/,/g, ' ') + ' FCFA';
    pdf.text(montantFormatted, 25, yPosition + 15);

    yPosition += 30;

    // Date
    const dateFormatted = new Date(data.datePaiement).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
    createSection('Date de paiement', dateFormatted, yPosition);

    yPosition += 30;

    // Footer
    pdf.setDrawColor(229, 231, 235); // gray-200
    pdf.setLineWidth(0.5);
    pdf.line(20, yPosition, 190, yPosition);

    pdf.setFontSize(10);
    pdf.setTextColor(107, 114, 128); // gray-500
    pdf.text(`Paiement effectué par ${data.modePaiement || 'Wave'}`, 190, yPosition + 10, { align: 'right' });

    // Générer le nom du fichier
    const fileName = `recu_paiement_${data.prenom}_${data.nom}_${new Date().toISOString().split('T')[0]}.pdf`;

    // Télécharger le PDF
    pdf.save(fileName);

  } catch (error) {
    console.error('Erreur lors de la génération du PDF:', error);
    throw new Error('Impossible de générer le reçu PDF');
  }
};