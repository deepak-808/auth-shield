import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { ICryptoProvider } from '../interfaces/crypto-provider.interface';

export class BcryptProvider implements ICryptoProvider {
  async hash(data: string | Buffer): Promise<string> {
    return bcrypt.hash(data, 10);
  }

  async compare(data: string | Buffer, encrypted: string): Promise<boolean> {
    return bcrypt.compare(data, encrypted);
  }

  randomBytes(size: number): string {
    return crypto.randomBytes(size).toString('hex');
  }
}
