

export interface Sale {
    id?: number;
    medicineId: number;
    medicineName: string; // Dupliqué pour faciliter l'affichage
    quantitySold: number;
    totalAmount: number;
    date: string; // ISO string
  }