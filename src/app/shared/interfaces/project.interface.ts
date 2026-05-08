export type ProjectStatus =
  | 'PLANNED'
  | 'APPROVED'
  | 'IN_PROGRESS'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'PAUSED';

export interface ProjectUser {
  id: string;
  name: string;
  email: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  expectedStartDate?: string;
  expectedEndDate?: string;
  status: ProjectStatus;
  responsibleId: string;
  responsible?: ProjectUser;
  createdAt: string;
  updatedAt: string;
  _count?: { tasks: number; tickets: number };
}

export interface CreateProjectDto {
  name: string;
  description?: string;
  expectedStartDate?: string;
  expectedEndDate?: string;
  status?: ProjectStatus;
  responsibleId: string;
}

export type UpdateProjectDto = Partial<CreateProjectDto>;
