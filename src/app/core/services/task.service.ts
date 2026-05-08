import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateTaskDto, Task, UpdateTaskDto } from '../../shared/interfaces/task.interface';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/tasks`;

  findAll(params?: { projectId?: string; status?: string; responsibleId?: string }): Promise<Task[]> {
    return firstValueFrom(this.http.get<Task[]>(this.base, { params: params as Record<string, string> }));
  }

  findById(id: string): Promise<Task> {
    return firstValueFrom(this.http.get<Task>(`${this.base}/${id}`));
  }

  create(data: CreateTaskDto): Promise<Task> {
    return firstValueFrom(this.http.post<Task>(this.base, data));
  }

  update(id: string, data: UpdateTaskDto): Promise<Task> {
    return firstValueFrom(this.http.put<Task>(`${this.base}/${id}`, data));
  }

  remove(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.base}/${id}`));
  }
}
