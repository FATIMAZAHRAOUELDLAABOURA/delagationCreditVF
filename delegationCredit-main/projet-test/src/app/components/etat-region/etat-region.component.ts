import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Demande } from 'src/app/models/demande.model';
import { DemandeService } from 'src/app/services/demande.service';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, Table, TableRow, TableCell, WidthType, AlignmentType, TextRun, Header, ImageRun, HeightRule, Footer } from "docx";

@Component({
  selector: 'app-etat-region',
  templateUrl: './etat-region.component.html',
  styleUrls: ['./etat-region.component.css']
})
export class EtatRegionComponent implements OnInit {

  years: number[] = [2023, 2024, 2025, 2026];
  regionlist: string[] = [];
  selectedYear!: string;
  selectedRegion!: string;

  etatRegion: any;

  totalDelegue = 0;
  totalInvestissement = 0;
  totalFonctionnement = 0;

  rowTotals: any = {};
  rowTotalsFonctionnement: any = {};
  rubriques: any[] = [];
  rubriquesByBudget: any = {};
  projetsByBudget: any = {};
  totauxParProjet: any = {};


  constructor(
    private http: HttpClient,
    private translate: TranslateService,
    private demandeService: DemandeService
  ) {}
logoData?: ArrayBuffer;
footerData?: ArrayBuffer;
  ngOnInit() {
    const keys = [
      'regions.tanger', 'regions.oriental', 'regions.fes', 'regions.rabat',
      'regions.benimellal', 'regions.casa', 'regions.marrakech', 'regions.draa',
      'regions.souss', 'regions.guelmim', 'regions.laayoune', 'regions.dakhla'
    ];
    this.translate.get(keys).subscribe(translations => {
      this.regionlist = keys.map(key => translations[key]);
    });

     // Charger le logo depuis les assets au démarrage
    fetch('assets/images/logo.png')
      .then(res => res.arrayBuffer())
      .then(buffer => this.logoData = buffer)
      .catch(err => console.error("Erreur chargement logo:", err));
      // Charger le logo depuis les assets au démarrage
    fetch('assets/images/footer.png')
      .then(res => res.arrayBuffer())
      .then(buffer => this.footerData = buffer)
      .catch(err => console.error("Erreur chargement footer:", err));
  }

