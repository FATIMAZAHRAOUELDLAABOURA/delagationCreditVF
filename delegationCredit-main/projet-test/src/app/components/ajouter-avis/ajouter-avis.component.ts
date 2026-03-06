import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DemandeService } from 'src/app/services/demande.service';
import { Demande } from 'src/app/models/demande.model';

@Component({
  selector: 'app-ajouter-avis',
  templateUrl: './ajouter-avis.component.html',
  styleUrls: ['./ajouter-avis.component.css']
})
export class AjouterAvisComponent {
  opinionForm: FormGroup;
  demande: Demande;


  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AjouterAvisComponent>,
    @Inject(MAT_DIALOG_DATA) data: Demande,
    private demandeService: DemandeService
  ) {
    this.demande = data;

    this.opinionForm = this.fb.group({
      commentaire: [''],
      decision: ['', Validators.required],
      montantPropose: [0]
        });
  }

  submit() {
    if (this.opinionForm.invalid) return;

    if (!this.demande.idDemande) {
    alert('معرّف الطلب مفقود، لا يمكن إضافة الرأي ❌');
  return;
}
    const dto = this.opinionForm.value;

    this.demandeService
      .donnerOpinion(this.demande.idDemande, dto)
      .subscribe({
        next: () => {
        alert('تمت إضافة الرأي بنجاح ✅'); // ✅ succès
          this.dialogRef.close(dto.decision); // retourne la décision
        },
        error: err => {
          console.error(err);
        alert('حدث خطأ أثناء إضافة الرأي ❌'); // ❌ erreur
        }
      });
  }

  cancel() {
    this.dialogRef.close();
  }
}
