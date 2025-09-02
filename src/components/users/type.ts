export type UserStatus = 'active' | 'inactive';

export interface UserType {
  id: number;
  username: string;
  password: string;
  status: UserStatus;
}

export type UserFilterStatusType = 'all' | UserStatus;