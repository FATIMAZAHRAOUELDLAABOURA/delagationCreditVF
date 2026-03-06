import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Demande } from '../models/demande.model';
import { environment } from 'src/environments/environment.prod';

// ✅ Interface locale pour représenter ton enum RubriqueType
export interface RubriqueType {
  name: string;      // le nom Java de l'enum, ex: MATERIEL_BUREAU
  nomArabe: string;  // le libellé arabe, ex: معدات المكتب
}
@Injectable({
  providedIn: 'root'
})
export class DemandeService {

  
  private apiUrl = `${environment.apiUrl}/demandes`; 
  private rubriqueUrl = `${environment.apiUrl}/api/demandes/rubriques-types`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Demande[]> {
    return this.http.get<Demande[]>(this.apiUrl);
  }

  create(demande: Demande): Observable<Demande> {
    return this.http.post<Demande>(this.apiUrl, demande);
  }

  getAllRubriqueType(): Observable<RubriqueType[]> {
    return this.http.get<RubriqueType[]>(this.rubriqueUrl);
  }

  update(id: number, demande: any): Observable<any> {
  return this.http.put(`${this.apiUrl}/${id}`, demande);
  }
  updateByCentral(demande: any): Observable<any> {
  return this.http.put(`${this.apiUrl}/central/${demande.idDemande}`, demande);
  }
  validerDemande(id: number) {
  return this.http.put(`${this.apiUrl}/valider/${id}`, null);
  }
  rejeterDemande(id: number) {
  return this.http.put(`${this.apiUrl}/rejeter/${id}`, null);
  }
changerDecision(id: number, decision: 'VALIDEE' | 'REJETEE' | 'SURSEOIR') {
  return this.http.put(
    `${this.apiUrl}/decision/${id}?decision=${decision}`,
    null
  );
}


  updateEtat(id: number, nouvelEtat: string): Observable<Demande> {
    return this.http.patch<Demande>(`${this.apiUrl}/etat/${id}`, nouvelEtat);
  }
  updateSuiviEnvoye(idDemande: number, envoye: boolean): Observable<any> {
  return this.http.put(`${this.apiUrl}/updateSuiviEnvoye/${idDemande}?envoye=${envoye}`, {});
}
getSuivisEnvoyes(): Observable<Demande[]> {
  return this.http.get<Demande[]>(`${this.apiUrl}/suivilist`);
}
saveSuivi(demande: Demande) {
  return this.http.put(`${this.apiUrl}/suivi/${demande.idDemande}`, demande);
}
 getById(id: number): Observable<Demande> {
       return this.http.get<Demande>(`${this.apiUrl}/id/${id}`);
     }

delete(id: number): Observable<void> {
  return this.http.delete<void>(`${this.apiUrl}/${id}`);
}
// 🟦 Fonction de chargement corrigée
getEtatRegion(region: string, annee: string): Observable<any> {
  // Encoder la région pour que l'URL soit valide
  const encodedRegion = encodeURIComponent(region);
  const url = `${this.apiUrl}/etat-region?region=${encodedRegion}&annee=${annee}`;
  return this.http.get<any>(url);
}

  downloadWord(region: string, annee: string) {
    const params = new HttpParams()
      .set('region', region)
      .set('annee', annee);

    return this.http.get(
      `${this.apiUrl}/etat-region/word`,
      { params, responseType: 'blob' }
    );
  }


donnerOpinion(idDemande: number, opinion: any) {
  const token = localStorage.getItem('token'); // récupère ton JWT
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  });

  return this.http.post(`${this.apiUrl}/${idDemande}/opinions`, opinion, { headers });
}


}
