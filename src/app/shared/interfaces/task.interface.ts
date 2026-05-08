export type TaskStatus = 'PLANNED' | 'IN_PROGRESS' | 'PAUSED' | 'CANCELLED' | 'COMPLETED';

export interface TaskUser {
  id: string;
  name: string;
  email: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  projectId: string;
  responsibleId: string;
  responsible?: TaskUser;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  projectId: string;
  responsibleId: string;
  status?: TaskStatus;
}

export type UpdateTaskDto = Partial<Omit<CreateTaskDto, 'projectId'>>;
