

export default interface Medicine {
    id?: number;
    name: string;
    category:string;
    price: number;
    quantityInStock: number;
    expirationDate: Date; 
    requiresPrescription: boolean;
}