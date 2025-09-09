import { Injectable } from '@angular/core';

import Medicine from '../models/medicine';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


const API_URL = 'http://localhost:3000';

@Injectable({
  providedIn: 'root'
})



export class MedicineService {

  private medicineURL = `${API_URL}/medicines`;


  constructor( private http: HttpClient) {}
  

  getAllMedicines():Observable<Medicine[]> {

    return this.http.get<Medicine[]>(this.medicineURL);

  }

  getMedicineId(id: number): Observable<Medicine> {
    const url = `${this.medicineURL}/${id}`;

    return this.http.get<Medicine>(url);
  }


  addMedicine(medicine:Medicine): Observable<Medicine> {
    return this.http.post<Medicine>(this.medicineURL, medicine)

  }

  UpdateMedicine(medicine:Medicine): Observable<Medicine> {

    const url = `${this.medicineURL}/${medicine.id}`;
    return this.http.put<Medicine>(url, medicine)

  }


  deleteMedicine(id: number): Observable<void> {
    const url = `${this.medicineURL}/${id}`;
    return this.http.delete<void>(url)
    
  }

  RuptureStockMedicine(quantity: number = 10): Observable<Medicine[]>  {
    const url = `${this.medicineURL}?quantityInStock_lte=${quantity}`;
    return this.http.get<Medicine[]>(url)
  }

  






}
