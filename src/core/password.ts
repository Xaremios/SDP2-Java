import { SHA256 } from 'crypto-js';

export const hashPassword = async (password: string): Promise<string> => {
  return SHA256(password).toString();
};

export const verifyPassword = async (password: string, passwordHash: string): Promise<boolean> => {
  return SHA256(password).toString() == passwordHash;
};
