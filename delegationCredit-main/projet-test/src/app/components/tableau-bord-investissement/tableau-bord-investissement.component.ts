import { Component, OnInit } from '@angular/core';
import { DemandeService } from 'src/app/services/demande.service';
import { TableauBordInvestissementService } from 'src/app/services/tableau-bord-investissement.service';
import * as ExcelJS from 'exceljs';
import * as FileSaver from 'file-saver';

// 🔹 TYPES POUR LE TABLEAU PIVOT
type PivotValues = Record<string, number>;

interface PivotRow {
  region: string;
  source: string | null;
  values: PivotValues;
  total: number;
}
// Interface pour le tableau combiné
interface PivotRowAvecTaux {
  region: string;
  source: string | null;
  totalDC: number;
  totalEngagement: number;
  tauxEngagement: string;
}
interface PivotParSource {
  source: string;
  totalDC: number;
  totalEngagement: number;
  tauxEngagement: string;
}
@Component({
  selector: 'app-tableau-bord-investissement',
  templateUrl: './tableau-bord-investissement.component.html',
  styleUrls: ['./tableau-bord-investissement.component.css']
})
export class TableauBordInvestissementComponent implements OnInit{
pivotTable: PivotRow[] = [];
rubriques: string[] = [];
selectedYear!: string;
pivotTableEngagement: PivotRow[] = [];
pivotTableAvecTaux: PivotRowAvecTaux[] = [];
pivotParSource: PivotParSource[] = [];
totalGeneral: PivotParSource | null = null;
  constructor(
    private tableauBordInvestissementService: TableauBordInvestissementService,
    private demandeService: DemandeService
  ) {}

  ngOnInit(): void {
  this.selectedYear = new Date().getFullYear().toString();
  this.loadData();
  }

loadData() {
  this.demandeService.getAll().subscribe(demandes => {

    const demandesAnnee = demandes.filter(
      d => d.annee?.trim() === this.selectedYear.toString()
    );
    //console.log('Demandes pour l’année', this.selectedYear, demandesAnnee);
    // Tableau montant délégué
    const { map, rubriques } = this.tableauBordInvestissementService.buildPivot(demandesAnnee);
    this.rubriques = rubriques;
    this.buildRows(map);
     //console.log('Pivot table montant délégué:', this.pivotTable);
    // Tableau engagement financière
    const { map: mapEngagement } = this.tableauBordInvestissementService.buildPivotEngagement(demandesAnnee);
    this.buildRowsEngagement(mapEngagement);
    //console.log('Pivot table engagement financière:', this.pivotTableEngagement);
    this.buildPivotAvecTaux();
    this.buildPivotParSource(); 
  });

}


  buildRows(map: any) {

    this.pivotTable = [];

    Object.keys(map).forEach(region => {

let totalRegion: PivotRow = {
  region,
  source: null,
  values: {},
  total: 0
};


      Object.keys(map[region]).forEach(source => {

let row: PivotRow = {
  region,
  source,
  values: {},
  total: 0
};

this.rubriques.forEach(r => {

  const v = map[region][source][r] || 0;

  row.values[r] = v;
  row.total += v;

  totalRegion.values[r] =
    (totalRegion.values[r] || 0) + v;
});


        totalRegion.total += row.total;
        this.pivotTable.push(row);
      });

      this.pivotTable.push(totalRegion);
    });
  }


