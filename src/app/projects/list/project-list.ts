import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { ProjectService } from '../../core/services/project.service';
import { Project, ProjectStatus } from '../../shared/interfaces/project.interface';

@Component({
  selector: 'app-project-list',
  imports: [
    DatePipe,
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
  templateUrl: './project-list.html',
  styleUrl: './project-list.css',
})
export class ProjectList implements OnInit {
  private projectService = inject(ProjectService);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  projects = signal<Project[]>([]);
  loading = signal(false);
  totalRecords = signal(0);
  searchQuery = '';

  readonly statusLabels: Record<ProjectStatus, string> = {
    PLANNED: 'Planejado',
    APPROVED: 'Aprovado',
    IN_PROGRESS: 'Em andamento',
    CANCELLED: 'Cancelado',
    COMPLETED: 'Concluído',
    PAUSED: 'Pausado',
  };

  readonly statusSeverities: Record<ProjectStatus, 'secondary' | 'info' | 'success' | 'warn' | 'danger' | 'contrast'> = {
    PLANNED: 'secondary',
    APPROVED: 'info',
    IN_PROGRESS: 'contrast',
    CANCELLED: 'danger',
    COMPLETED: 'success',
    PAUSED: 'warn',
  };

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.loading.set(true);
    try {
      const res = await this.projectService.findAll({
        search: this.searchQuery || undefined,
      });
      const list = Array.isArray(res) ? res : (res.data ?? res);
      this.projects.set(list);
      this.totalRecords.set(Array.isArray(res) ? res.length : (res.total ?? list.length));
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao carregar projetos.' });
    } finally {
      this.loading.set(false);
    }
  }

  onSearch() {
    this.load();
  }

  onCreate() {
    this.router.navigate(['/projects/new']);
  }

  onView(id: string) {
    this.router.navigate(['/projects', id]);
  }

  onEdit(id: string) {
    this.router.navigate(['/projects', id, 'edit']);
  }

  onDelete(id: string) {
    this.confirmationService.confirm({
      message: 'Deseja realmente excluir este projeto?',
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',
      accept: async () => {
        try {
          await this.projectService.remove(id);
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Projeto excluído.' });
          await this.load();
        } catch {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao excluir projeto.' });
        }
      },
    });
  }

  getStatusLabel(status: string): string {
    return this.statusLabels[status as ProjectStatus] ?? status;
  }

  getStatusSeverity(status: string) {
    return this.statusSeverities[status as ProjectStatus];
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