  // ===== Chargement de l'état de la région =====
loadEtat() {
  if (!this.selectedYear || !this.selectedRegion) return;

  this.demandeService.getEtatRegion(this.selectedRegion, this.selectedYear).subscribe({
    next: (res) => {

      this.etatRegion = res;
      this.totalDelegue = res.totalDelegue ?? 0;
      this.totalInvestissement = res.investissement ?? 0;
      this.totalFonctionnement = res.fonctionnement ?? 0;

      const demandes = res.demandes ?? [];

      // =====================================================
      // 1️⃣ Création des rubriques PROPRES
      // =====================================================
      this.rubriques = demandes.flatMap((d: Demande) =>
  (d.rubriques ?? [])
    .filter(r =>
      (r.montantDelegue ?? 0) > 0 &&
      r.nomRubrique &&
      r.typeRubrique &&
      r.typeBudget
    )
    .map(r => ({
      ...r,
      projet: d.projet,
      typeBudget: (r.typeBudget ?? '').trim()
    }))
);


      // =====================================================
      // 2️⃣ Séparation INVESTISSEMENT / FONCTIONNEMENT
      // =====================================================
      const rubriquesInvestissement = this.rubriques
        .filter(r => r.typeRubrique === 'INVESTISSEMENT');

      const rubriquesFonctionnement = this.rubriques
        .filter(r => r.typeRubrique === 'FONCTIONNEMENT');

      // =====================================================
      // 3️⃣ TYPES DE BUDGET (SÉPARÉS)
      // =====================================================
      this.etatRegion.typeBudgets = Array.from(
        new Set(rubriquesInvestissement.map(r => r.typeBudget))
      );

      this.etatRegion.typeBudgetsFonctionnement = Array.from(
        new Set(rubriquesFonctionnement.map(r => r.typeBudget))
      );

      // =====================================================
      // 4️⃣ TABLEAU INVESTISSEMENT (SANS DOUBLONS)
      // =====================================================
      this.etatRegion.detailsInvestissement =
        this.groupByRubrique(
          rubriquesInvestissement,
          this.etatRegion.typeBudgets
        );

      this.rowTotals = {};
      this.etatRegion.typeBudgets.forEach((type: string) => {
        this.rowTotals[type] = this.etatRegion.detailsInvestissement
          .reduce((sum: number, row: any) => sum + row[type], 0);
      });

      this.etatRegion.investissementByType =
        this.etatRegion.typeBudgets.map((type: string) => ({
          typeBudget: type,
          montant: this.rowTotals[type]
        }));

      // =====================================================
      // 5️⃣ TABLEAU FONCTIONNEMENT (SANS DOUBLONS)
      // =====================================================
      this.etatRegion.detailsFonctionnement =
        this.groupByRubrique(
          rubriquesFonctionnement,
          this.etatRegion.typeBudgetsFonctionnement
        );

      this.rowTotalsFonctionnement = {};
      this.etatRegion.typeBudgetsFonctionnement.forEach((type: string) => {
        this.rowTotalsFonctionnement[type] =
          this.etatRegion.detailsFonctionnement
            .reduce((sum: number, row: any) => sum + row[type], 0);
      });

      this.etatRegion.fonctionnementByType =
        this.etatRegion.typeBudgetsFonctionnement.map((type: string) => ({
          typeBudget: type,
          montant: this.rowTotalsFonctionnement[type]
        }));

      // =====================================================
      // 6️⃣ PROJETS PAR TYPE BUDGET GLOBAL (INCHANGÉ)
      // =====================================================
      const projetsByGlobal: { [key: string]: string[] } = {};
      demandes.forEach((d: Demande) => {
        const typeGlobal = d.typeBudgetGlobal || "";
        const projet = d.projet;
        if (!projetsByGlobal[typeGlobal]) projetsByGlobal[typeGlobal] = [];
        if (projet && !projetsByGlobal[typeGlobal].includes(projet)) {
          projetsByGlobal[typeGlobal].push(projet);
        }
      });

      this.etatRegion.projetsByTypeBudgetGlobal =
        Object.keys(projetsByGlobal).map(type => ({
          typeBudgetGlobal: type,
          projets: projetsByGlobal[type]
        }));

// =====================================================
// 7️⃣ TABLEAUX PAR PROJET (REGROUPEMENT nomRubrique + projet)
// =====================================================
this.rubriquesByBudget = {};
this.projetsByBudget = {};

this.etatRegion.typeBudgets.forEach((typeBudget: string) => {

  // 1️⃣ Filtrer INVESTISSEMENT uniquement
  const rubs = rubriquesInvestissement.filter(r =>
    r.typeRubrique === 'INVESTISSEMENT' &&
    r.typeBudget === typeBudget &&
    r.nomRubrique &&
    r.projet
  );

  const map: any = {};
  const projetsSet = new Set<string>();

  // 2️⃣ Regroupement nomRubrique + projet
  rubs.forEach(r => {
    const rubriqueKey = r.nomRubrique!;

    if (!map[rubriqueKey]) {
      map[rubriqueKey] = {
        nomRubrique: r.nomRubrique,
        typeBudget: typeBudget,
        projetsMontant: {}
      };
    }

    projetsSet.add(r.projet!);

    map[rubriqueKey].projetsMontant[r.projet!] =
      (map[rubriqueKey].projetsMontant[r.projet!] || 0) +
      (r.montantDelegue || 0);
  });

  // 3️⃣ Résultat final
  this.rubriquesByBudget[typeBudget] = Object.values(map);
  this.projetsByBudget[typeBudget] = Array.from(projetsSet);
});
// =====================================================
// 8️⃣ TOTAUX PAR PROJET (SOMME DES COLONNES)
// =====================================================
this.totauxParProjet = {};

this.etatRegion.typeBudgets.forEach((typeBudget: string) => {

  const totals: any = {};

  // initialiser à 0
  this.projetsByBudget[typeBudget]?.forEach((projet: string) => {
    totals[projet] = 0;
  });

  // somme des colonnes
  this.rubriquesByBudget[typeBudget]?.forEach((rubrique: any) => {
    Object.keys(rubrique.projetsMontant || {}).forEach((projet: string) => {
      totals[projet] += rubrique.projetsMontant[projet] || 0;
    });
  });

  this.totauxParProjet[typeBudget] = totals;
});
 },
    error: (err) => {
      console.error('Erreur load etat', err);
      this.etatRegion = null;
      this.totalDelegue = 0;
      this.totalInvestissement = 0;
      this.totalFonctionnement = 0;
      this.rubriques = [];
      this.rubriquesByBudget = {};
      this.projetsByBudget = {};
    }
  });
}


groupByRubrique(rubriques: any[], columns: string[]) {
  const map: any = {};

  rubriques.forEach(r => {
    if (!map[r.nomRubrique]) {
      map[r.nomRubrique] = { label: r.nomRubrique };
      columns.forEach(col => map[r.nomRubrique][col] = 0);
    }
    map[r.nomRubrique][r.typeBudget] += r.montantDelegue || 0;
  });

  return Object.values(map);
}

