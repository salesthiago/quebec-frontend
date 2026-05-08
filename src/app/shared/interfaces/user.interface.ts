export interface User {
  id: string;
  name: string;
  email: string;
}

export type NameRole = 'ADMINISTRATOR' | 'DEFAULT' | 'SUPER'
export type StatusUser = 'ACTIVE' | 'DISABLED'


export interface CreateUserDto {
  name: string;
  password?: string;
  email: string;
  status?: StatusUser;
}

export type UpdateUserDto = Partial<CreateUserDto>;
