import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { ProjectService } from '../../core/services/project.service';
import { UserOption, UserService } from '../../core/services/user.service';
import { ProjectStatus } from '../../shared/interfaces/project.interface';

@Component({
  selector: 'app-project-form',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    CardModule,
    DatePickerModule,
    InputTextModule,
    SelectModule,
    TextareaModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './project-form.html',
  styleUrl: './project-form.css',
})
export class ProjectForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private userService = inject(UserService);
  private messageService = inject(MessageService);

  projectId = signal<string | null>(null);
  isEdit = signal(false);
  loading = signal(false);
  saving = signal(false);
  users = signal<UserOption[]>([]);

  readonly statusOptions: { label: string; value: ProjectStatus }[] = [
    { label: 'Planejado', value: 'PLANNED' },
    { label: 'Aprovado', value: 'APPROVED' },
    { label: 'Em andamento', value: 'IN_PROGRESS' },
    { label: 'Pausado', value: 'PAUSED' },
    { label: 'Concluído', value: 'COMPLETED' },
    { label: 'Cancelado', value: 'CANCELLED' },
  ];

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    status: ['PLANNED' as ProjectStatus, Validators.required],
    responsibleId: ['', Validators.required],
    expectedStartDate: [null as Date | null],
    expectedEndDate: [null as Date | null],
  });

  async ngOnInit() {
    await this.loadUsers();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.projectId.set(id);
      this.isEdit.set(true);
      await this.loadProject(id);
    }
  }

  async loadUsers() {
    try {
      const res = await this.userService.findAll();
      this.users.set(Array.isArray(res) ? res : (res.data ?? []));
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao carregar usuários.' });
    }
  }

  async loadProject(id: string) {
    this.loading.set(true);
    try {
      const project = await this.projectService.findById(id);
      this.form.patchValue({
        name: project.name,
        description: project.description ?? '',
        status: project.status,
        responsibleId: project.responsibleId,
        expectedStartDate: project.expectedStartDate ? new Date(project.expectedStartDate) : null,
        expectedEndDate: project.expectedEndDate ? new Date(project.expectedEndDate) : null,
      });
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao carregar projeto.' });
    } finally {
      this.loading.set(false);
    }
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!(control?.invalid && control?.touched);
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const { name, description, status, responsibleId, expectedStartDate, expectedEndDate } = this.form.value;

    const payload = {
      name: name!,
      description: description || undefined,
      status: status!,
      responsibleId: responsibleId!,
      expectedStartDate: expectedStartDate ? (expectedStartDate as Date).toISOString() : undefined,
      expectedEndDate: expectedEndDate ? (expectedEndDate as Date).toISOString() : undefined,
    };

    try {
      if (this.isEdit()) {
        await this.projectService.update(this.projectId()!, payload);
        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Projeto atualizado com sucesso.' });
      } else {
        await this.projectService.create(payload);
        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Projeto criado com sucesso.' });
      }
      setTimeout(() => this.router.navigate(['/projects']), 1500);
    } catch (err: any) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: err?.error?.message ?? 'Falha ao salvar projeto.',
      });
    } finally {
      this.saving.set(false);
    }
  }

  goBack() {
    this.router.navigate(['/projects']);
  }
}
