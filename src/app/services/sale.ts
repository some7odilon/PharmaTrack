import { Injectable } from '@angular/core';
import { Sale } from '../models/sale';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


const API_URL = 'http://localhost:3000';

@Injectable({
  providedIn:'root'
})





export class SaleService {


  private salesUrl = `${API_URL}/sales`;


  constructor(private http: HttpClient) {}


  GetAllSales(): Observable<Sale[]> {

    return this.http.get<Sale[]>(this.salesUrl)
  }

  getSalesID(id: number): Observable<Sale> {

    const url =  `${this.salesUrl}/${id}`
    return this.http.get<Sale>(url)
  }


  getSaleByDate(date:Date): Observable<Sale[]> {

    const dateString = date.toISOString().split('T')[0];

    const url =  `${this.salesUrl}?date_like=${dateString} `
    return this.http.get<Sale[]>(url);
  }


  NewSale(sale:Sale): Observable<Sale> {
    return this.http.post<Sale>(this.salesUrl, sale)


  }

  getTotalAcount(date: Date):Observable<number> {
    return new Observable(p => {
      this.getSaleByDate(date).subscribe(sales => {
        const total = sales.reduce((sum, sale) => sum + sale.totalAmount, 0)
        p.next(total);
        p.complete();
      })

    } )

  }








  
}
