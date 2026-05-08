import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-shell',
  imports: [RouterModule, AvatarModule, ButtonModule, TooltipModule],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
})
export class Shell implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser = this.authService.currentUser;

  isAdmin = computed(() => {
    const role = this.currentUser()?.role;
    return role === 'ADMINISTRATOR' || role === 'SUPER';
  });

  userInitials = computed(() => {
    const name = this.currentUser()?.name ?? '';
    return name
      .trim()
      .split(/\s+/)
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  });

  roleLabel = computed(() => {
    const labels: Record<string, string> = {
      ADMINISTRATOR: 'Administrador',
      SUPER: 'Super Admin',
      DEFAULT: 'Usuário',
    };
    return labels[this.currentUser()?.role ?? ''] ?? 'Usuário';
  });

  pageTitle = signal('');

  readonly navItems = [
    { path: '/dashboard', icon: 'pi-home', label: 'Dashboard' },
    { path: '/projects', icon: 'pi-briefcase', label: 'Projetos' },
    { path: '/tickets', icon: 'pi-ticket', label: 'Tickets' },
  ];

  private readonly pageTitles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/projects': 'Projetos',
    '/tickets': 'Tickets',
    '/users': 'Usuários',
  };

  ngOnInit() {
    this.updateTitle(this.router.url);
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(e => this.updateTitle((e as NavigationEnd).url));
  }

  private updateTitle(url: string) {
    const base = '/' + url.split('/')[1];
    this.pageTitle.set(this.pageTitles[base] ?? '');
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
