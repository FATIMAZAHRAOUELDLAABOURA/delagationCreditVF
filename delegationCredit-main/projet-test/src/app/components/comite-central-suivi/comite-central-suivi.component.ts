import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatSidenav } from '@angular/material/sidenav';
import { MatTableDataSource } from '@angular/material/table';
import { Demande } from 'src/app/models/demande.model';
import { DemandeService } from 'src/app/services/demande.service';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
@Component({
  selector: 'app-comite-central-suivi',
  templateUrl: './comite-central-suivi.component.html',
  styleUrls: ['./comite-central-suivi.component.css']
})
export class ComiteCentralSuiviComponent {
  dataSource = new MatTableDataSource<Demande>();
  displayedColumns = ['idDemande','annee', 'region', 'province', 'projet', 'typeCentre','typeEngagement','commentaire','actions'];
  searchForm!: FormGroup;

  @ViewChild('detailsSidenav') detailsSidenav!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  userRole: string = '';
  selectedSuivi: any = null;

  constructor(
    private demandeService: DemandeService,
    private cd: ChangeDetectorRef,
    private fb: FormBuilder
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

loadDemandes(): void {
  this.demandeService.getAll().subscribe({
    next: (demandes: Demande[]) => {
      let filteredData: Demande[];

      if (this.userRole === 'CENTRALE') {
        // CENTRALE voit tout sauf BROUILLON
        filteredData = demandes.filter(d => d.etat !== 'BROUILLON');
      } else {
        filteredData = demandes;
      }

      // Maintenant on filtre uniquement les projets validés pour la vue suivi
      const projetsValides = filteredData.filter(d => d.decision === 'VALIDEE');

      // On met à jour le datasource
      this.dataSource = new MatTableDataSource<Demande>(projetsValides);

      if (this.paginator) {
        this.dataSource.paginator = this.paginator;
      }
    },
    error: (err) => {
      console.error('Erreur lors du chargement des demandes', err);
    }
  });
}


  openDetails(d: Demande) {
    this.selectedSuivi = {
      ...d,
      rubriquesFonctionnement: d.rubriques?.filter(r => r.typeRubrique === 'FONCTIONNEMENT') || [],
      rubriquesInvestissement: d.rubriques?.filter(r => r.typeRubrique === 'INVESTISSEMENT') || []
    };

    console.log("FONCTIONNEMENT :", this.selectedSuivi.rubriquesFonctionnement);
    console.log("INVESTISSEMENT :", this.selectedSuivi.rubriquesInvestissement);

    this.cd.detectChanges();
    this.detailsSidenav.open();
  }

  closeDetails() {
    this.detailsSidenav.close();
  }

/*generateExcel() {
  const demandes = this.dataSource.data; // données affichées

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Projets');

 // ====== Colonnes principales (5 colonnes fixes + 2 colonnes total) ======
  const mainCols = [
    { header: 'الجهة', key: 'region', width: 20 },
    { header: 'الإقليم', key: 'province', width: 20 },
    { header: 'المشروع', key: 'projet', width: 30 },
    { header: 'نوع المركز', key: 'typeCentre', width: 30 },
    { header: 'نوع الالتزام', key: 'typeEngagement', width: 20 },
     // 🆕 nouvelles colonnes pour les totaux
    { header: 'إجمالي المفوض للاستثمار', key: 'totalInvest', width: 22 },
    { header: 'إجمالي المفوض للتسيير', key: 'totalFonct', width: 22 }
    ];
    

  // ====== Préparer la liste des rubriques et leur clé unique ======
  const sanitizeKey = (name: string) => name.replace(/\s+/g, '_').replace(/[^\w]/g, '');
  const allRubriques: string[] = [];
  const keyMap: Record<string, string> = {}; // nomRubrique -> clé unique

  demandes.forEach(d => {
    d.rubriques?.forEach(r => {
      const name = r.nomRubrique ?? 'rubrique';
      if (!allRubriques.includes(name)) {
        allRubriques.push(name);
        // générer une clé unique
        let base = sanitizeKey(name) || 'rub';
        let k = base;
        let i = 1;
        while (Object.values(keyMap).includes(k)) {
          k = `${base}_${i++}`;
        }
        keyMap[name] = k;
      }
    });
  });

  // ====== Construire la définition complète des colonnes (main + 3 colonnes par rubrique) ======
  const columnsDef: { header: string; key: string; width?: number }[] = [];
  // main
  mainCols.forEach(c => columnsDef.push({ header: c.header, key: c.key, width: c.width }));

  // pour chaque rubrique on ajoute 3 colonnes (ordre: Réf Marché, الالتزام المالي, المبلغ المفوض)
  allRubriques.forEach(name => {
    const k = keyMap[name];
    columnsDef.push(
      { header: `${name} - مرجع الصفقة`, key: `${k}_ref`, width: 18 },
      { header: `${name} - الالتزام المالي`, key: `${k}_engagement`, width: 18 },
      { header: `${name} - المبلغ المفوض`, key: `${k}_montant`, width: 18 }
    );
  });

  worksheet.columns = columnsDef;

  // ====== Construire l'entête en deux lignes ======
  // Ligne 1 : main headers (fusionner chaque main col sur 2 lignes), et pour chaque rubrique mettre son nom fusionné sur 3 colonnes
  // Ligne 2 : sous-en-têtes (مرجع الصفقة, الالتزام المالي, المبلغ المفوض) pour chaque rubrique

  // 1) Fusionner et écrire les en-têtes "main" (col 1..3) sur 2 lignes
  for (let ci = 1; ci <= mainCols.length; ci++) {
    const start = ci;
    worksheet.mergeCells(1, start, 2, start); // fusion ligne1->ligne2 pour les colonnes principales
    const cell = worksheet.getCell(1, start);
    cell.value = mainCols[ci - 1].header;
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.font = { bold: true };
  }

  // 2) Pour les rubriques, écrire le nom fusionné sur 3 colonnes dans la ligne 1 et écrire les 3 sous-en-têtes en ligne 2
  let colIndex = mainCols.length + 1;
  allRubriques.forEach(name => {
    const start = colIndex;
    const end = start + 2; // 3 colonnes par rubrique
    // fusionner la 1ère ligne de start à end
    worksheet.mergeCells(1, start, 1, end);
    worksheet.getCell(1, start).value = name;
    worksheet.getCell(1, start).alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getCell(1, start).font = { bold: true };
    // sous-en-têtes (ligne 2)
    worksheet.getCell(2, start).value = 'مرجع الصفقة';
    worksheet.getCell(2, start + 1).value = 'الالتزام المالي';
    worksheet.getCell(2, start + 2).value = 'المبلغ المفوض';
    // align et bold pour ligne2
    [start, start + 1, start + 2].forEach(ci => {
      const c = worksheet.getCell(2, ci);
      c.alignment = { vertical: 'middle', horizontal: 'center' };
      c.font = { bold: true };
    });
    colIndex = end + 1;
  });

  // Ajuster hauteur des 2 premières lignes pour lisibilité
  worksheet.getRow(1).height = 22;
  worksheet.getRow(2).height = 20;

  // Style fond jaune pour les 2 premières lignes (en-têtes)
  [1, 2].forEach(rn => {
    worksheet.getRow(rn).eachCell((cell: any) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF00' } };
      cell.border = {
        top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }
      };
    });
  });

  // ====== Insérer les données projets à partir de la ligne 3 ======
demandes.forEach(demande => {

  const rowValues: (string | number)[] = [];

  // ====== Colonnes principales ======
  rowValues.push(demande.region ?? '');
  rowValues.push(demande.province ?? '');
  rowValues.push(demande.projet ?? '');
  rowValues.push(demande.typeCentre ?? '');
  rowValues.push(demande.typeEngagement ?? '');

  // ====== 🆕 Calcul total Investissement & Fonctionnement ======
  let totalInvest = 0;
  let totalFonct = 0;

  (demande.rubriques || []).forEach((r: any) => {
    const montant = Number(r.montantDelegue) || 0;

    if (r.typeRubrique === 'INVESTISSEMENT') {
      totalInvest += montant;
    }

    if (r.typeRubrique === 'FONCTIONNEMENT') {
      totalFonct += montant;
    }
  });

  // Ajouter les 2 totaux aux colonnes principales
  rowValues.push(totalInvest);
  rowValues.push(totalFonct);

  // ====== Colonnes des rubriques dynamiques ======
  allRubriques.forEach(name => {
    const r = (demande.rubriques || []).find((x: any) => x.nomRubrique === name);

    const ref = r?.refMarche != null ? r.refMarche.toString() : '';
    const engagement = r?.engagementFinancier ?? '';
    const montant = r?.montantDelegue ?? '';

    rowValues.push(ref);
    rowValues.push(engagement);
    rowValues.push(montant);
  });

  worksheet.addRow(rowValues);
});


  // Optionnel : geler les 2 premières lignes et premières 3 colonnes
  worksheet.views = [{ state: 'frozen', xSplit: 5, ySplit: 2 }];

// Ajuster alignement pour toutes les cellules de données (à partir de la ligne 3)
worksheet.eachRow({ includeEmpty: false }, (row: any, idx: number) => {
  if (idx >= 3) {
    row.eachCell((cell: any) => {
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });
  }
});

// ====== Génération du fichier ======
workbook.xlsx.writeBuffer()
  .then((buffer: ArrayBuffer) => {
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    saveAs(blob, 'Rapport_Projets.xlsx');
  })
  .catch((err: any) => {
    console.error('Erreur génération Excel:', err);
  });
}
*/

generateExcel() {
  const demandes = this.dataSource.data;

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Projets");

  // ====================== Colonnes principales ======================
  const mainCols = [
    { header: "السنة", key: "region", width: 20 },
    { header: "الجهة", key: "annee", width: 20 },
    { header: "الإقليم", key: "province", width: 20 },
    { header: "المشروع", key: "projet", width: 30 },
    { header: "نوع المركز", key: "typeCentre", width: 30 },
    { header: "نوع الالتزام", key: "typeEngagement", width: 20 },
    { header: "مرجع الطلب", key: "dateCreation", width: 20 },
    { header: "تاريخ تفويض الاعتماد", key: "dateDelegation", width: 20 },
    { header: "نوع الميزانية", key: "typeBudgetGlobal", width: 20 },
    { header: "تاريخ بداية الأشغال", key: "dateDebutTravaux", width: 20 },
    { header: "تاريخ نهاية الأشغال", key: "dateFinTravaux", width: 20 },
    
  ];

  // ====== Préparer liste rubriques + clé unique ======
  const sanitizeKey = (name: string) =>
    name.replace(/\s+/g, "_").replace(/[^\w]/g, "");

  const allRubriques: string[] = [];
  const keyMap: Record<string, string> = {};

  demandes.forEach((d) => {
    d.rubriques?.forEach((r) => {
      const name = r.nomRubrique ?? "rubrique";
      if (!allRubriques.includes(name)) {
        allRubriques.push(name);

        let base = sanitizeKey(name) || "rub";
        let k = base;
        let i = 1;
        while (Object.values(keyMap).includes(k)) {
          k = `${base}_${i++}`;
        }
        keyMap[name] = k;
      }
    });
  });

  // ================= Séparer investissement / fonctionnement =================
  const investRubriques = allRubriques.filter((n) =>
    demandes.some((d) =>
      d.rubriques?.some(
        (r) => r.nomRubrique === n && r.typeRubrique === "INVESTISSEMENT"
      )
    )
  );

  const fonctRubriques = allRubriques.filter((n) =>
    demandes.some((d) =>
      d.rubriques?.some(
        (r) => r.nomRubrique === n && r.typeRubrique === "FONCTIONNEMENT"
      )
    )
  );

  // ================= Construire colonnes =================
  const columnsDef: any[] = [];

  // Colonnes principales
  columnsDef.push(...mainCols);

  // ---- Investissement ----
  investRubriques.forEach((name) => {
    const k = keyMap[name];
    columnsDef.push(
      { header: `${name} - المبلغ المفوض`, key: `${k}_montant`, width: 18 },
      { header: `${name} - مرجع الصفقة`, key: `${k}_ref`, width: 18 },
      { header: `${name} - الالتزام المالي`, key: `${k}_engagement`, width: 18 }
    );
  });

  // Totaux investissement
  columnsDef.push(
    { header: "إجمالي المفوض للاستثمار", key: "totalInvest", width: 22 },
    { header: "إجمالي الالتزام المالي للاستثمار", key: "totalEngInvest", width: 25 }
  );

  // ---- Fonctionnement ----
  fonctRubriques.forEach((name) => {
    const k = keyMap[name];
    columnsDef.push(
      { header: `${name} - المبلغ المفوض`, key: `${k}_montant`, width: 18 },
      { header: `${name} - مرجع الصفقة`, key: `${k}_ref`, width: 18 },
      { header: `${name} - الالتزام المالي`, key: `${k}_engagement`, width: 18 }
    );
  });

  // Totaux fonctionnement
  columnsDef.push(
    { header: "إجمالي المفوض للتسيير", key: "totalFonct", width: 22 },
    { header: "إجمالي الالتزام المالي للتسيير", key: "totalEngFonct", width: 25 }
  );

  // ---- Colonnes finales (totaux globaux) ----
  columnsDef.push(
    { header: "مجموع التفويضات", key: "totalDelegue", width: 22 },
    { header: "مجموع الالتزامات", key: "totalEngagements", width: 22 }
  );

  worksheet.columns = columnsDef;

  // ================= Entêtes fusionnées =================
  let colIndex = 1;

  // Colonnes principales
  mainCols.forEach((c) => {
    worksheet.mergeCells(1, colIndex, 2, colIndex);
    const cell = worksheet.getCell(1, colIndex);
    cell.value = c.header;
    cell.font = { bold: true };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    colIndex++;
  });

  const buildRubriqueHeader = (names: string[]) => {
    names.forEach((name) => {
      const start = colIndex;
      const end = start + 2;

      worksheet.mergeCells(1, start, 1, end);
      worksheet.getCell(1, start).value = name;
      worksheet.getCell(1, start).font = { bold: true };
      worksheet.getCell(1, start).alignment = { horizontal: "center", vertical: "middle" };

      worksheet.getCell(2, start).value = "المبلغ المفوض";
      worksheet.getCell(2, start + 1).value = "مرجع الصفقة";
      worksheet.getCell(2, start + 2).value = "الالتزام المالي";

      [start, start + 1, start + 2].forEach((c) => {
        worksheet.getCell(2, c).font = { bold: true };
        worksheet.getCell(2, c).alignment = { horizontal: "center", vertical: "middle" };
      });

      colIndex = end + 1;
    });
  };

  // ---- En-têtes investissement ----
  buildRubriqueHeader(investRubriques);

  // Totaux investissement
  ["إجمالي المفوض للاستثمار", "إجمالي الالتزام المالي للاستثمار"].forEach((header) => {
    worksheet.mergeCells(1, colIndex, 2, colIndex);
    const cell = worksheet.getCell(1, colIndex);
    cell.value = header;
    cell.font = { bold: true };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    colIndex++;
  });

  // ---- En-têtes fonctionnement ----
  buildRubriqueHeader(fonctRubriques);

  // Totaux fonctionnement
  ["إجمالي المفوض للتسيير", "إجمالي الالتزام المالي للتسيير"].forEach((header) => {
    worksheet.mergeCells(1, colIndex, 2, colIndex);
    const cell = worksheet.getCell(1, colIndex);
    cell.value = header;
    cell.font = { bold: true };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    colIndex++;
  });

  // ---- Colonnes finales ----
  ["مجموع التفويضات", "مجموع الالتزامات"].forEach((header) => {
    worksheet.mergeCells(1, colIndex, 2, colIndex);
    const cell = worksheet.getCell(1, colIndex);
    cell.value = header;
    cell.font = { bold: true };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    colIndex++;
  });

  // ================= Données =================
  demandes.forEach((d) => {
    const row: any[] = [];

    row.push(
      d.annee ?? "",
      d.region ?? "",
      d.province ?? "",
      d.projet ?? "",
      d.typeCentre ?? "",
      d.typeEngagement ?? "",
      d.dateCreation?? "",
      d.dateDelegation?? "",
      d.typeBudgetGlobal?? "",
      d.dateDebutTravaux?? "",
      d.dateFinTravaux?? ""

    );

    let totalInvest = 0;
    let totalFonct = 0;
    let totalEngInvest = 0;
    let totalEngFonct = 0;

    d.rubriques?.forEach((r: any) => {
      const m = Number(r.montantDelegue) || 0;
      const e = Number(r.engagementFinancier) || 0;

      if (r.typeRubrique === "INVESTISSEMENT") {
        totalInvest += m;
        totalEngInvest += e;
      } else if (r.typeRubrique === "FONCTIONNEMENT") {
        totalFonct += m;
        totalEngFonct += e;
      }
    });

    // Investissement rubriques
    investRubriques.forEach((name) => {
      const r = d.rubriques?.find((x) => x.nomRubrique === name);
      row.push(r?.montantDelegue ?? "", r?.refMarche ?? "", r?.engagementFinancier ?? "");
    });

    // Totaux investissement
    row.push(totalInvest, totalEngInvest);

    // Fonctionnement rubriques
    fonctRubriques.forEach((name) => {
      const r = d.rubriques?.find((x) => x.nomRubrique === name);
      row.push(r?.montantDelegue ?? "", r?.refMarche ?? "", r?.engagementFinancier ?? "");
    });

    // Totaux fonctionnement
    row.push(totalFonct, totalEngFonct);

    // Totaux globaux
    const totalDelegue = totalInvest + totalFonct;
    const totalEngagements = totalEngInvest + totalEngFonct;
    row.push(totalDelegue, totalEngagements);

    worksheet.addRow(row);
  });

  // ================= Alignement =================
  worksheet.eachRow({ includeEmpty: false }, (row: any, idx: number) => {
    row.eachCell((cell: any) => {
      cell.alignment = { horizontal: "center", vertical: "middle" };
    });
  });

  // ===== Appliquer une hauteur uniforme et style entête =====
  worksheet.eachRow((row: any) => {
    row.height = 22;
  });

  [1, 2].forEach(rn => {
    worksheet.getRow(rn).eachCell((cell: any) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF00' } };
      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
    });
  });

  // ================= Export =================
  workbook.xlsx.writeBuffer().then((buffer: ArrayBuffer) => {
    saveAs(
      new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      "Rapport_Projets.xlsx"
    );
  });
}

generateExcelDecisionPropose() {

  const demandes = this.dataSource.data;

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("القرارات والمبالغ المقترحة");

  // ====================== Colonnes principales ======================
  const mainCols = [
    { header: "السنة", key: "annee", width: 15 },
    { header: "الجهة", key: "region", width: 20 },
    { header: "الإقليم", key: "province", width: 20 },
    { header: "المشروع", key: "projet", width: 30 },
    { header: "نوع المركز", key: "typeCentre", width: 25 },
    { header: "نوع الالتزام", key: "typeEngagement", width: 20 },
    { header: "مرجع الطلب", key: "dateCreation", width: 20 },
    { header: "تاريخ تفويض الاعتماد", key: "dateDelegation", width: 20 },
    { header: "نوع الميزانية", key: "typeBudgetGlobal", width: 20 },
    { header: "تاريخ بداية الأشغال", key: "dateDebutTravaux", width: 20 },
    { header: "تاريخ نهاية الأشغال", key: "dateFinTravaux", width: 20 },
    { header: 'القرار', key: 'decision', width: 15 },

  ];

  // ====================== Préparer rubriques ======================
  const sanitizeKey = (name: string) =>
    name.replace(/\s+/g, "_").replace(/[^\w]/g, "");

  const rubriques: string[] = [];
  const keyMap: Record<string, string> = {};

  demandes.forEach(d => {
    d.rubriques?.forEach(r => {
      const name = r.nomRubrique ?? "Rubrique";
      if (!rubriques.includes(name)) {
        rubriques.push(name);
        keyMap[name] = sanitizeKey(name);
      }
    });
  });

  // ====================== Colonnes Excel ======================
  const columnsDef: any[] = [];

  // Colonnes principales
  columnsDef.push(...mainCols);

  // Colonnes par rubrique (القرار | المبلغ المقترح)
  rubriques.forEach(name => {
    const k = keyMap[name];
    columnsDef.push(
      { header: `${name} - القرار`, key: `${k}_decision`, width: 15 },
      { header: `${name} - المبلغ المقترح`, key: `${k}_montant`, width: 18 }
    );
  });

  worksheet.columns = columnsDef;

  // ====================== En-têtes fusionnés ======================
  let colIndex = 1;

  // En-têtes colonnes principales
  mainCols.forEach(col => {
    worksheet.mergeCells(1, colIndex, 2, colIndex);
    const cell = worksheet.getCell(1, colIndex);
    cell.value = col.header;
    cell.font = { bold: true };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    colIndex++;
  });

  // En-têtes rubriques
  rubriques.forEach(name => {
    const start = colIndex;
    const end = start + 1;

    worksheet.mergeCells(1, start, 1, end);
    worksheet.getCell(1, start).value = name;
    worksheet.getCell(1, start).font = { bold: true };
    worksheet.getCell(1, start).alignment = { horizontal: "center", vertical: "middle" };

    worksheet.getCell(2, start).value = "القرار";
    worksheet.getCell(2, start + 1).value = "المبلغ المقترح";

    [start, start + 1].forEach(c => {
      worksheet.getCell(2, c).font = { bold: true };
      worksheet.getCell(2, c).alignment = { horizontal: "center", vertical: "middle" };
    });

    colIndex += 2;
  });

  // ====================== Données ======================
  demandes.forEach(d => {
    const row: any[] = [];

    // Colonnes principales
    row.push(
      d.annee ?? "",
      d.region ?? "",
      d.province ?? "",
      d.projet ?? "",
      d.typeCentre ?? "",
      d.typeEngagement ?? "",
      d.dateCreation ?? "",
      d.dateDelegation ?? "",
      d.typeBudgetGlobal ?? "",
      d.dateDebutTravaux ?? "",
      d.dateFinTravaux ?? "",
      d.decision ?? ""

    );

    // Rubriques
    rubriques.forEach(name => {
      const r = d.rubriques?.find(x => x.nomRubrique === name);
      row.push(
        r?.decision ?? "",
        r?.montantPropose ?? ""
      );
    });

    worksheet.addRow(row);
  });

  // ====================== Style ======================
  worksheet.eachRow((row:any) => {
    row.height = 22;
    row.eachCell((cell:any) => {
      cell.alignment = { horizontal: "center", vertical: "middle" };
    });
  });

  [1, 2].forEach(rn => {
    worksheet.getRow(rn).eachCell((cell:any) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "E2EFDA" }
      };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" }
      };
    });
  });

  // ====================== Export ======================
  workbook.xlsx.writeBuffer().then((buffer: ArrayBuffer) => {
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      }),
      "Decisions_Montants_Proposes.xlsx"
    );
  });
}






}