  buildRowsEngagement(map: any) {
  this.pivotTableEngagement = [];

  Object.keys(map).forEach(region => {
    let totalRegion: PivotRow = {
      region,
      source: null,
      values: {},
      total: 0
    };

    Object.keys(map[region]).forEach(source => {
      let row: PivotRow = {
        region,
        source,
        values: {},
        total: 0
      };

      this.rubriques.forEach(r => {
        const v = map[region][source][r] || 0;
        row.values[r] = v;
        row.total += v;

        totalRegion.values[r] = (totalRegion.values[r] || 0) + v;
      });

      totalRegion.total += row.total;
      this.pivotTableEngagement.push(row);
    });

    this.pivotTableEngagement.push(totalRegion);
  });
}

buildPivotAvecTaux() {
  this.pivotTableAvecTaux = [];

  const regions = Array.from(new Set([
    ...this.pivotTable.map(r => r.region),
    ...this.pivotTableEngagement.map(r => r.region)
  ]));

  regions.forEach(region => {
    const sources = Array.from(new Set([
      ...this.pivotTable.filter(r => r.region === region && r.source).map(r => r.source!),
      ...this.pivotTableEngagement.filter(r => r.region === region && r.source).map(r => r.source!)
    ]));

    // Lignes par source
    sources.forEach(source => {
      const rowDC = this.pivotTable.find(r => r.region === region && r.source === source);
      const rowEng = this.pivotTableEngagement.find(r => r.region === region && r.source === source);

      const totalDC = rowDC ? rowDC.total : 0;
      const totalEngagement = rowEng ? rowEng.total : 0;
      const tauxEngagement = totalDC > 0 ? ((totalEngagement / totalDC) * 100).toFixed(0) + '%' : '0%';

      this.pivotTableAvecTaux.push({
        region,
        source,
        totalDC,
        totalEngagement,
        tauxEngagement
      });
    });

    // Ligne total par région (ignorer les lignes total déjà existantes)
    const totalDCRegion = this.pivotTable
      .filter(r => r.region === region && r.source)
      .reduce((acc, r) => acc + r.total, 0);
    const totalEngRegion = this.pivotTableEngagement
      .filter(r => r.region === region && r.source)
      .reduce((acc, r) => acc + r.total, 0);
    const tauxRegion = totalDCRegion > 0 ? ((totalEngRegion / totalDCRegion) * 100).toFixed(0) + '%' : '0%';

    this.pivotTableAvecTaux.push({
      region,
      source: null, // ligne total
      totalDC: totalDCRegion,
      totalEngagement: totalEngRegion,
      tauxEngagement: tauxRegion
    });
  });
}

buildPivotParSource() {
  const sources = Array.from(new Set([
    ...this.pivotTable.filter(r => r.source).map(r => r.source!),
    ...this.pivotTableEngagement.filter(r => r.source).map(r => r.source!)
  ]));

  this.pivotParSource = sources.map(source => {
    const totalDC = this.pivotTable
      .filter(r => r.source === source)
      .reduce((acc, r) => acc + r.total, 0);
    const totalEngagement = this.pivotTableEngagement
      .filter(r => r.source === source)
      .reduce((acc, r) => acc + r.total, 0);
    const tauxEngagement = totalDC > 0 ? ((totalEngagement / totalDC) * 100).toFixed(0) + '%' : '0%';

    return { source, totalDC, totalEngagement, tauxEngagement };
  });

  // Calcul total général
  const totalDCGeneral = this.pivotParSource.reduce((acc, r) => acc + r.totalDC, 0);
  const totalEngagementGeneral = this.pivotParSource.reduce((acc, r) => acc + r.totalEngagement, 0);
  const tauxGeneral = totalDCGeneral > 0 ? ((totalEngagementGeneral / totalDCGeneral) * 100).toFixed(0) + '%' : '0%';

  this.totalGeneral = {
    source: 'Total général',
    totalDC: totalDCGeneral,
    totalEngagement: totalEngagementGeneral,
    tauxEngagement: tauxGeneral
  };
}
saveExcel(workbook: any, fileName: string): void {
  workbook.xlsx.writeBuffer().then((buffer: ArrayBuffer) => {
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    FileSaver.saveAs(blob, `${fileName}.xlsx`);
  });
}

exportExcelComplet(): void {
  const workbook = new ExcelJS.Workbook();

  this.addFeuilleDelegations(workbook);
  this.addFeuilleEngagements(workbook);
  this.addFeuilleTableauCombine(workbook);
  this.addFeuilleGlobalParSource(workbook);

  this.saveExcel(workbook, `Tableau_Bord_Investissement_${this.selectedYear}`);
}

// ===============================
// ===== FEUILLE DELEGATIONS =====
// ===============================
addFeuilleDelegations(workbook: any): void {
  const ws = workbook.addWorksheet('Délégations de crédit');

  // Entêtes dynamiques
  const headers = ['Étiquettes de lignes', ...this.rubriques, 'Somme de total DC'];
  ws.addRow(headers);
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).alignment = { horizontal: 'center' };

  // Ajouter les données
  this.pivotTable.forEach(row => {
    const line: any[] = [];
    line.push(row.source ? '  ' + row.source : row.region);
    this.rubriques.forEach(r => line.push(row.values[r] ?? 0));
    line.push(row.total);
    ws.addRow(line);
  });

  // Ligne Total Général : somme des lignes totales par région (source === null)
  const totalGeneralLine: any[] = ['Total général'];
  this.rubriques.forEach(r => {
    const totalRubrique = this.pivotTable
      .filter(row => !row.source) // lignes totales régionales uniquement
      .reduce((acc, row) => acc + (row.values[r] ?? 0), 0);
    totalGeneralLine.push(totalRubrique);
  });

  const totalDCGeneral = this.pivotTable
    .filter(row => !row.source)
    .reduce((acc, row) => acc + row.total, 0);

