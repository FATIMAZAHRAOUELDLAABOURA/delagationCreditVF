import { Component, ViewChild, OnInit, ChangeDetectorRef } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { FormBuilder, FormGroup } from '@angular/forms';
import ExcelJS from 'exceljs';
import * as FileSaver from 'file-saver';
import { Demande, Rubrique } from 'src/app/models/demande.model';
import { DemandeService } from 'src/app/services/demande.service';
import { DialogAjoutProjetComponent } from '../projet-propose/dialog-ajout-projet/dialog-ajout-projet.component';
import { ModifierCentralDialogComponent } from '../modifier-central-dialog/modifier-central-dialog.component';
import { animate, state, style, transition, trigger } from '@angular/animations';
import 'src/assets/fonts/Amiri-Regular-normal.js'; // ✅ important
import { MatSidenav } from '@angular/material/sidenav';
import { ValidationDialogComponent } from '../validation-dialog/validation-dialog.component';
import { AjouterAvisComponent } from '../ajouter-avis/ajouter-avis.component';
import { Opinion } from 'src/app/models/opinion';
@Component({
  selector: 'app-avis',
  templateUrl: './avis.component.html',
  styleUrls: ['./avis.component.css'],
  animations: [
      trigger('detailExpand', [
        state('collapsed', style({ height: '0px', minHeight: '0', visibility: 'hidden' })),
        state('expanded', style({ height: '*', visibility: 'visible' })),
        transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
      ]),
    ],
})
export class AvisComponent implements OnInit{
  dataSource = new MatTableDataSource<Demande>();
  columnsToDisplay = ['idDemande', 'annee', 'region', 'province', 'projet', 'typeCentre','typeEngagement','decision','actions'];
  searchForm!: FormGroup;
  userRole: string = '';
  selectedDemande: Demande | null = null;
opinions: Opinion[] = []; 
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('detailsSidenav') detailsSidenav!: MatSidenav;

  constructor(
    private demandeService: DemandeService,
    private dialog: MatDialog,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef   // ✅ OBLIGATOIRE pour la sidebar
  ) {}

  ngOnInit(): void {
    this.userRole = localStorage.getItem("role") || ""; 
    this.searchForm = this.fb.group({
      searchText: ['']
    });
    this.searchForm.get("searchText")?.valueChanges.subscribe(value => {
      this.dataSource.filter = value.trim().toLowerCase();
    });
    this.loadDemandes();
  }

getDecisionText(decision?: string): string {
  const map: any = {
    'VALIDEE': 'مصادقة أولية',
    'REJETEE': 'رفض'
  };
  return decision ? map[decision] || decision : '';
}

loadDemandes(): void {
  this.demandeService.getAll().subscribe({
    next: (data) => {

      if (this.userRole === "CENTRALE") {
        // CENTRALE voit tout sauf BROUILLON
        this.dataSource.data = data.filter(d =>
          d.etat !== "BROUILLON"
        );
      } else {
        // Autres rôles → tout afficher
        this.dataSource.data = data;
      }

      this.dataSource.paginator = this.paginator;
    }
  });
}



   openDialog(): void {
    const dialogRef = this.dialog.open(DialogAjoutProjetComponent, {
      width: '750px',
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.loadDemandes();
      }
    });
  }

  // ✏️ Modifier un projet
  editProjet(projet: Demande): void {
    const dialogRef = this.dialog.open(DialogAjoutProjetComponent, {
      width: '750px',
      data: { projet },
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.loadDemandes();
      }
    });
  }

  deleteProjet(demande: Demande): void {
    if (!demande.idDemande) return;

    if (confirm('هل أنت متأكد من حذف هذا المشروع؟')) {
      this.demandeService.delete(demande.idDemande).subscribe({
        next: () => {
          this.dataSource.data = this.dataSource.data.filter(d => d.idDemande !== demande.idDemande);
          alert('تم حذف المشروع بنجاح ✅');
        },
        error: (err) => {
          console.error('Erreur suppression projet :', err);
          alert('حدث خطأ أثناء حذف المشروع ❌');
        }
      });
    }
  }

  // 🟦 Ouvrir le panneau latéral (version corrigée)
openDetails(demande: Demande): void {
  // Créer les rubriques dérivées pour affichage
  this.selectedDemande = {
    ...demande,
    rubriquesFonctionnement: demande.rubriques?.filter((r: Rubrique) => r.typeRubrique === 'FONCTIONNEMENT') || [],
    rubriquesInvestissement: demande.rubriques?.filter((r: Rubrique) => r.typeRubrique === 'INVESTISSEMENT') || [],
    opinions: demande.opinions || []  // ← ajouter les opinions ici
  };

  // Détecter les changements avant d’ouvrir le sidebar
  this.cd.detectChanges();
  this.detailsSidenav.open();
}


  closeDetails(): void {
    this.detailsSidenav.close();
  }

  validerProjet(id: number) {
  this.demandeService.validerDemande(id).subscribe(() => {
    this.loadDemandes();
  });
}

rejeterProjet(id: number) {
  this.demandeService.rejeterDemande(id).subscribe(() => {
    this.loadDemandes();
  });
}
openValidationDialog(demande: Demande) {
  const dialogRef = this.dialog.open(AjouterAvisComponent, {
    width: '500px',
    data: demande
  });

  dialogRef.afterClosed().subscribe(decision => {
    if (decision) {
      // mettre à jour la décision dans le tableau local
      this.loadDemandes();
    }
  });
}


getRowClass(row: Demande) {
  switch (row.decision) {
    case 'VALIDEE':
      return 'etat-valide';
    case 'REJETEE':
      return 'etat-rejete';
    default:
      return '';
  }
}
}
