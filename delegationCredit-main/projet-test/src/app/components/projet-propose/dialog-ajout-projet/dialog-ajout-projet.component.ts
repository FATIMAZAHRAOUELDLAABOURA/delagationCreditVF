import { Component, Inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { Demande, Rubrique } from 'src/app/models/demande.model';
import { DemandeService } from 'src/app/services/demande.service';
import { TypeCentreService } from 'src/app/services/type-centre.service';
import { TypeEngagementService } from 'src/app/services/type-engagement.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-dialog-ajout-projet',
  templateUrl: './dialog-ajout-projet.component.html',
  styleUrls: ['./dialog-ajout-projet.component.css']
})
export class DialogAjoutProjetComponent implements OnInit {
  demandeForm!: FormGroup;
  filteredProvinces: string[] = [];
  typeBudgets: any[] = [];
  typeCentres: any[] = [];
  typeEngagements: any[] = [];

 // Liste des rubriques d'investissement
rubriqueInvestissementTypes = [
  'بناء الدراسات التقنية فوق أراضي الغير',
  ' أشغال التهيئة بما فيها الدراسات التقنية',
  'الدراسات التقنية',
  ' أشغال التهيئة',
  'المعدات',
  'الأدوات',
  'أثاث المكتب',
  'معدات المكتب',
  'المعدات  المعلوماتية',
  'اقتناء السيارات',
  'بنايات(بناء)',
  'إقتناء أراضي'

];

// Liste des rubriques de fonctionnement
rubriqueFonctionnementTypes = [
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

];

  regionlist = [
    `${this.translate.instant("regions.tanger")}`,
    `${this.translate.instant("regions.oriental")}`,
    `${this.translate.instant("regions.fes")}`,
    `${this.translate.instant("regions.rabat")}`,
    `${this.translate.instant("regions.benimellal")}`,
    `${this.translate.instant("regions.casa")}`,
    `${this.translate.instant("regions.marrakech")}`,
    `${this.translate.instant("regions.draa")}`,
    `${this.translate.instant("regions.souss")}`,
    `${this.translate.instant("regions.guelmim")}`,
    `${this.translate.instant("regions.laayoune")}`,
    `${this.translate.instant("regions.dakhla")}`
  ];


  constructor(
    private fb: FormBuilder,
    private demandeService: DemandeService,
    private translate: TranslateService,
    private typeCentreService:TypeCentreService,
    private typeEngagementService:TypeEngagementService,
    private dialogRef: MatDialogRef<DialogAjoutProjetComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}


  
ngOnInit(): void {
  // Créer le formulaire
  this.demandeForm = this.fb.group({
    idDemande: [null],
    commentaire: [''],
    region: ['', Validators.required],
    province: ['', Validators.required],
    projet: ['', Validators.required],
    typeCentre: ['', Validators.required],
    typeEngagement: ['', Validators.required],
    etatAvancement: [''],
    referenceConvention: [''],
    situationImmobiliere: [''],
    adresse: [''],
    zone: ['', Validators.required],
    rubriquesFonctionnement: this.fb.array([]),
    rubriquesInvestissement: this.fb.array([]),
  });

  // Charger les listes dynamiques
  forkJoin({
    typeCentres: this.typeCentreService.getAll(),
    typeEngagements: this.typeEngagementService.getAll(),
  }).subscribe(({ typeCentres, typeEngagements }) => {
    this.typeCentres = typeCentres;
    this.typeEngagements = typeEngagements;

    // Mode édition : patcher le formulaire seulement après le chargement des listes
    if (this.data && this.data.projet) {
      const d = this.data.projet;

      // Patch des valeurs simples
      this.demandeForm.patchValue({
      idDemande: d.idDemande,
      commentaire: d.commentaire,
      region: d.region,
      projet: d.projet,
      typeCentre: d.typeCentre?.libelle || d.typeCentre || '',   // si c’est un objet ou string
      typeEngagement: d.typeEngagement?.libelle || d.typeEngagement || '',
      etatAvancement: d.etatAvancement,
      referenceConvention: d.referenceConvention,
      situationImmobiliere: d.situationImmobiliere,
      adresse: d.adresse,
      zone: d.zone,

      });


      // Filtrer les provinces selon la région sélectionnée
      this.filterProvinces(d.region);

      // Patcher la province après le filtrage
      this.demandeForm.patchValue({ province: d.province });

      // Vider les FormArray avant de remplir
      this.rubriquesFonctionnement.clear();
      this.rubriquesInvestissement.clear();

      // Ajouter les rubriques filtrées
      // Ajouter les rubriques filtrées
(d.rubriques?.filter((r: Rubrique) => r.typeRubrique === 'FONCTIONNEMENT') || [])
  .forEach((r: Rubrique) => this.addRubriqueFonctionnement(r));

(d.rubriques?.filter((r: Rubrique) => r.typeRubrique === 'INVESTISSEMENT') || [])
  .forEach((r: Rubrique) => this.addRubriqueInvestissement(r));

    }
  });
}

// Getters pour les FormArrays
get rubriquesFonctionnement(): FormArray {
  return this.demandeForm.get('rubriquesFonctionnement') as FormArray;
}

get rubriquesInvestissement(): FormArray {
  return this.demandeForm.get('rubriquesInvestissement') as FormArray;
}

// 🏛️ Gestion du changement de région
onRegionChange() {
  const selectedRegion = this.demandeForm.get('region')?.value;
  if (selectedRegion) {
    this.filterProvinces(selectedRegion);
    this.demandeForm.get('province')?.reset();
  }
}

