
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from 'src/app/services/auth.service';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  filteredProvinces: string[] = [];
  userform: FormGroup;
  isEditMode = false; // 🆕 pour différencier ajout/modification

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
    private authService: AuthService,
    private userService: UserService,
    private translate: TranslateService,
    private fb: FormBuilder,
    private toastr: ToastrService,
    public dialogRef: MatDialogRef<RegisterComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.isEditMode = !!data?.id;

    this.userform = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', []], // validation dynamique dans ngOnInit
      role: ['', Validators.required],
      region: ['', Validators.required],
      province: ['', Validators.required],
    });
  }
  ngOnInit() {
  if (this.isEditMode) {
    this.userform.patchValue(this.data);
    this.userform.get('password')?.setValue('');
    this.userform.get('password')?.clearValidators();
    this.userform.get('password')?.updateValueAndValidity();

    if (this.data.region) {
      this.filterProvinces(this.data.region);
      this.userform.get('province')?.setValue(this.data.province);
    }
  } else {
    this.userform.get('password')?.setValidators([Validators.required]);
    this.userform.get('password')?.updateValueAndValidity();
  }
}


  onNoClick(): void {
    this.dialogRef.close();
  }

  onRegister() {
    if (this.userform.invalid) return;

    const formValue = this.userform.value;

    // ✂️ Si le mot de passe est vide en mode édition, ne pas l’envoyer
    if (this.isEditMode && !formValue.password) {
      delete formValue.password;
    }

    if (this.isEditMode) {
      this.userService.updateUser(this.data.id, formValue).subscribe({
        next: () => {
          this.toastr.success(this.translate.instant("messages.bienModifier"));
          this.dialogRef.close('refresh');
        },
        error: (err) => console.error(err)
      });
    } else {
      this.authService.register(formValue).subscribe({
        next: () => {
          this.toastr.success(this.translate.instant("messages.bienEnregistrer"));
          this.dialogRef.close('refresh');
        },
        error: (err) => console.error(err)
      });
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

  onRegionChange() {
    const selectedRegion = this.userform.get('region')?.value;
    if (selectedRegion) {
      this.filterProvinces(selectedRegion);
      this.userform.get('province')?.reset();
    }
  }
}
