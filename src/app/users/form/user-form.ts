import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { UserService } from '../../core/services/user.service';
import { NameRole, StatusUser } from '../../shared/interfaces/user.interface';

@Component({
  selector: 'app-user-form',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    SelectModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './user-form.html',
  styleUrl: './user-form.css',
})
export class UserForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);
  private messageService = inject(MessageService);

  userId = signal<string | null>(null);
  isEdit = signal(false);
  loading = signal(false);
  saving = signal(false);

  readonly roleOptions: { label: string; value: NameRole }[] = [
    { label: 'Padrão', value: 'DEFAULT' },
    { label: 'Administrador', value: 'ADMINISTRATOR' },
    { label: 'Super Admin', value: 'SUPER' },
  ];

  readonly statusOptions: { label: string; value: StatusUser }[] = [
    { label: 'Ativo', value: 'ACTIVE' },
    { label: 'Desativado', value: 'DISABLED' },
  ];

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['DEFAULT' as NameRole],
    status: ['ACTIVE' as StatusUser],
  });

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.userId.set(id);
      this.isEdit.set(true);
      this.form.get('password')?.clearValidators();
      this.form.get('password')?.updateValueAndValidity();
      await this.loadUser(id);
    }
  }

  async loadUser(id: string) {
    this.loading.set(true);
    try {
      const user = await this.userService.findById(id);
      this.form.patchValue({
        name: user.name,
        email: user.email,
        role: (user as any).role ?? 'DEFAULT',
        status: (user as any).status ?? 'ENABLED',
      });
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao carregar usuário.' });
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
    const { name, email, password, role, status } = this.form.value;

    try {
      if (this.isEdit()) {
        const payload: any = { name: name!, email: email!, role: role!, status: status! };
        if (password) payload.password = password;
        await this.userService.update(this.userId()!, payload);
        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Usuário atualizado com sucesso.' });
      } else {
        await this.userService.create({ name: name!, email: email!, password: password!, role: role! } as any);
        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Usuário criado com sucesso.' });
      }
      setTimeout(() => this.router.navigate(['/users']), 1500);
    } catch (err: any) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: err?.error?.message ?? 'Falha ao salvar usuário.',
      });
    } finally {
      this.saving.set(false);
    }
  }

  goBack() {
    this.router.navigate(['/users']);
  }
}
