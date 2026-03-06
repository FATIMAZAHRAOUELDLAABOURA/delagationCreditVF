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

@Component({
  selector: 'app-comite-central',
  templateUrl: './comite-central.component.html',
  styleUrls: ['./comite-central.component.css'],
    animations: [
      trigger('detailExpand', [
        state('collapsed', style({ height: '0px', minHeight: '0', visibility: 'hidden' })),
        state('expanded', style({ height: '*', visibility: 'visible' })),
        transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
      ]),
    ],
})
export class ComiteCentralComponent implements OnInit {

  dataSource = new MatTableDataSource<Demande>();
  columnsToDisplay = ['idDemande', 'annee', 'region', 'province', 'projet', 'typeCentre','typeEngagement','decision','actions'];
  searchForm!: FormGroup;
  userRole: string = '';
  selectedDemande: Demande | null = null;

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


  // 🏛 Modifier par la commission centrale
  openCentralDialog(demande: Demande): void {
    const dialogRef = this.dialog.open(ModifierCentralDialogComponent, {
      width: '1600px',
      data: { demande }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadDemandes();
    });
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

openValidationDialog(demande: any) {

  const dialogRef = this.dialog.open(ValidationDialogComponent, {
    width: '500px',
    data: demande
  });

  dialogRef.afterClosed().subscribe(decision => {

    if (!decision) return;

    this.demandeService
      .changerDecision(demande.idDemande, decision)
      .subscribe(() => this.loadDemandes());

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

generateExcelReport(type: 'FONCTIONNEMENT' | 'INVESTISSEMENT'): void {
  const demandes = this.dataSource.data.map(demande => ({
    ...demande,
    rubriques: (demande.rubriques || []).filter(r => r.typeRubrique === type)
  }));

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(type === 'FONCTIONNEMENT' ? 'مصاريف التسيير' : 'مصاريف الاستثمار');

  // Définir les types de rubriques selon le type
  const rubriqueTypes = type === 'FONCTIONNEMENT' ? [
  'اقتناء مواد أولية',
  'شراء الوقود',
  'شراء مواد التدفئة',
  ' شراء مواد التنظيف',
  ' شراء لوازم المكتب ',
  'شراء الأدوات والعقاقير الصغير',
  'رسوم استهلاك الماء',
  'رسوم استهلاك الكهرباء',
  'إصلاح البنايات',
  'إصلاح المعدات',
  'إصلاح السيارات ',
  'إعلانات وادراجات',
  'مصاريف البريد',
  'مصاريف الحراسة والنظافة',
  'مصاريف الإستضافة',
  ' طباعة الوثائق',
  'مساعدة واغاثة الأشخاص في وضعية صعبة',
  'الاستقبال والايواء',
  'تكوين المستخدمين',
  'مصاريف تنظيم الندوات والمؤتمرات والملتقيات والدورات التكوينية والأنشطة المماثلة',
  'كراء معدات النقل',
  'مصاريف الهاتف',
  'مصاريف الإنترنت'
  ] : [
  'بناء الدراسات التقنية فوق أراضي الغير',
  ' أشغال التهيئة بما فيها الدراسات التقنية',
  'الدراسات التقنية',
  ' أشغال التهيئة',
  'المعدات',
  'الأدوات',
  'أثاث المكتب',
  'معدات المكتب',
  'المعدات  المعلوماتية',
  'اقتناء السيارات'
  ];

  // Colonnes de base
  const baseColumns = [
    { header: 'الجهة', key: 'region', width: 15 },
    { header: 'الإقليم', key: 'province', width: 15 },
    { header: 'اسم المشروع', key: 'projet', width: 25 },
    { header: 'نوع المركز', key: 'typeCentre', width: 15 },
    { header: 'نوع الالتزام', key: 'typeEngagement', width: 15 },
    { header: 'حالة تقدم الإنجاز', key: 'etatAvancement', width: 15 },
    { header: 'مرجع الاتفاقية', key: 'referenceConvention', width: 15 },
    { header: 'الوضعية العقارية', key: 'situationImmobiliere', width: 15 },
    { header: 'العنوان', key: 'adresse', width: 15 },
    { header: 'المجال الترابي', key: 'zone', width: 15 },
  ];

  worksheet.columns = [
    ...baseColumns,
    ...rubriqueTypes.map(r => ({ header: r, key: r, width: 15 })),
    { header: type === 'FONCTIONNEMENT' ? 'مصاريف التسيير' : 'مصاريف الاستثمار', key: 'total', width: 18 }
  ];

  // Ligne par demande
  const totalGeneral: Record<string, number> = {};
  [...rubriqueTypes, 'total'].forEach(key => totalGeneral[key] = 0);

  demandes.forEach(demande => {
    const rowData: Record<string, string | number> = {
      region: demande.region || '',
      province: demande.province || '',
      projet: demande.projet || '',
      typeCentre: demande.typeCentre || '',
      typeEngagement: demande.typeEngagement || '',
      etatAvancement: demande.etatAvancement || '',
      referenceConvention: demande.referenceConvention || '',
      situationImmobiliere: demande.situationImmobiliere || '',
      adresse: demande.adresse || '',
      zone: demande.zone || ''
    };
    rubriqueTypes.forEach(r => rowData[r] = 0);

    let total = 0;
    (demande.rubriques || []).forEach(r => {
      const montant = Number(r.montantPropose) || 0;
      rowData[r.nomRubrique] = montant;
      total += montant;
      totalGeneral[r.nomRubrique] = (totalGeneral[r.nomRubrique] || 0) + montant;
    });

    rowData['total'] = total;
    totalGeneral['total'] += total;

    worksheet.addRow(rowData);
  });

  // Ligne totaux
  const totalRowData: Record<string, string | number> = {
    region: 'الإجمالي العام', province: '', projet: '', typeCentre: '', typeEngagement: '',etatAvancement:'',referenceConvention:'',situationImmobiliere:'',adresse:'',zone:'',
  };
  [...rubriqueTypes, 'total'].forEach(key => totalRowData[key] = totalGeneral[key] || 0);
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
    const fileName = type === 'FONCTIONNEMENT' ? 'Rapport_Masarif_Tassir.xlsx' : 'Rapport_Masarif_Istimaar.xlsx';
    FileSaver.saveAs(blob, fileName);
  });
}



 generateReportExcel(): void {
   const demandes = this.dataSource.data.map(demande => ({
     ...demande,
     rubriquesFonctionnement: (demande.rubriques || []).filter(r => r.typeRubrique === 'FONCTIONNEMENT'),
     rubriquesInvestissement: (demande.rubriques || []).filter(r => r.typeRubrique === 'INVESTISSEMENT')
   }));
 
   const workbook = new ExcelJS.Workbook();
   const worksheet = workbook.addWorksheet('Rapport Projets');
 
   const rubriqueFonctionnementTypes: string[] = [
  'اقتناء مواد أولية',
  'شراء الوقود',
  'شراء مواد التدفئة',
  ' شراء مواد التنظيف',
  ' شراء لوازم المكتب ',
  'شراء الأدوات والعقاقير الصغير',
  'رسوم استهلاك الماء',
  'رسوم استهلاك الكهرباء',
  'إصلاح البنايات',
  'إصلاح المعدات',
  'إصلاح السيارات ',
  'إعلانات وادراجات',
  'مصاريف البريد',
  'مصاريف الحراسة والنظافة',
  'مصاريف الإستضافة',
  ' طباعة الوثائق',
  'مساعدة واغاثة الأشخاص في وضعية صعبة',
  'الاستقبال والايواء',
  'تكوين المستخدمين',
  'مصاريف تنظيم الندوات والمؤتمرات والملتقيات والدورات التكوينية والأنشطة المماثلة',
  'كراء معدات النقل',
  'مصاريف الهاتف',
   ];
   const rubriqueInvestissementTypes: string[] = [
  'بناء الدراسات التقنية فوق أراضي الغير',
  ' أشغال التهيئة بما فيها الدراسات التقنية',
  'الدراسات التقنية',
  ' أشغال التهيئة',
  'المعدات',
  'الأدوات',
  'أثاث المكتب',
  'معدات المكتب',
  'المعدات  المعلوماتية',
  'اقتناء السيارات'
   ];
 
   const baseColumns = [
    { header: 'الجهة', key: 'region', width: 15 },
    { header: 'الإقليم', key: 'province', width: 15 },
    { header: 'اسم المشروع', key: 'projet', width: 25 },
    { header: 'نوع المركز', key: 'typeCentre', width: 15 },
    { header: 'نوع الالتزام', key: 'typeEngagement', width: 15 },
    { header: 'حالة تقدم الإنجاز', key: 'etatAvancement', width: 15 },
    { header: 'مرجع الاتفاقية', key: 'referenceConvention', width: 15 },
    { header: 'الوضعية العقارية', key: 'situationImmobiliere', width: 15 },
    { header: 'العنوان', key: 'adresse', width: 15 },
    { header: 'المجال الترابي', key: 'zone', width: 15 },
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
       typeEngagement: demande.typeEngagement || '',
       etatAvancement: demande.etatAvancement || '',
       referenceConvention: demande.referenceConvention || '',
       situationImmobiliere: demande.situationImmobiliere || '',
       adresse: demande.adresse || '',
       zone: demande.zone || ''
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
    region: 'الإجمالي العام', province: '', projet: '', typeCentre: '', typeEngagement: '',etatAvancement:'',referenceConvention:'',situationImmobiliere:'',adresse:'',zone:'',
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

 generateReporDelegationCredittExcel(): void {
   const demandes = this.dataSource.data.map(demande => ({
     ...demande,
     rubriquesFonctionnement: (demande.rubriques || []).filter(r => r.typeRubrique === 'FONCTIONNEMENT'),
     rubriquesInvestissement: (demande.rubriques || []).filter(r => r.typeRubrique === 'INVESTISSEMENT')
   }));
 
   const workbook = new ExcelJS.Workbook();
   const worksheet = workbook.addWorksheet('Rapport Projets');
 
   const rubriqueFonctionnementTypes : string[] = ['اقتناء مواد أولية',
  'شراء الوقود',
  'شراء مواد التدفئة',
  ' شراء مواد التنظيف',
  ' شراء لوازم المكتب ',
  'شراء الأدوات والعقاقير الصغير',
  'رسوم استهلاك الماء',
  'رسوم استهلاك الكهرباء',
  'إصلاح البنايات',
  'إصلاح المعدات',
  'إصلاح السيارات ',
  'إعلانات وادراجات',
  'مصاريف البريد',
  'مصاريف الحراسة والنظافة',
  'مصاريف الإستضافة',
  ' طباعة الوثائق',
  'مساعدة واغاثة الأشخاص في وضعية صعبة',
  'الاستقبال والايواء',
  'تكوين المستخدمين',
  'مصاريف تنظيم الندوات والمؤتمرات والملتقيات والدورات التكوينية والأنشطة المماثلة',
  'كراء معدات النقل',
  'مصاريف الهاتف',
   ];
   const rubriqueInvestissementTypes: string[] = [
  'بناء الدراسات التقنية فوق أراضي الغير',
  ' أشغال التهيئة بما فيها الدراسات التقنية',
  'الدراسات التقنية',
  ' أشغال التهيئة',
  'المعدات',
  'الأدوات',
  'أثاث المكتب',
  'معدات المكتب',
  'المعدات  المعلوماتية',
  'اقتناء السيارات'
   ];
 
   const baseColumns = [
    { header: 'الجهة', key: 'region', width: 15 },
    { header: 'الإقليم', key: 'province', width: 15 },
    { header: 'اسم المشروع', key: 'projet', width: 25 },
    { header: 'نوع المركز', key: 'typeCentre', width: 15 },
    { header: 'نوع الالتزام', key: 'typeEngagement', width: 15 },
    { header: 'حالة تقدم الإنجاز', key: 'etatAvancement', width: 15 },
    { header: 'مرجع الاتفاقية', key: 'referenceConvention', width: 15 },
    { header: 'الوضعية العقارية', key: 'situationImmobiliere', width: 15 },
    { header: 'العنوان', key: 'adresse', width: 15 },
    { header: 'المجال الترابي', key: 'zone', width: 15 },
    { header: 'القرار', key: 'decision', width: 15 },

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
       typeEngagement: demande.typeEngagement || '',
       etatAvancement: demande.etatAvancement || '',
       referenceConvention: demande.referenceConvention || '',
       situationImmobiliere: demande.situationImmobiliere || '',
       adresse: demande.adresse || '',
       zone: demande.zone || '',
       decision: demande.decision || ''
     };
 
     [...rubriqueFonctionnementTypes, ...rubriqueInvestissementTypes].forEach(r => rowData[r] = 0);
 
     // Fonctionnement
     let totalFonctionnement = 0;
     (demande.rubriquesFonctionnement || []).forEach((r: any) => {
       const montant = Number(r.montantDelegue) || 0;
       rowData[r.nomRubrique] = montant;
       totalFonctionnement += montant;
       totalGeneral[r.nomRubrique] = (totalGeneral[r.nomRubrique] || 0) + montant;
     });
     rowData['totalFonctionnement'] = totalFonctionnement;
     totalGeneral['totalFonctionnement'] += totalFonctionnement;
 
     // Investissement
     let totalInvestissement = 0;
     (demande.rubriquesInvestissement || []).forEach((r: any) => {
       const montant = Number(r.montantDelegue) || 0;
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
    region: 'الإجمالي العام', province: '', projet: '', typeCentre: '', typeEngagement: '',etatAvancement:'',referenceConvention:'',situationImmobiliere:'',adresse:'',zone:'',decision:'',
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
