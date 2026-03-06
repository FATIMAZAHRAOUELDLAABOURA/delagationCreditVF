import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DemandeService } from 'src/app/services/demande.service';

@Component({
  selector: 'app-validation-dialog',
  templateUrl: './validation-dialog.component.html',
  styleUrls: ['./validation-dialog.component.css']
})
export class ValidationDialogComponent {
constructor(
    public dialogRef: MatDialogRef<ValidationDialogComponent>,
    private demandeService: DemandeService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  choisir(decision: string) {
    this.dialogRef.close(decision);
  }

  // ⬅️ Méthode pour demander correction
  demanderCorrection() {
    this.demandeService.updateEtat(this.data.idDemande!, 'BROUILLON')
      .subscribe(() => {
        alert('تم تحويل المشروع إلى مسودة لمراجعة التعديلات');
        this.dialogRef.close(true);  // Fermer le dialog
      });
  }
}
