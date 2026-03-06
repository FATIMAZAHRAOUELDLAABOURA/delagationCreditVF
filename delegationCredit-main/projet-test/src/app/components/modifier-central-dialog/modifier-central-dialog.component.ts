/*import { Component, Inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Rubrique, Demande } from 'src/app/models/demande.model';
import { DemandeService } from 'src/app/services/demande.service';
import { TypeBudgetService } from 'src/app/services/type-budget.service';

@Component({
  selector: 'app-modifier-central-dialog',
  templateUrl: './modifier-central-dialog.component.html',
  styleUrls: ['./modifier-central-dialog.component.css']
})
export class ModifierCentralDialogComponent implements OnInit {
  formCentral: FormGroup;
  typeBudgets: any[] = [];
  constructor(
    private fb: FormBuilder,
    private demandeService: DemandeService,
    private typeBudgetService:TypeBudgetService,
    private dialogRef: MatDialogRef<ModifierCentralDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { demande: Demande }
  ) {
    this.formCentral = this.fb.group({
      typeBudgetGlobal: ['', Validators.required],
      dateDelegation: [null], 
      rubriquesFonctionnement: this.fb.array([]),
      rubriquesInvestissement: this.fb.array([])
    });
  }

  ngOnInit(): void {
     this.typeBudgetService.getAll().subscribe(data => this.typeBudgets = data);
      // 🔥 Charger valeur globale si elle existe déjà
  this.formCentral.patchValue({
    typeBudgetGlobal: this.data.demande.typeBudgetGlobal || '',
    dateDelegation: this.data.demande.dateDelegation || ''
  });
    this.loadRubriques(this.data.demande);
  }

  // 🧩 Charger les rubriques depuis le tableau unique 'rubriques'
  loadRubriques(demande: Demande) {
    const fonctionnements = (demande.rubriques || []).filter(r => r.typeRubrique === 'FONCTIONNEMENT');
    const investissements = (demande.rubriques || []).filter(r => r.typeRubrique === 'INVESTISSEMENT');

    fonctionnements.forEach(r => this.rubriquesFonctionnement.push(this.createRubriqueForm(r)));
    investissements.forEach(r => this.rubriquesInvestissement.push(this.createRubriqueForm(r)));
  }

  createRubriqueForm(rubrique: Rubrique): FormGroup {
    return this.fb.group({
      nomRubrique: [rubrique.nomRubrique],
      montantPropose: [rubrique.montantPropose],
      montantDelegue: [rubrique.montantDelegue || 0, [Validators.required, Validators.min(0)]],
      typeBudget: [rubrique.typeBudget || '', Validators.required]
    });
  }
  get rubriquesFonctionnement(): FormArray {
    return this.formCentral.get('rubriquesFonctionnement') as FormArray;
  }

  get rubriquesInvestissement(): FormArray {
    return this.formCentral.get('rubriquesInvestissement') as FormArray;
  }

save(): void {
  if (!this.formCentral.valid) return;

  const typeBudgetGlobal = this.formCentral.get('typeBudgetGlobal')?.value;
  const dateDelegation = this.formCentral.get('dateDelegation')?.value;

  // 🔹 Convertir la date pour le backend
  const formattedDateDelegation = dateDelegation ? this.formatDate(dateDelegation) : undefined;

  // 🔹 Rubriques Fonctionnement
  const updatedFonctionnement = this.rubriquesFonctionnement.value.map((r: any) => ({
    ...r,
    idRubrique: this.data.demande.rubriques?.find(
      (rb: Rubrique) => rb.typeRubrique === 'FONCTIONNEMENT' && rb.nomRubrique === r.nomRubrique
    )?.idRubrique,
    typeRubrique: 'FONCTIONNEMENT'
  }));

  // 🔹 Rubriques Investissement
  const updatedInvestissement = this.rubriquesInvestissement.value.map((r: any) => ({
    ...r,
    idRubrique: this.data.demande.rubriques?.find(
      (rb: Rubrique) => rb.typeRubrique === 'INVESTISSEMENT' && rb.nomRubrique === r.nomRubrique
    )?.idRubrique,
    typeRubrique: 'INVESTISSEMENT'
  }));

  // 🔹 Fusionner toutes les rubriques
  const updatedRubriques: Rubrique[] = [...updatedFonctionnement, ...updatedInvestissement];

  // 🔹 Construire l'objet Demande
  const updatedDemande: Demande = {
    ...this.data.demande,
    typeBudgetGlobal: typeBudgetGlobal,
    dateDelegation: formattedDateDelegation,
    rubriques: updatedRubriques
  };

  // 🔹 Appel au service
  this.demandeService.updateByCentral(updatedDemande).subscribe({
    next: () => {
      alert("✔️ التحديث تم الحفظ بنجاح");
      this.dialogRef.close(true);
    },
    error: (err) => console.error("Erreur mise à jour:", err)
  });
}

// 🔹 Fonction utilitaire pour convertir une date en YYYY-MM-DD
formatDate(date: any): string {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
}


  close(): void {
    this.dialogRef.close();
  }
}*/

