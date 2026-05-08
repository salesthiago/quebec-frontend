import { Component, inject, OnInit, signal } from '@angular/core';
import { UserService } from '../../core/services/user.service';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { NameRole, StatusUser, User } from '../../shared/interfaces/user.interface';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-list',
  imports: [
    FormsModule,
    ButtonModule,
    ConfirmDialogModule,
    InputTextModule,
    TableModule,
    TagModule,
    ToastModule,
    TooltipModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css',
})
export class UserList {
  private userService = inject(UserService);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  users = signal<User[]>([]);
  loading = signal(false);
  totalRecords = signal(0);
  searchQuery = '';

  readonly statusLabels: Record<StatusUser, string> = {
    ACTIVE: 'Ativo',
    DISABLED: 'Desativado',
  };

  readonly nameRole: Record<NameRole, string> = {
    ADMINISTRATOR: 'Administrador',
    DEFAULT: 'Padrão',
    SUPER: 'Super'
  };

   readonly statusSeverities: Record<StatusUser, 'secondary' | 'info' | 'success' | 'warn' | 'danger' | 'contrast'> = {
      ACTIVE: 'success',
      DISABLED: 'danger',
    };

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.loading.set(true);
    try {
      const res = await this.userService.findAll({
        search: this.searchQuery || undefined,
      });
      const list = Array.isArray(res) ? res : (res.data ?? res);
      this.users.set(list);
      this.totalRecords.set(Array.isArray(res) ? res.length : (res.total ?? list.length));
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao carregar usuarios.' });
    } finally {
      this.loading.set(false);
    }
  }

  onSearch() {
    this.load();
  }

  onCreate() {
    this.router.navigate(['/users/new']);
  }

  onView(id: string) {
    this.router.navigate(['/users', id]);
  }

  onEdit(id: string) {
    this.router.navigate(['/users', id, 'edit']);
  }

  getStatusLabel(status: string): string {
    return this.statusLabels[status as StatusUser] ?? status;
  }

  getStatusSeverity(status: string) {
    return this.statusSeverities[status as StatusUser];
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
