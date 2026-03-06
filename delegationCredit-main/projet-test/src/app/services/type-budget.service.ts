import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class TypeBudgetService {

  apiUrl = `${environment.apiUrl}/parametrage/type-budgets`;

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<any[]>(this.apiUrl);
  }

  add(type: any) {
    return this.http.post(this.apiUrl, type);
  }

  delete(id: number) {
    return this.http.delete(this.apiUrl + "/" + id);
  }
}