  totalGeneralLine.push(totalDCGeneral);
  const totalRow = ws.addRow(totalGeneralLine);

  // Mise en gras et fond gris
  totalRow.font = { bold: true };
  totalRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFEFEF' } };

  // Ajuster largeur colonnes
  ws.columns.forEach((c: any, i: number) => {
    c.width = i === 0 ? 32 : 18;
    if (i > 0) c.numFmt = '#,##0.00';
  });

  // Gras lignes totales régionales
  this.pivotTable.forEach((row, index) => {
    if (!row.source) {
      const excelRow = ws.getRow(index + 2);
      excelRow.font = { bold: true };
      excelRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFEFEF' } };
    }
  });
}



// ===============================
// ===== FEUILLE ENGAGEMENTS =====
// ===============================
addFeuilleEngagements(workbook: any): void {
  const ws = workbook.addWorksheet('Engagements');

  // Entêtes dynamiques
  const headers = ['Étiquettes de lignes', ...this.rubriques, 'Somme de total engagement'];
  ws.addRow(headers);
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).alignment = { horizontal: 'center' };

  // Ajouter les données
  this.pivotTableEngagement.forEach(row => {
    const line: any[] = [];
    line.push(row.source ? '  ' + row.source : row.region);
    this.rubriques.forEach(r => line.push(row.values[r] ?? 0));
    line.push(row.total);
    ws.addRow(line);
  });

  // Ligne Total Général : somme des lignes totales par région (source === null)
  const totalGeneralLine: any[] = ['Total général'];
  this.rubriques.forEach(r => {
    const totalRubrique = this.pivotTableEngagement
      .filter(row => !row.source)
      .reduce((acc, row) => acc + (row.values[r] ?? 0), 0);
    totalGeneralLine.push(totalRubrique);
  });

  const totalEngGeneral = this.pivotTableEngagement
    .filter(row => !row.source)
    .reduce((acc, row) => acc + row.total, 0);

  totalGeneralLine.push(totalEngGeneral);
  const totalRow = ws.addRow(totalGeneralLine);

  // Mise en gras et fond gris
  totalRow.font = { bold: true };
  totalRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFEFEF' } };

  // Ajuster largeur colonnes
  ws.columns.forEach((c: any, i: number) => {
    c.width = i === 0 ? 32 : 18;
    if (i > 0) c.numFmt = '#,##0.00';
  });

  // Gras lignes totales régionales
  this.pivotTableEngagement.forEach((row, index) => {
    if (!row.source) {
      const excelRow = ws.getRow(index + 2);
      excelRow.font = { bold: true };
      excelRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFEFEF' } };
    }
  });
}


// ======================================
// ===== FEUILLE TABLEAU COMBINE =====
// ======================================
addFeuilleTableauCombine(workbook: any): void {
  const ws = workbook.addWorksheet('Combiné_DC_Engagement');

  ws.addRow([
    'Région',
    'Source',
    'Délégations de crédit',
    'Engagements',
    'Taux d’engagement'
  ]);

  ws.getRow(1).font = { bold: true };

  this.pivotTableAvecTaux.forEach(r => {
    ws.addRow([
      r.region,
      r.source ?? 'TOTAL',
      r.totalDC,
      r.totalEngagement,
      r.tauxEngagement
    ]);
  });

  ws.columns = [
    { width: 25 },
    { width: 20 },
    { width: 22 },
    { width: 22 },
    { width: 20 }
  ];

  ws.getColumn(3).numFmt = '#,##0.00';
  ws.getColumn(4).numFmt = '#,##0.00';
}


// ======================================
// ===== FEUILLE GLOBAL PAR SOURCE =====
// ======================================
addFeuilleGlobalParSource(workbook: any): void {
  const ws = workbook.addWorksheet('Global par source');

  ws.addRow([
    'Source',
    'Délégations de crédit',
    'Engagements',
    'Taux d’engagement'
  ]);

  ws.getRow(1).font = { bold: true };

  this.pivotParSource.forEach(r => {
    ws.addRow([
      r.source,
      r.totalDC,
      r.totalEngagement,
      r.tauxEngagement
    ]);
  });

  if (this.totalGeneral) {
    const totalRow = ws.addRow([
      this.totalGeneral.source,
      this.totalGeneral.totalDC,
      this.totalGeneral.totalEngagement,
      this.totalGeneral.tauxEngagement
    ]);
    totalRow.font = { bold: true };
  }

  ws.columns = [
    { width: 25 },
    { width: 22 },
    { width: 22 },
    { width: 20 }
  ];

  ws.getColumn(2).numFmt = '#,##0.00';
  ws.getColumn(3).numFmt = '#,##0.00';
}



}