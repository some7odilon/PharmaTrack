import { Component } from '@angular/core';
import Medicine from '../../models/medicine';
import { Sale } from '../../models/sale';
import { MedicineService } from '../../services/medicine';
import { SaleService } from '../../services/sale';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { NgxChartsModule } from '@swimlane/ngx-charts';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})


export class Dashboard {

    medicines: Medicine[] = [];
    sales: Sale[] = [];


    RevenueTotal: number = 0
    NombreTotalVente: number = 0
    ruptureStocke: number = 0
    MedicineExpire:number = 0;

    // donneés pour le graphique
    saleByCategory:any[] = []
    RevenuByDay:any[] = []
    StockStatus:any[] = []


    //option des graphique

    view: [number, number] = [700, 400]
    showXAxis = true;
    showYAxis = true;
    gradient = false;
    showLegend = true;
    showXAxisLabel = true;
    showYAxisLabel = true;
    xAxisLabel = 'Catégorie';
    yAxisLabel = 'Ventes';
    colorScheme = {
        domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA', '#FF9966', '#2575FC']
    };

    //etat

    isloading: boolean = false
    selectedPeriod: string = 'week'
    private RefreshInterval: any



    constructor(
        private medicineService: MedicineService,
        private SaleService: SaleService,
    ) {}

    ngOnInit(): void {
        this.loadDashboardData();

        this.RefreshInterval = setInterval(() => {
            this.loadDashboardData();
        }, 30000)
    }

    ngDestroy(): void {
        if(this.RefreshInterval) {
            clearInterval(this.RefreshInterval);
        }
    }

    loadDashboardData(): void {
        this.isloading = true

        Promise.all([
            this.loadMedicines(),
            this.loadSales(),
        ]).then(() => {
            this.calculateStatistique(),
            this.prepareChartData(),
            this.isloading = false
        }).catch(error => {
            console.error('Error de Chargement du Tabmleau de bord', error)
            this.isloading = false
        })


    }


    private async loadMedicines(): Promise<void> {

        try {
            this.medicines = await this.medicineService.getAllMedicines().toPromise() || []
        } catch (error) {
            console.error("Erreur de chargement de medicine:", error)
            this.medicines = []
        }

    }

    private async loadSales(): Promise<void> {

        try {
            this.sales = await this.SaleService.GetAllSales().toPromise() || []
        } catch (error) {
            console.error("Erreur de chargement de medicine:", error)
            this.sales = []
        }

    }

    private calculateStatistique(): void {
        //Chiffre d'affaire total
        this.RevenueTotal = this.sales.reduce((sum, sale) => sum + sale.totalAmount, 0)

        // Nombre total de ventes
        this.NombreTotalVente = this.sales.length

        //Medicament en rupture de stock
        this.ruptureStocke = this.medicines.filter(med => med.quantityInStock < 5).length


        const today = new Date()

        this.MedicineExpire = this.medicines.filter(med => {
            const expDate = new Date(med.expirationDate)
            return expDate < today
        }).length
    }


    private prepareChartData(): void {

        const category = new Map<string, number>();
        this.sales.forEach(sale => {
            const medecine = this.medicines.find(m => m.id === sale.medicineId);
            if(medecine) {
                const current = category.get(medecine.category) || 0;
                category.set(medecine.category, current + sale.quantitySold)
            }
        })


        this.saleByCategory = Array.from(category.entries()).map(([name,value]) => ({
            name,
            value
        }))

        this.RevenuByDay = this.getRevenuByDay()


        this.StockStatus = [
            {
                name:'stock Normal',
                value: this.medicines.filter(med => med.quantityInStock > 10).length,
            },

            {
                name:'Stock Faible',
                value: this.medicines.filter(med => med.quantityInStock <= 10 && med.quantityInStock > 0).length

            },

            {
                name:'rupture de stock',
                value:this.medicines.filter(med => med.quantityInStock === 0).length
            }
        ];
    }



    private getRevenuByDay(): any[] {
        const last7Days = [];

        for(let i = 6; i<= 0; i--) {

            const date = new Date()
            date.setDate(date.getDate() - i);
            last7Days.push(date.toISOString().split('T')[0]);
        }

        return last7Days.map(date => {
            const daySale = this.sales.filter(sale => sale.date.startsWith(date));
            const revenue = daySale.reduce((sum, sale) => sum + sale.totalAmount, 0)

            return {
                name: new Date(date).toLocaleDateString('fr-FR', { weekday:'short'}),
                value:revenue
            }
        })

    }


    get lowStockMedicine(): Medicine[] {
        return this.medicines
            .filter(med => med.quantityInStock < 5)
            .sort((a, b) => a.quantityInStock - b. quantityInStock);
    }

    get RecentSale(): Sale[] {
        return this.sales
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 10)


    }

    get TotalMedecinesCount(): number {
        return this.medicines.length
    }

    onselectedPeriod(period : string): void {
        this.selectedPeriod = period
        this.prepareChartData();
    }


    refreshData(): void {
        this.isloading = true;
        this.loadDashboardData();
    }


    



}
