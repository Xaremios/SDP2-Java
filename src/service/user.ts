import type { User, UserCreateInput, PublicUser } from '../types/user';
import { hashPassword, verifyPassword } from '../core/password';
import { prisma } from '../data';
import ServiceError from '../core/serviceError';
import jwt from 'jsonwebtoken';
import { getLogger } from '../core/logging';
import { generateJWT, verifyJWT } from '../core/jwt';
import type { SessionInfo } from '../types/auth';

const makeExposedUser = ({
  id,
  active,
  dob,
  email,
  firstname,
  lastname,
  role,
  phone,
  box,
  city,
  country,
  street,
  streetnumber,
  zipcode,
  site_id,
}: User): PublicUser => ({
  id,
  active,
  dob,
  email,
  firstname,
  lastname,
  role,
  phone,
  box,
  city,
  country,
  street,
  streetnumber,
  zipcode,
  site_id,
});

export const register = async ({
  active,
  dob,
  email,
  firstname,
  lastname,
  role,
  phone,
  box,
  city,
  country,
  street,
  streetnumber,
  zipcode,
  site_id,
  password,
}: UserCreateInput): Promise<PublicUser> => {
  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      firstname,
      lastname,
      active,
      box,
      city,
      country,
      dob,
      email,
      phone,
      role,
      street,
      streetnumber,
      zipcode,
      site_id,
      password: passwordHash,
    },
  });

  return makeExposedUser(user);
};

export const login = async (
  email: string,
  password: string,
): Promise<string> => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    // DO NOT expose we don't know the user
    throw ServiceError.unauthorized(
      'The given email and password do not match',
    );
  }

  const passwordValid = await verifyPassword(password, user.password);

  if (!passwordValid) {
    // DO NOT expose we know the user but an invalid password was given
    throw ServiceError.unauthorized(
      'The given email and password do not match',
    );
  }

  return await generateJWT(user);
};

export const getAll = async (role?: string): Promise<PublicUser[]> => {
  const whereClause = role ? { role } : {};
  const users = await prisma.user.findMany({ where: whereClause });

  return users.map(makeExposedUser);
};

export const getById = async (id: number): Promise<PublicUser> => {
  const user = await prisma.user.findUnique({ where: { id } });

  getLogger().warn(id);
  getLogger().warn(user);
  
  if (!user) {
    throw ServiceError.notFound('No user with this id exists');
  }

  return makeExposedUser(user);
};

export const checkAndParseSession = async (
  authHeader?: string,
): Promise<SessionInfo> => {
  if (!authHeader) {
    throw ServiceError.unauthorized('You need to be signed in');
  }

  if (!authHeader.startsWith('Bearer ')) {
    throw ServiceError.unauthorized('Invalid authentication token');
  }

  const authToken = authHeader.substring(7);

  try {
    const { role, sub } = await verifyJWT(authToken);

    return {
      userId: Number(sub),
      role,
    };
  } catch (error: any) {
    getLogger().error(error.message, { error });

    if (error instanceof jwt.TokenExpiredError) {
      throw ServiceError.unauthorized('The token has expired');
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw ServiceError.unauthorized(
        `Invalid authentication token: ${error.message}`,
      );
    } else {
      throw ServiceError.unauthorized(error.message);
    }
  }
};

// export const checkRole = (role: string, userRole: string): void => {
//   const hasPermission = userRole == role;

//   if (!hasPermission) {
//     throw ServiceError.forbidden(
//       'You are not allowed to view this part of the application',
//     );
//   }
// };

export const checkRole = (roles: string[], userRole: string): void => {
  const hasPermission = roles.includes(userRole);

  if (!hasPermission) {
    throw ServiceError.forbidden(
      'You are not allowed to view this part of the application',
    );
  }
};

export const checkUserExists = async (id: number) => {
  const count = await prisma.user.count({
    where: {
      id,
    },
  });

  if (count === 0) {
    throw ServiceError.notFound('No user with this id exists');
  }
};