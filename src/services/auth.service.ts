import { prisma } from '../prisma/client';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { HttpError } from '../utils/httpError';

interface Credentials {
  email: string;
  password: string;
}

interface RegisterInput extends Credentials {
  name: string;
}

const publicUser = (u: {
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
}) => ({
  id: u.id,
  email: u.email,
  name: u.name,
  createdAt: u.createdAt,
});

export const registerUser = async ({ email, password, name }: RegisterInput) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new HttpError(409, 'Email already registered');
  }

  const hashed = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, password: hashed, name: name.trim() },
  });

  const token = signToken({ sub: user.id, email: user.email });
  return { user: publicUser(user), token };
};

export const loginUser = async ({ email, password }: Credentials) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new HttpError(401, 'Invalid credentials');

  const ok = await comparePassword(password, user.password);
  if (!ok) throw new HttpError(401, 'Invalid credentials');

  const token = signToken({ sub: user.id, email: user.email });
  return { user: publicUser(user), token };
};

export const getCurrentUser = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new HttpError(404, 'User not found');
  return publicUser(user);
};