  /*loadEtat() {
    if (!this.selectedYear || !this.selectedRegion) return;
    this.demandeService.getEtatRegion(this.selectedRegion, this.selectedYear).subscribe({
      next: (res) => {
        this.etatRegion = res;
        this.totalDelegue = res.totalDelegue ?? 0;
        this.totalInvestissement = res.investissement ?? 0;
        this.totalFonctionnement = res.fonctionnement ?? 0;

        const demandes = res.demandes ?? [];

        // ----------------------------
        // Créer rubriques avec projet
        // ----------------------------
        this.rubriques = demandes.flatMap((d: Demande) =>
          (d.rubriques ?? []).filter(r => (r.montantDelegue ?? 0) > 0 && r.typeBudget?.trim() !== '')
            .map(r => ({ ...r, projet: d.projet }))
        );

        // ----------------------------
        // Types de budget uniques
        // ----------------------------
        this.etatRegion.typeBudgets = Array.from(new Set(this.rubriques.map(r => r.typeBudget.trim())));

        // ----------------------------
        // Organiser rubriques et projets par typeBudget
        // ----------------------------
        this.rubriquesByBudget = {};
        this.projetsByBudget = {};

        this.etatRegion.typeBudgets.forEach((type: string) => {
          const rubriques = this.rubriques.filter(r => r.typeBudget.trim() === type);
          this.rubriquesByBudget[type] = rubriques;

          const projetsSet = new Set<string>();
          rubriques.forEach(r => { if (r.projet) projetsSet.add(r.projet); });
          this.projetsByBudget[type] = Array.from(projetsSet);

          rubriques.forEach(r => {
            r.projetsMontant = {};
            if (r.projet) r.projetsMontant[r.projet] = r.montantDelegue || 0;
          });
        });

        // ----------------------------
        // Investissement par typeBudget
        // ----------------------------
        const investissementByType: { [key: string]: number } = {};
        this.rubriques.filter(r => r.typeRubrique === 'INVESTISSEMENT').forEach(r => {
          const type = r.typeBudget.trim();
          investissementByType[type] = (investissementByType[type] || 0) + (r.montantDelegue || 0);
        });
        this.etatRegion.investissementByType = Object.keys(investissementByType).map(key => ({
          typeBudget: key, montant: investissementByType[key]
        }));

        // ----------------------------
        // Fonctionnement par typeBudget
        // ----------------------------
        const fonctionnementByType: { [key: string]: number } = {};
        this.rubriques.filter(r => r.typeRubrique === 'FONCTIONNEMENT').forEach(r => {
          const type = r.typeBudget.trim();
          fonctionnementByType[type] = (fonctionnementByType[type] || 0) + (r.montantDelegue || 0);
        });
        this.etatRegion.fonctionnementByType = Object.keys(fonctionnementByType).map(key => ({
          typeBudget: key, montant: fonctionnementByType[key]
        }));

        this.etatRegion.typeBudgetsFonctionnement = Object.keys(fonctionnementByType);
        this.etatRegion.detailsFonctionnement = this.rubriques
          .filter(r => r.typeRubrique === 'FONCTIONNEMENT')
          .map(r => {
            let row: any = { label: r.nomRubrique };
            this.etatRegion.typeBudgetsFonctionnement.forEach((type: string) => {
              row[type] = r.typeBudget.trim() === type ? (r.montantDelegue || 0) : 0;
            });
            return row;
          });
        this.rowTotalsFonctionnement = {};
        this.etatRegion.typeBudgetsFonctionnement.forEach((type: string) => {
          this.rowTotalsFonctionnement[type] =
            this.etatRegion.detailsFonctionnement.reduce((sum: number, row: any) => sum + row[type], 0);
        });

        // ----------------------------
        // Projets regroupés par typeBudgetGlobal
        // ----------------------------
        const projetsByGlobal: { [key: string]: string[] } = {};
        demandes.forEach((d: Demande) => {
          const typeGlobal = d.typeBudgetGlobal || "";
          const projet = d.projet;
          if (!projetsByGlobal[typeGlobal]) projetsByGlobal[typeGlobal] = [];
          if (projet && !projetsByGlobal[typeGlobal].includes(projet)) projetsByGlobal[typeGlobal].push(projet);
        });
        this.etatRegion.projetsByTypeBudgetGlobal = Object.keys(projetsByGlobal).map(type => ({
          typeBudgetGlobal: type, projets: projetsByGlobal[type]
        }));

        // ----------------------------
        // Tableau détaillé investissement
        // ----------------------------
        this.etatRegion.detailsInvestissement = this.rubriques
          .filter(r => r.typeRubrique === 'INVESTISSEMENT')
          .map(r => {
            let row: any = { label: r.nomRubrique };
            this.etatRegion.typeBudgets.forEach((type: string) => {
              row[type] = r.typeBudget.trim() === type ? (r.montantDelegue || 0) : 0;
            });
            return row;
          });
        this.rowTotals = {};
        this.etatRegion.typeBudgets.forEach((type: string) => {
          this.rowTotals[type] = this.etatRegion.detailsInvestissement
            .reduce((sum: number, row: any) => sum + row[type], 0);
        });

      },
      error: (err) => {
        console.error('Erreur load etat', err);
        this.etatRegion = null;
        this.totalDelegue = 0;
        this.totalInvestissement = 0;
        this.totalFonctionnement = 0;
        this.rubriques = [];
        this.rubriquesByBudget = {};
        this.projetsByBudget = {};
      }
    });
  }*/

