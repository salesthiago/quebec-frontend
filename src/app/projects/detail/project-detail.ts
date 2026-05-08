import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { UserOption, UserService } from '../../core/services/user.service';
import { Project, ProjectStatus } from '../../shared/interfaces/project.interface';
import { Task, TaskStatus } from '../../shared/interfaces/task.interface';

@Component({
  selector: 'app-project-detail',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    ButtonModule,
    CardModule,
    ConfirmDialogModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    TableModule,
    TabsModule,
    TagModule,
    TextareaModule,
    ToastModule,
    TooltipModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './project-detail.html',
  styleUrl: './project-detail.css',
})
export class ProjectDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private userService = inject(UserService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private fb = inject(FormBuilder);

  project = signal<Project | null>(null);
  tasks = signal<Task[]>([]);
  users = signal<UserOption[]>([]);
  loading = signal(true);
  tasksLoading = signal(false);
  taskDialogVisible = signal(false);
  savingTask = signal(false);
  editingTaskId = signal<string | null>(null);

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

  readonly taskStatusOptions: { label: string; value: TaskStatus }[] = [
    { label: 'Planejado', value: 'PLANNED' },
    { label: 'Em andamento', value: 'IN_PROGRESS' },
    { label: 'Pausado', value: 'PAUSED' },
    { label: 'Concluído', value: 'COMPLETED' },
    { label: 'Cancelado', value: 'CANCELLED' },
  ];

  readonly taskStatusLabels: Record<TaskStatus, string> = {
    PLANNED: 'Planejado',
    IN_PROGRESS: 'Em andamento',
    PAUSED: 'Pausado',
    CANCELLED: 'Cancelado',
    COMPLETED: 'Concluído',
  };

  readonly taskStatusSeverities: Record<TaskStatus, 'secondary' | 'info' | 'success' | 'warn' | 'danger' | 'contrast'> = {
    PLANNED: 'secondary',
    IN_PROGRESS: 'contrast',
    PAUSED: 'warn',
    CANCELLED: 'danger',
    COMPLETED: 'success',
  };

  taskForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    responsibleId: ['', Validators.required],
    status: ['PLANNED' as TaskStatus, Validators.required],
  });

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    await Promise.all([this.loadProject(id), this.loadUsers()]);
  }

  async loadProject(id: string) {
    this.loading.set(true);
    try {
      const project = await this.projectService.findById(id);
      this.project.set(project);
      await this.loadTasks(id);
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao carregar projeto.' });
    } finally {
      this.loading.set(false);
    }
  }

  async loadTasks(projectId: string) {
    this.tasksLoading.set(true);
    try {
      const tasks = await this.taskService.findAll({ projectId });
      this.tasks.set(tasks);
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao carregar tarefas.' });
    } finally {
      this.tasksLoading.set(false);
    }
  }

  async loadUsers() {
    try {
      const res = await this.userService.findAll();
      this.users.set(Array.isArray(res) ? res : (res.data ?? []));
    } catch {
      // silently fail — user list is not critical
    }
  }

  openNewTaskDialog() {
    this.editingTaskId.set(null);
    this.taskForm.reset({ status: 'PLANNED' });
    this.taskDialogVisible.set(true);
  }

  openEditTaskDialog(task: Task) {
    this.editingTaskId.set(task.id);
    this.taskForm.patchValue({
      title: task.title,
      description: task.description ?? '',
      responsibleId: task.responsibleId,
      status: task.status,
    });
    this.taskDialogVisible.set(true);
  }

  async saveTask() {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }
    this.savingTask.set(true);
    const { title, description, responsibleId, status } = this.taskForm.value;
    try {
      if (this.editingTaskId()) {
        await this.taskService.update(this.editingTaskId()!, {
          title: title!,
          description: description || undefined,
          responsibleId: responsibleId!,
          status: status!,
        });
        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Tarefa atualizada.' });
      } else {
        await this.taskService.create({
          title: title!,
          description: description || undefined,
          projectId: this.project()!.id,
          responsibleId: responsibleId!,
          status: status!,
        });
        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Tarefa criada.' });
      }
      this.taskDialogVisible.set(false);
      await this.loadTasks(this.project()!.id);
    } catch (err: any) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: err?.error?.message ?? 'Falha ao salvar tarefa.',
      });
    } finally {
      this.savingTask.set(false);
    }
  }

  confirmDeleteTask(id: string) {
    this.confirmationService.confirm({
      message: 'Deseja realmente excluir esta tarefa?',
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',
      accept: async () => {
        try {
          await this.taskService.remove(id);
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Tarefa excluída.' });
          await this.loadTasks(this.project()!.id);
        } catch {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao excluir tarefa.' });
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

  getTaskStatusLabel(status: string): string {
    return this.taskStatusLabels[status as TaskStatus] ?? status;
  }

  getTaskStatusSeverity(status: string) {
    return this.taskStatusSeverities[status as TaskStatus];
  }

  isFieldInvalid(field: string): boolean {
    const control = this.taskForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  goBack() {
    this.router.navigate(['/projects']);
  }

  editProject() {
    this.router.navigate(['/projects', this.project()!.id, 'edit']);
  }
}
