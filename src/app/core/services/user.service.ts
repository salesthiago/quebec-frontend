import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateUserDto, UpdateUserDto, User } from '../../shared/interfaces/user.interface';

export interface UserOption {
  id: string;
  name: string;
  email: string;
}

@Injectable({ providedIn: 'root' })

export class UserService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/users`;

  findAll(params?: { search?: string; status?: string; page?: number; limit?: number }) {
     let p = new HttpParams();
    if (params?.search) p = p.set('search', params.search);
    if (params?.status) p = p.set('status', params.status);
    if (params?.page != null) p = p.set('page', String(params.page));
    if (params?.limit != null) p = p.set('limit', String(params.limit));
    return firstValueFrom(this.http.get<any>(this.apiUrl, { params: p }));
  }

   findById(id: string) {
      return firstValueFrom(this.http.get<User>(`${this.apiUrl}/${id}`));
    }
  
    create(data: CreateUserDto) {
      return firstValueFrom(this.http.post<User>(this.apiUrl, data));
    }
  
    update(id: string, data: UpdateUserDto) {
      return firstValueFrom(this.http.put<User>(`${this.apiUrl}/${id}`, data));
    }
  
    remove(id: string) {
      return firstValueFrom(this.http.delete(`${this.apiUrl}/${id}`));
    }
}