  // ====== Générer Word RTL avec tableaux inversés ======
 generateWord() {
    if (!this.etatRegion) return;
     if (!this.logoData) {
    console.error("Logo non chargé !");
    return; // ne pas générer le doc tant que le logo n'est pas chargé
  }
  
    const doc = new Document({
      sections: [{
headers: {
  first: new Header({
    children: [
      new Paragraph({
        children: [
          new ImageRun({
            data: this.logoData!,
            transformation: { width: 600, height: 75 },
            type: "png",
          }),
        ],
        alignment: AlignmentType.CENTER,
      }),
    ],
  }),

  // En-tête vide pour les autres pages
  default: new Header({
    children: [],
  }),
},
      footers: {
                default: new Footer({
                    children: [
                        new Paragraph({
                            alignment: AlignmentType.CENTER, // centre le contenu
                            children: [
                                new ImageRun({
                                    data: this.footerData!,
                                    transformation: { width: 600, height: 45 },
                                    type: "png"
                                })
                            ],
                        }),
                    ],
                }),
            },
        properties: { titlePage: true,page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } },
        children: [
          // Titre
          new Paragraph({
  children: [
    new TextRun({ text: "الرقم: 31200", language: { value: "ar-SA" },bold: true, size: 24 }),
    new TextRun({ text: "\t" }),
    new TextRun({ text: "الربـاط، في", language: { value: "ar-SA" },bold: true, size: 24 })
  ],
  tabStops: [
    { type: "right", position: 9000 } // position en twips
  ],
  bidirectional: true,
  spacing: { after: 200 } 
}),
new Paragraph({
  children: [
    new TextRun({ text: "مدير التعاون الوطني", language: { value: "ar-SA" },bold: true, size: 28 }),
  ],
  alignment: AlignmentType.CENTER, // centre horizontalement
  bidirectional: true,
  spacing: { after: 100 }              
}),
new Paragraph({
  children: [
    new TextRun({ text: "\nإلــى", language: { value: "ar-SA" },bold: true, size: 28 }),
  ],
  alignment: AlignmentType.CENTER, // centre horizontalement
  bidirectional: true,
  spacing: { after: 100 }              
}),
new Paragraph({
  children: [
    new TextRun({ text: "\nالسيد المدير الجهوي للتعاون الوطني", language: { value: "ar-SA" },bold: true, size: 28 })
  ],
  alignment: AlignmentType.CENTER, // centre horizontalement
  bidirectional: true,
  spacing: { after: 50 }
}),
new Paragraph({
  children: [
    new TextRun({ 
      text: `لجهة ${this.etatRegion.region}`,
      language: { value: "ar-SA" }, 
      bold: true, 
      size: 28 
    })
  ],
  alignment: AlignmentType.CENTER, // centre horizontalement
  bidirectional: true,
  spacing: { after: 200 }
}),
new Paragraph({
  children: [
    new TextRun({ 
      text: `الموضوع: حول صرف الاعتمادات برسم سنة ${this.etatRegion.annee}`, 
      language: { value: "ar-SA" },
      bold: true, 
      size: 28 
    })
  ],
  alignment: AlignmentType.LEFT, // centrer horizontalement
  bidirectional: true,             // activer le RTL
  spacing: { before: 200, after: 400 } // espace avant et après le paragraphe
}),
          // Introduction
          new Paragraph({
            children: [new TextRun({ text: `وفي إطار تنفيذ برنامج عمل التعاون الوطني برسم سنة ${this.etatRegion.annee}، تم تفويض مبلغ ${this.etatRegion.totalDelegue} درهم لفائدة المديرية الجهوية لجهة ${this.etatRegion.region}، يخصص منه مبلغ ${this.etatRegion.investissement} درهم لنفقات الاستثمار، ومبلغ ${this.etatRegion.fonctionnement} درهم لنفقات التسيير`,
            language: { value: "ar-SA" },
            bold: true,
            size: 24 
          })],
            alignment: AlignmentType.LEFT,
            bidirectional: true,
            spacing: { after: 200 }
          }),
          // Investissement par type
          new Paragraph({
            children: [new TextRun({ text: `بالنسبة للاعتمادات الخاصة بنفقات الاستثمار، تم تفويض مبلغ ${this.etatRegion.investissement} درهم مقسم على الشكل التالي`,  
            language: { value: "ar-SA" },
            bold: true, 
            size: 24 })],
            alignment: AlignmentType.LEFT,
            bidirectional: true,
            spacing: { after: 200 }
          }),
          ...this.etatRegion.investissementByType.map((item: any) =>
            new Paragraph({ 
              bullet: {
              level: 0, // niveau de la puce
            },
              children: [new TextRun({  text: `${item.montant}  درهم من ${item.typeBudget}`,
              language: { value: "ar-SA" },
              bold: true, size: 24 })],
              alignment: AlignmentType.LEFT,
              bidirectional: true,
              spacing: { after: 200 }               
            })
          ),
          // Projets par typeBudgetGlobal
          new Paragraph({ children: [new TextRun({ text: `وذلك لإنجاز المشاريع التالية`, language: { value: "ar-SA" },bold: true, size: 24 })],alignment: AlignmentType.LEFT, bidirectional: true,spacing: { after: 200 } }),
          ...this.etatRegion.projetsByTypeBudgetGlobal.flatMap((item: any) => [
            new Paragraph({bullet: {
              level: 0, // niveau de la puce
            }, children: [new TextRun({ text: `في إطار ${item.typeBudgetGlobal}`, language: { value: "ar-SA" },bold: true, size: 24 })],alignment: AlignmentType.LEFT, bidirectional: true,spacing: { after: 200 } }),
            ...item.projets.map((projet: any) => new Paragraph({ 
              bullet: {
              level: 1, // niveau de la puce
            },
              children: [new TextRun({ text: `${projet}`, language: { value: "ar-SA" },bold: true, size: 24 })], alignment: AlignmentType.LEFT, bidirectional: true,spacing: { after: 200 } }))
          ]),
          // Tableau investissement global
          new Paragraph({ children: [new TextRun({text: ` وقد تم توزيع الميزانية السالفة الذكر حسب الأضلع المالية كما يلي`, language: { value: "ar-SA" },bold: true, size: 24 ,})], alignment: AlignmentType.LEFT, bidirectional: true , spacing: { before: 200, after: 200 }}),
          this.createTableWordRTL(this.etatRegion.detailsInvestissement, this.etatRegion.typeBudgets, this.rowTotals),
          new Paragraph({ children: [new TextRun({text: ` و تتضمن الجداول التالية تفاصيل استعمال الاعتمادات المفوضة`, language: { value: "ar-SA" },bold: true, size: 24 ,})], alignment: AlignmentType.LEFT, bidirectional: true , spacing: { before: 200, after: 200 }}),
          // Tableaux détaillés par typeBudget avec projets en colonne
          ...this.etatRegion.typeBudgets.flatMap((typeBudget:any) => [
            new Paragraph({  bullet: {
              level: 0, // niveau de la puce
            },children: [new TextRun({text: `${typeBudget}`, language: { value: "ar-SA" },bold: true, size: 24 })], alignment: AlignmentType.LEFT, bidirectional: true, spacing: { before: 200, after: 200 } }),
            this.createTableWordRTL(this.rubriquesByBudget[typeBudget],this.projetsByBudget[typeBudget],this.totauxParProjet[typeBudget])
          ]),
          // ====== Fonctionnement ======
new Paragraph({
  children: [
    new TextRun({
      text: `بالنسبة للاعتمادات الخاصة بنفقات التسيير، تم تفويض مبلغ ${this.etatRegion.fonctionnement} درهم مقسم على الشكل التالي`,
      language: { value: "ar-SA" },
      bold: true,
      size: 24,
    }),
  ],
  alignment: AlignmentType.LEFT,
  bidirectional: true,
  spacing: { before: 400,after: 400 },
}),
          this.createTableWordRTL(this.etatRegion.detailsFonctionnement, this.etatRegion.typeBudgetsFonctionnement, this.rowTotalsFonctionnement),
          new Paragraph({
  children: [
    new TextRun({
      text: `وتجدر الإشارة إلى أن جميع الالتزامات المتعلقة بالمشاريع السالفة الذكر يجب أن تتم قبل متم شهر               ، بتنسيق تام مع قسم الممتلكات والمعدات.
وتقبلوا تحياتي.
`,
      language: { value: "ar-SA" },
      bold: true,
      size: 24,
    }),
  ],
  alignment: AlignmentType.LEFT,
  bidirectional: true,
  spacing: { before: 200,after: 200 },
})
        ]
      }]
});

