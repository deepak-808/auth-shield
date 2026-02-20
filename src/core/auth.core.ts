import { IUserRepository } from './interfaces/user-repository.interface';
import { ICryptoProvider } from './interfaces/crypto-provider.interface';
import { RegisterDto } from '../../auth/dto/register.dto';
import { User } from '../../users/schemas/user.schema';

export interface IAuthConfig {
  secret: string;
  expiresIn: string | number;
}

export class AuthCore {
  constructor(
    private userRepository: IUserRepository,
    private cryptoProvider: ICryptoProvider,
  ) {}

  async register(registerDto: RegisterDto): Promise<User> {
    const existingUser = await this.userRepository.findByEmail(
      registerDto.email,
    );
    if (existingUser) {
      throw new Error('Email already in use');
    }

    const hashedPassword = await this.cryptoProvider.hash(registerDto.password);
    const user = await this.userRepository.create({
      ...registerDto,
      password: hashedPassword,
    });

    return user;
  }

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.userRepository.findByEmail(email);
    if (user && (await this.cryptoProvider.compare(pass, user.password))) {
      // Return user without password (handled by caller or helper)
      const { password, ...result } = user as any;
      return result as User;
    }
    return null;
  }
}
