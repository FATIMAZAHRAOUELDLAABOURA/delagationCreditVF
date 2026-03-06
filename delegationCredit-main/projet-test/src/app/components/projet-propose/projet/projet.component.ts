import { Component, OnInit, ViewChild } from '@angular/core';
import { Demande, Rubrique } from 'src/app/models/demande.model';
import { DemandeService } from 'src/app/services/demande.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { DialogAjoutProjetComponent } from '../dialog-ajout-projet/dialog-ajout-projet.component';
import { MatDialog } from '@angular/material/dialog';
import { FormBuilder, FormGroup } from '@angular/forms';
import ExcelJS from 'exceljs';
import * as FileSaver from 'file-saver';
import { MatSidenav } from '@angular/material/sidenav';
import { ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { ProjetSuiviComponent } from '../projet-suivi/projet-suivi.component';

@Component({
  selector: 'app-projet',
  templateUrl: './projet.component.html',
  styleUrls: ['./projet.component.css'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0', visibility: 'hidden' })),
      state('expanded', style({ height: '*', visibility: 'visible' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class ProjetComponent implements OnInit {
  dataSource = new MatTableDataSource<Demande>();
  columnsToDisplay = ['idDemande','annee', 'region', 'province', 'projet', 'typeCentre','commentaire','actions'];
  searchForm!: FormGroup;
  selectedDemande: Demande | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('detailsSidenav') detailsSidenav!: MatSidenav;

  constructor(
    private router: Router,
    private demandeService: DemandeService,
    private dialog: MatDialog,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef   // ✅ OBLIGATOIRE pour la sidebar
  ) {}

ngOnInit(): void {

  this.searchForm = this.fb.group({
    searchText: ['']
  });

  // Charger les données
  this.loadDemandes();

  // Filtre
  this.searchForm.get("searchText")?.valueChanges.subscribe(value => {
    this.dataSource.filter = value.trim().toLowerCase();
  });

  // Pour que le filtre fonctionne sur toutes les colonnes
  this.dataSource.filterPredicate = (data: any, filter: string) => {
    return JSON.stringify(data).toLowerCase().includes(filter);
  };
}

loadDemandes(): void {
  console.log('[loadDemandes] appel service getAll() ...');
  this.demandeService.getAll().subscribe({
    next: (data) => {
      console.log('[loadDemandes] reçu du backend :', data);
      console.log('[loadDemandes] length =', Array.isArray(data) ? data.length : 'NOT ARRAY');

      // crée une nouvelle instance pour forcer la détection
      this.dataSource = new MatTableDataSource<Demande>(data || []);
      // predicat de filtre (si pas déjà défini)
      this.dataSource.filterPredicate = (d: any, filter: string) => JSON.stringify(d).toLowerCase().includes(filter);

      // assigner le paginator (si la vue est déjà initialisée)
      try {
        this.dataSource.paginator = this.paginator;
      } catch (e) {
        console.warn('[loadDemandes] paginator non disponible encore', e);
      }

      // log final
      console.log('[loadDemandes] dataSource.data.length =', this.dataSource.data.length);
      // forcer la détection des changements
      this.cd.detectChanges();
    },
    error: err => {
      console.error('[loadDemandes] erreur du service :', err);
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

openDetails(demande: Demande): void {
  this.selectedDemande = {
    ...demande,
    rubriquesFonctionnement: (demande.rubriques || []).filter(r => r.typeRubrique === 'FONCTIONNEMENT'),
    rubriquesInvestissement: (demande.rubriques || []).filter(r => r.typeRubrique === 'INVESTISSEMENT')
  };

  this.cd.detectChanges();
  this.detailsSidenav.open();
}


  closeDetails(): void {
    this.detailsSidenav.close();
  }

// déclaration (remplace l'ancienne)
isSubmitting: { [id: number]: boolean } = {};

// helper pour template — toujours retourne boolean
isRowSubmitting(id?: number): boolean {
  if (id === undefined || id === null) return false;
  return !!this.isSubmitting[id];
}

soumettreDemande(demande: Demande) {
  const confirmSubmit = confirm("هل تريد حقًا تقديم هذا الطلب؟");

  if (!confirmSubmit) return;
  if (!demande.idDemande) {
    console.error("Erreur : idDemande est undefined !");
    return;
  }

  const id = demande.idDemande;

  // 1) Mettre à jour de manière immuable pour forcer la détection des changements
  this.isSubmitting = { ...this.isSubmitting, [id]: true };

  // optionnel si tu veux forcer immédiatement la détection (utile si OnPush)
  try { this.cd.detectChanges(); } catch (e) { /* ignore si non nécessaire */ }

  this.demandeService.updateEtat(id, 'SOUMISE').subscribe({
    next: () => {
      // mise à jour locale : tu peux garder le bouton désactivé définitivement si tu veux
      // Ici on réactive après succès (si tu veux le laisser désactivé définitivement, supprime la ligne qui suit)
      this.isSubmitting = { ...this.isSubmitting, [id]: false };

      // recharge la liste (ou mets à jour la ligne localement pour rester plus réactif)
      this.loadDemandes();
    },
    error: (err) => {
      console.error('Erreur soumission:', err);
      // réactiver le bouton en cas d'erreur
      this.isSubmitting = { ...this.isSubmitting, [id]: false };
    }
  });
}

/*openSuivi(demande: Demande): void {
  this.router.navigate(['/suivi', demande.idDemande]);
}*/
openSuivi(demande: Demande): void {
  this.dialog.open(ProjetSuiviComponent, {
    width: '900px',
    data: demande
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


generateReportExcel(): void {
  const demandes = this.dataSource.data.map(demande => ({
    ...demande,
    rubriquesFonctionnement: (demande.rubriques || []).filter(r => r.typeRubrique === 'FONCTIONNEMENT'),
    rubriquesInvestissement: (demande.rubriques || []).filter(r => r.typeRubrique === 'INVESTISSEMENT')
  }));

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Rapport Projets');

  const rubriqueInvestissementTypes: string[] = [
    'الدراسات التقنية','البناء','أشغال التهيئة','المعدات التقنية','أثاث المكتب','معدات المكتب','المعدات المعلوماتية'
  ];
  const rubriqueFonctionnementTypes: string[] = [
    'شراء مواد التدفئة','شراء مواد التنضيف','مصاريف الماء','مصاريف الكهرباء','مصاريف المستضافين','طباعة الوثائق','مصاريف البريد'
  ];

  const baseColumns = [
    { header: 'الجهة', key: 'region', width: 15 },
    { header: 'الإقليم', key: 'province', width: 15 },
    { header: 'اسم المشروع', key: 'projet', width: 25 },
    { header: 'نوع المركز', key: 'typeCentre', width: 15 },
    { header: 'نوع الالتزام', key: 'typeEngagement', width: 15 },
  ];

  worksheet.columns = [
    ...baseColumns,
    ...rubriqueFonctionnementTypes.map(r => ({ header: r, key: r, width: 15 })),
    { header: 'مصاريف التسيير', key: 'totalFonctionnement', width: 18 },
    ...rubriqueInvestissementTypes.map(r => ({ header: r, key: r, width: 15 })),
    { header: 'مصاريف الاستثمار', key: 'totalInvestissement', width: 18 }
  ];

  // Style header
  const headerRow = worksheet.getRow(1);
  headerRow.eachCell((cell: any) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0070C0' } };
  });

  const totalGeneral: Record<string, number> = {};
  [...rubriqueFonctionnementTypes, ...rubriqueInvestissementTypes, 'totalFonctionnement', 'totalInvestissement']
    .forEach(key => totalGeneral[key] = 0);

  demandes.forEach((demande: any) => {
    const rowData: Record<string, string | number> = {
      region: demande.region || '',
      province: demande.province || '',
      projet: demande.projet || '',
      typeCentre: demande.typeCentre || '',
      typeEngagement: demande.typeEngagement || ''
    };

    [...rubriqueFonctionnementTypes, ...rubriqueInvestissementTypes].forEach(r => rowData[r] = 0);

    // Fonctionnement
    let totalFonctionnement = 0;
    (demande.rubriquesFonctionnement || []).forEach((r: any) => {
      const montant = Number(r.montantPropose) || 0;
      rowData[r.nomRubrique] = montant;
      totalFonctionnement += montant;
      totalGeneral[r.nomRubrique] = (totalGeneral[r.nomRubrique] || 0) + montant;
    });
    rowData['totalFonctionnement'] = totalFonctionnement;
    totalGeneral['totalFonctionnement'] += totalFonctionnement;

    // Investissement
    let totalInvestissement = 0;
    (demande.rubriquesInvestissement || []).forEach((r: any) => {
      const montant = Number(r.montantPropose) || 0;
      rowData[r.nomRubrique] = montant;
      totalInvestissement += montant;
      totalGeneral[r.nomRubrique] = (totalGeneral[r.nomRubrique] || 0) + montant;
    });
    rowData['totalInvestissement'] = totalInvestissement;
    totalGeneral['totalInvestissement'] += totalInvestissement;

    worksheet.addRow(rowData);
  });

  // Ligne des totaux
  const totalRowData: Record<string, string | number> = {
    region: '', province: '', projet: 'الإجمالي العام', typeCentre: '', typeEngagement: ''
  };
  [...rubriqueFonctionnementTypes, ...rubriqueInvestissementTypes, 'totalFonctionnement', 'totalInvestissement']
    .forEach(key => totalRowData[key] = totalGeneral[key] || 0);

  const totalRow = worksheet.addRow(totalRowData);
  totalRow.eachCell((cell: any) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F81BD' } };
  });

  // Style général
  worksheet.eachRow({ includeEmpty: true }, (row: any) => {
    row.eachCell((cell: any) => {
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCCCCCC' } },
        left: { style: 'thin', color: { argb: 'FFCCCCCC' } },
        bottom: { style: 'thin', color: { argb: 'FFCCCCCC' } },
        right: { style: 'thin', color: { argb: 'FFCCCCCC' } },
      };
    });
  });

  workbook.xlsx.writeBuffer().then((buffer: ArrayBuffer) => {
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    FileSaver.saveAs(blob, 'Rapport_Projets_Detaille.xlsx');
  });
}
}