    Packer.toBlob(doc).then(blob => saveAs(blob, `etat_region_${this.etatRegion.annee}.docx`));
  }
// ====== Fonction utilitaire pour formater les nombres ======
formatNumber(value: any): string {
  const num = Number(value) || 0;
  return num.toFixed(2); // toujours 2 chiffres après la virgule
}

// ====== Création d'un tableau RTL inversé avec espacement ======
createTableWordRTL(details: any[], columns: string[], totals: any): Table {
  const rows: TableRow[] = [];

  // Inverser les colonnes et ajouter 'الأضلع المالية' à la fin
  const reversedColumns = [...columns].reverse();
  const headerColumns = [...reversedColumns, "الأضلع المالية"];

  // Header
  rows.push(new TableRow({
    children: headerColumns.map(col => new TableCell({
      children: [new Paragraph({ 
        text: col, 
        alignment: AlignmentType.CENTER, 
        bidirectional: true,
        spacing: { before: 100, after: 100 }
      })],
    })),
    height: { value: 400, rule: HeightRule.ATLEAST }
  }));

  // Lignes de données
  details.forEach(row => {
    const rowCells = reversedColumns.map(col => new TableCell({
      children: [new Paragraph({ 
        text: this.formatNumber(row.projetsMontant?.[col] ?? row[col] ?? 0), // utilisation directe des nombres
        alignment: AlignmentType.CENTER,
        bidirectional: true,
        spacing: { before: 100, after: 100 }
      })]
    }));

    // Ajouter la colonne label à la fin
    rowCells.push(new TableCell({
      children: [new Paragraph({ 
        text: row.nomRubrique ?? row.label ?? "", 
        alignment: AlignmentType.CENTER, 
        bidirectional: true,
        spacing: { before: 100, after: 100 }
      })]
    }));

    rows.push(new TableRow({
      children: rowCells,
      height: { value: 400, rule: HeightRule.ATLEAST }
    }));
  });

  // Totaux
  if (Object.keys(totals).length > 0) {
    const totalCells = reversedColumns.map(col => new TableCell({
      children: [new Paragraph({ 
        text: this.formatNumber(totals[col] ?? 0),
        alignment: AlignmentType.CENTER,
        bidirectional: true,
        spacing: { before: 100, after: 100 }      })]
    }));

    totalCells.push(new TableCell({
      children: [new Paragraph({ 
        text: "المجموع", 
        alignment: AlignmentType.CENTER, 
        bidirectional: true,
        spacing: { before: 100, after: 100 }      })]
    }));

    rows.push(new TableRow({
      children: totalCells,
      height: { value: 400, rule: HeightRule.ATLEAST }
    }));
  }

  return new Table({
    rows,
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: "autofit"
  });
}

 onDownloadWord() {
    this.demandeService.downloadWord(this.selectedRegion, this.selectedYear)
      .subscribe(blob => {
        saveAs(blob, `etat_region_${this.selectedYear}.docx`);
      });
  }
}
