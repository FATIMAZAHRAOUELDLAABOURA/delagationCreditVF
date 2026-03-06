import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from '../models/user';
import { environment } from 'src/environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class UserService {

   private deleteURL = `${environment.apiUrl}/users/delete`;
   private updateURL = `${environment.apiUrl}/users/update`;
   private getURL = `${environment.apiUrl}/users/getUser`;
   private allUrl = `${environment.apiUrl}/users/all`;

constructor(private httpClient: HttpClient) { }
 
   deleteUser(id :number): Observable<Object>
     {
         return this.httpClient.delete(`${this.deleteURL}/${id}`);
     }
     updateUser(id: number, data: any): Observable<Object>
     {
       return this.httpClient.put(`${this.updateURL}/${id}`,data);
     }
     getUsers(): Observable<User[]>{
       return this.httpClient.get<User[]>(`${this.allUrl}`);
     }
  
     getUserById(id: number): Observable<User> {
       return this.httpClient.get<User>(`${this.getURL}/${id}`);
     }
}