import { Component, Inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Rubrique, Demande } from 'src/app/models/demande.model';
import { DemandeService } from 'src/app/services/demande.service';
import { TypeBudgetService } from 'src/app/services/type-budget.service';

@Component({
  selector: 'app-modifier-central-dialog',
  templateUrl: './modifier-central-dialog.component.html',
  styleUrls: ['./modifier-central-dialog.component.css']
})
export class ModifierCentralDialogComponent implements OnInit {

  formCentral!: FormGroup;
  typeBudgets: any[] = [];

  constructor(
    private fb: FormBuilder,
    private demandeService: DemandeService,
    private typeBudgetService: TypeBudgetService,
    private dialogRef: MatDialogRef<ModifierCentralDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { demande: Demande }
  ) {}

  ngOnInit(): void {
    this.formCentral = this.fb.group({
      typeBudgetGlobal: ['', Validators.required],
      dateDelegation: [null],
      rubriquesFonctionnement: this.fb.array([]),
      rubriquesInvestissement: this.fb.array([])
    });

    this.typeBudgetService.getAll().subscribe(data => this.typeBudgets = data);

    this.formCentral.patchValue({
      typeBudgetGlobal: this.data.demande.typeBudgetGlobal || '',
      dateDelegation: this.data.demande.dateDelegation || ''
    });

    this.loadRubriques(this.data.demande);
  }

  /* =========================
     CHARGEMENT RUBRIQUES
  ========================== */
  loadRubriques(demande: Demande): void {
    const fonctionnements = demande.rubriques?.filter(r => r.typeRubrique === 'FONCTIONNEMENT') || [];
    const investissements = demande.rubriques?.filter(r => r.typeRubrique === 'INVESTISSEMENT') || [];

    fonctionnements.forEach(r => this.rubriquesFonctionnement.push(this.createRubriqueForm(r)));
    investissements.forEach(r => this.rubriquesInvestissement.push(this.createRubriqueForm(r)));
  }

  /* =========================
     FORM RUBRIQUE
  ========================== */
  createRubriqueForm(r: Rubrique): FormGroup {

    const form = this.fb.group({
      nomRubrique: [r.nomRubrique],
      montantPropose: [r.montantPropose],

      montantDelegue: [{ value: r.montantDelegue || 0, disabled: true },
        [Validators.required, Validators.min(0)]
      ],

      typeBudget: [{ value: r.typeBudget || '', disabled: true }, Validators.required],

      decision: [r.decision || 'SURSEOIR', Validators.required]
    });

    form.get('decision')?.valueChanges.subscribe(decision => {
      if (decision === 'VALIDEE') {
        form.get('montantDelegue')?.enable();
        form.get('typeBudget')?.enable();
      } else {
        form.get('montantDelegue')?.disable();
        form.get('typeBudget')?.disable();
        form.patchValue({ montantDelegue: 0, typeBudget: null });
      }
    });

    if (form.get('decision')?.value === 'VALIDEE') {
      form.get('montantDelegue')?.enable();
      form.get('typeBudget')?.enable();
    }

    return form;
  }

  /* =========================
     GETTERS
  ========================== */
  get rubriquesFonctionnement(): FormArray {
    return this.formCentral.get('rubriquesFonctionnement') as FormArray;
  }

  get rubriquesInvestissement(): FormArray {
    return this.formCentral.get('rubriquesInvestissement') as FormArray;
  }

  /* =========================
     SAVE
  ========================== */
  save(): void {
    if (!this.formCentral.valid) return;

    const updatedRubriques = [
      ...this.rubriquesFonctionnement.getRawValue().map((r: any) => ({
        ...r,
        typeRubrique: 'FONCTIONNEMENT',
        idRubrique: this.findIdRubrique(r.nomRubrique, 'FONCTIONNEMENT')
      })),
      ...this.rubriquesInvestissement.getRawValue().map((r: any) => ({
        ...r,
        typeRubrique: 'INVESTISSEMENT',
        idRubrique: this.findIdRubrique(r.nomRubrique, 'INVESTISSEMENT')
      }))
    ];

    const updatedDemande: Demande = {
      ...this.data.demande,
      typeBudgetGlobal: this.formCentral.value.typeBudgetGlobal,
      dateDelegation: this.formCentral.value.dateDelegation,
      rubriques: updatedRubriques
    };

    this.demandeService.updateByCentral(updatedDemande).subscribe({
      next: () => {
        alert('✔️ تم الحفظ بنجاح');
        this.dialogRef.close(true);
      },
      error: err => console.error(err)
    });
  }

  findIdRubrique(nom: string, type: string): number | undefined {
    return this.data.demande.rubriques?.find(
      r => r.nomRubrique === nom && r.typeRubrique === type
    )?.idRubrique;
  }

  close(): void {
    this.dialogRef.close();
  }
}

