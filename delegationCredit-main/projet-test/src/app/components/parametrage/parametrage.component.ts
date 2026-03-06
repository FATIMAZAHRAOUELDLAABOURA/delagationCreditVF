import { Component, OnInit } from '@angular/core';
import { TypeBudgetService } from 'src/app/services/type-budget.service';
import { TypeCentreService } from 'src/app/services/type-centre.service';
import { TypeEngagementService } from 'src/app/services/type-engagement.service';

@Component({
  selector: 'app-parametrage',
  templateUrl: './parametrage.component.html',
  styleUrls: ['./parametrage.component.css']
})
export class ParametrageComponent implements OnInit{
 displayedColumns = ['libelle', 'actions'];

  typeBudgets: any[] = [];
  typeCentres: any[] = [];
  typeEngagements: any[] = [];

  newBudget = '';
  newCentre = '';
  newEngagement = '';

  constructor(
    private budgetService: TypeBudgetService,
    private centreService: TypeCentreService,
    private engagementService: TypeEngagementService,
  ) {}

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.budgetService.getAll().subscribe(res => this.typeBudgets = res);
    this.centreService.getAll().subscribe(res => this.typeCentres = res);
    this.engagementService.getAll().subscribe(res => this.typeEngagements = res);
  }

  addBudget() {
    if (!this.newBudget.trim()) return;
    this.budgetService.add({ libelle: this.newBudget }).subscribe(() => {
      this.newBudget = '';
      this.loadAll();
    });
  }

  deleteBudget(id: number) {
    this.budgetService.delete(id).subscribe(() => this.loadAll());
  }

  addCentre() {
    if (!this.newCentre.trim()) return;
    this.centreService.add({ libelle: this.newCentre }).subscribe(() => {
      this.newCentre = '';
      this.loadAll();
    });
  }

  deleteCentre(id: number) {
    this.centreService.delete(id).subscribe(() => this.loadAll());
  }

  addEngagement() {
    if (!this.newEngagement.trim()) return;
    this.engagementService.add({ libelle: this.newEngagement }).subscribe(() => {
      this.newEngagement = '';
      this.loadAll();
    });
  }

  deleteEngagement(id: number) {
    this.engagementService.delete(id).subscribe(() => this.loadAll());
  }
}
