export interface ICryptoProvider {
  hash(data: string | Buffer): Promise<string>;
  compare(data: string | Buffer, encrypted: string): Promise<boolean>;
  randomBytes(size: number): string;
}