  filterProvinces(selectedRegion: string) {
    switch (selectedRegion) {
      case "طنجة تطوان الحسيمة":
        this.filteredProvinces = [
          `${this.translate.instant("tangerProvinces.tangerAssilah")}`,
          `${this.translate.instant("tangerProvinces.mdiqFnideq")}`,
          `${this.translate.instant("tangerProvinces.tetouan")}`,
          `${this.translate.instant("tangerProvinces.fahsAnjra")}`,
          `${this.translate.instant("tangerProvinces.larache")}`,
          `${this.translate.instant("tangerProvinces.hoceïma")}`,
          `${this.translate.instant("tangerProvinces.chefchaouen")}`,
        ];
        break;
      case "الشرق":
        this.filteredProvinces = [
          `${this.translate.instant("orientalProvinces.oujda")}`,
          `${this.translate.instant("orientalProvinces.nador")}`,
          `${this.translate.instant("orientalProvinces.driouch")}`,
          `${this.translate.instant("orientalProvinces.jerada")}`,
          `${this.translate.instant("orientalProvinces.berkane")}`,
          `${this.translate.instant("orientalProvinces.taourirt")}`,
          `${this.translate.instant("orientalProvinces.guercif")}`,
          `${this.translate.instant("orientalProvinces.figuig")}`,
        ];
        break;
        case "فاس مكناس":
          this.filteredProvinces = [
            `${this.translate.instant("fesProvinces.fes")}`,
            `${this.translate.instant("fesProvinces.meknes")}`,
            `${this.translate.instant("fesProvinces.taza")}`,
            `${this.translate.instant("fesProvinces.hajeb")}`,
            `${this.translate.instant("fesProvinces.ifrane")}`,
            `${this.translate.instant("fesProvinces.moulayYaacoub")}`,
            `${this.translate.instant("fesProvinces.sefrou")}`,
            `${this.translate.instant("fesProvinces.boulemane")}`,
            `${this.translate.instant("fesProvinces.taounate")}`,
          ];
          break;
          case "الرباط سلا القنيطرة":
            this.filteredProvinces = [
              `${this.translate.instant("rabatProvinces.rabat")}`,
              `${this.translate.instant("rabatProvinces.kenitra")}`,
              `${this.translate.instant("rabatProvinces.khemisset")}`,
              `${this.translate.instant("rabatProvinces.sidiKacem")}`,
              `${this.translate.instant("rabatProvinces.temara")}`,
              `${this.translate.instant("rabatProvinces.sidiSlimane")}`,
              `${this.translate.instant("rabatProvinces.sale")}`,
            ];
            break;
            case "بني ملال خنيفرة":
              this.filteredProvinces = [
                `${this.translate.instant("benimellalProvinces.beniMellal")}`,//benimellalProvinces
                `${this.translate.instant("benimellalProvinces.azilal")}`,
                `${this.translate.instant("benimellalProvinces.fquihBenSalah")}`,
                `${this.translate.instant("benimellalProvinces.khenifra")}`,
                `${this.translate.instant("benimellalProvinces.khouribga")}`,
              ];
              break;
              case "الدار البيضاء سطات":
                this.filteredProvinces = [
                  `${this.translate.instant("casaProvinces.casablancaAnfa")}`,
                  `${this.translate.instant("casaProvinces.mersultan")}`,
                  `${this.translate.instant("casaProvinces.ainSbaa")}`,
                  `${this.translate.instant("casaProvinces.hayhassani")}`,
                  `${this.translate.instant("casaProvinces.ainchok")}`,
                  `${this.translate.instant("casaProvinces.sidiBarnouci")}`,
                  `${this.translate.instant("casaProvinces.benMsik")}`,
                  `${this.translate.instant("casaProvinces.moulayRchid")}`,
                  `${this.translate.instant("casaProvinces.mohammedia")}`,
                  `${this.translate.instant("casaProvinces.jadida")}`,
                  `${this.translate.instant("casaProvinces.nouaceur")}`,
                  `${this.translate.instant("casaProvinces.mediouna")}`,
                  `${this.translate.instant("casaProvinces.benslimane")}`,
                  `${this.translate.instant("casaProvinces.berrechid")}`,
                  `${this.translate.instant("casaProvinces.settat")}`,
                ];
                break;
                case "مراكش آسفي":
                  this.filteredProvinces = [
                    `${this.translate.instant("marrakechProvinces.marrakech")}`,
                    `${this.translate.instant("marrakechProvinces.chichaoua")}`,
                    `${this.translate.instant("marrakechProvinces.haouz")}`,
                    `${this.translate.instant("marrakechProvinces.kelaaSraghna")}`,
                    `${this.translate.instant("marrakechProvinces.essaouira")}`,
                    `${this.translate.instant("marrakechProvinces.rehamna")}`,
                    `${this.translate.instant("marrakechProvinces.safi")}`,
                    `${this.translate.instant("marrakechProvinces.youssoufia")}`,
                  ];
                  break;
                  case "درعة تافيلالت":
                    this.filteredProvinces = [
                      `${this.translate.instant("draaProvinces.errachidia")}`,
                      `${this.translate.instant("draaProvinces.ouarzazate")}`,
                      `${this.translate.instant("draaProvinces.midelt")}`,
                      `${this.translate.instant("draaProvinces.tinghir")}`,
                      `${this.translate.instant("draaProvinces.zagora")}`,
                    ];
                    break;
                    case "سوس ماسة":
                      this.filteredProvinces = [
                        `${this.translate.instant("soussProvinces.agadirIdaOutanane")}`,
                        `${this.translate.instant("soussProvinces.inezganeAitMelloul")}`,
                        `${this.translate.instant("soussProvinces.chtoukaAitBaha")}`,
                        `${this.translate.instant("soussProvinces.Taroudant")}`,
                        `${this.translate.instant("soussProvinces.tiznit")}`,
                        `${this.translate.instant("soussProvinces.tata")}` ,
                      ];
                      break;
                      case "كلميم واد نون":
                        this.filteredProvinces = [
                          `${this.translate.instant("guelmimProvinces.guelmim")}`,
                          `${this.translate.instant("guelmimProvinces.assaZag")}`,
                          `${this.translate.instant("guelmimProvinces.tanTan")}`,
                        ];
                        break;
                        case "العيون الساقية الحمراء":
                          this.filteredProvinces = [
                            `${this.translate.instant("dakhlaProvinces.ouedEdDahab")}`,
                            `${this.translate.instant("dakhlaProvinces.aousserd")}`,
                          ];
                          break;
                          case "الداخلة وادي الذهب":
                            this.filteredProvinces = [
                              `${this.translate.instant("laayouneProvinces.laâyoune")}`,
                              `${this.translate.instant("laayouneProvinces.boujdour")}`,
                              `${this.translate.instant("laayouneProvinces.tarfaya")}`,
                              `${this.translate.instant("laayouneProvinces.essemara")}`,

                            ];
                            break;
      // Add cases for other regions
      default:
        this.filteredProvinces = [];
        break;
    }
  }
  // 🧩 Fonctions pour gérer les rubriques fonctionnement
  addRubriqueFonctionnement(existing?: any) {
    this.rubriquesFonctionnement.push(
      this.fb.group({
        idRubrique: [existing?.idRubrique || null],
        nomRubrique: [existing?.nomRubrique || ''],
        montantPropose: [existing?.montantPropose || 0],
        typeRubrique: ['FONCTIONNEMENT'],
      })
    );
  }
  removeRubriqueFonctionnement(index: number) {
    this.rubriquesFonctionnement.removeAt(index);
  }
  // 🧱 Fonctions pour gérer les rubriques investissement
  addRubriqueInvestissement(existing?: any) {
    this.rubriquesInvestissement.push(
      this.fb.group({
        idRubrique: [existing?.idRubrique || null],
        nomRubrique: [existing?.nomRubrique || ''],
        montantPropose: [existing?.montantPropose || 0],
        typeRubrique: ['INVESTISSEMENT'],
      })
    );
  }
  removeRubriqueInvestissement(index: number) {
    this.rubriquesInvestissement.removeAt(index);
  }
  // ✅ Soumission du formulaire
  onSubmit(): void {
  if (this.demandeForm.invalid) return;

  // 🔹 Récupérer les valeurs du formulaire
  const formValue = this.demandeForm.value;

  // 🔹 Construire l'objet final attendu par le backend
  const demande: Demande = {
    ...formValue,
    rubriques: [
      ...(formValue.rubriquesFonctionnement || []),
      ...(formValue.rubriquesInvestissement || [])
    ]
  };
  // 🔹 Envoyer au backend
  if (demande.idDemande) {
    // 🟢 Mise à jour
    this.demandeService.update(demande.idDemande, demande).subscribe({
      next: () => this.dialogRef.close('refresh'),
      error: (err) => console.error('Erreur maj demande :', err)
    });
  } else {
    // 🟡 Création
    this.demandeService.create(demande).subscribe({
      next: () => this.dialogRef.close('refresh'),
      error: (err) => console.error('Erreur ajout demande :', err)
    });
  }
}
  // ❌ Fermer le dialog
  close() {
    this.dialogRef.close();
  }
}
