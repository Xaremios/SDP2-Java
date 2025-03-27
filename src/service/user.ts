import type { User, UserCreateInput, PublicUser } from '../types/user';
import { hashPassword, verifyPassword } from '../core/password';
import { prisma } from '../data';
import { generateJWT } from '../core/jwt';
import ServiceError from '../core/serviceError';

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
  const user = await prisma.user.findFirst({ where: { email } });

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
