import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () => import('./auth/login/login').then(m => m.Login),
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell').then(m => m.Shell),
    children: [
      {
        path: 'dashboard',
        data: { title: 'Dashboard' },
        loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard),
      },
      {
        path: 'projects',
        children: [
          {
            path: '',
            loadComponent: () => import('./projects/list/project-list').then(m => m.ProjectList),
          },
          {
            path: 'new',
            loadComponent: () => import('./projects/form/project-form').then(m => m.ProjectForm),
          },
          {
            path: ':id',
            loadComponent: () => import('./projects/detail/project-detail').then(m => m.ProjectDetail),
          },
          {
            path: ':id/edit',
            loadComponent: () => import('./projects/form/project-form').then(m => m.ProjectForm),
          },
        ],
      },
      {
        path: 'tickets',
        data: { title: 'Tickets' },
        children: [
          {
            path: '',
            loadComponent: () => import('./users/list/user-list').then(m => m.UserList),
          },
          {
            path: 'new',
            loadComponent: () => import('./users/form/user-form').then(m => m.UserForm),
          },
          {
            path: ':id',
            loadComponent: () => import('./users/form/user-form').then(m => m.UserForm),
          }
        ],
      },
      {
        path: 'users',
        canActivate: [adminGuard],
        data: { title: 'Usuários' },
        children: [
          {
            path: '',
            loadComponent: () => import('./users/list/user-list').then(m => m.UserList),
          },
          {
            path: 'new',
            loadComponent: () => import('./users/form/user-form').then(m => m.UserForm),
          },
          {
            path: ':id/edit',
            loadComponent: () => import('./users/form/user-form').then(m => m.UserForm),
          },
        ],
      },
      { path: 'home', redirectTo: 'dashboard' },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
];
