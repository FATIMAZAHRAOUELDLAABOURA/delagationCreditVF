import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Demande } from 'src/app/models/demande.model';
import { DemandeService } from 'src/app/services/demande.service';

@Component({
  selector: 'app-projet-suivi',
  templateUrl: './projet-suivi.component.html',
  styleUrls: ['./projet-suivi.component.css']
})
export class ProjetSuiviComponent implements OnInit {
  demande: Demande;
  suiviEnvoye: Boolean = false;
  constructor(
    private demandeService: DemandeService,
    private dialogRef: MatDialogRef<ProjetSuiviComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Demande
  ) {
    this.demande = data;
  }
  ngOnInit(): void {
    // Si le suivi a déjà été envoyé, on désactive les champs
    this.suiviEnvoye = this.demande.suiviEnvoye || false;
  }
/** Enregistrer seulement le suivi 
saveSuivi() {
  this.demandeService.saveSuivi(this.demande).subscribe({
    next: () => {
      alert("✔️ التتبع تم الحفظ بنجاح");
      this.dialogRef.close(); // ← ferme le popup après sauvegarde
    },
    error: (err) => console.error("Erreur saveSuivi :", err)
  });
}*/
saveSuivi() {
  // Convertir dates pour le backend
  const payload = { ...this.demande };
  
  if (this.demande.dateDebutTravaux) {
    payload.dateDebutTravaux = this.formatDate(this.demande.dateDebutTravaux);
  }
  if (this.demande.dateFinTravaux) {
    payload.dateFinTravaux = this.formatDate(this.demande.dateFinTravaux);
  }

  this.demandeService.saveSuivi(payload).subscribe({
    next: () => {
      alert("✔️ التتبع تم الحفظ بنجاح");
      this.dialogRef.close();
    },
    error: (err) => console.error("Erreur saveSuivi :", err)
  });
}

formatDate(date: any): string {
  const d = new Date(date);
  return d.toISOString().split('T')[0]; // renvoie YYYY-MM-DD
}

  /** Fermer le popup */
  close(): void {
    this.dialogRef.close();
  }
}
