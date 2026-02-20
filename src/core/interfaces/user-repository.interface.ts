import { User } from '../../users/schemas/user.schema';

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(userData: Partial<User>): Promise<User>;
  update(id: string, data: Partial<User>): Promise<User | null>;
  findByVerificationToken(token: string): Promise<User | null>;
  findByResetPasswordToken(token: string): Promise<User | null>;
}
