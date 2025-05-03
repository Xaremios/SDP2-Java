import type supertest from 'supertest';

/**
 * Logs in a user with the given email and the default password 'kaas'.
 * @param supertest - The supertest agent.
 * @param email - The email of the user to log in.
 * @returns A Promise resolving to the Bearer token.
 */
async function loginUser(supertest: supertest.Agent, email: string): Promise<string> {
  const response = await supertest.post('/api/sessions').send({
    email,
    password: 'kaas',
  });

  if (response.statusCode !== 200) {
    throw new Error(response.body.message || `Login failed for ${email}`);
  }

  return `Bearer ${response.body.token}`;
}

/**
 * Logs in as an Administrator.
 * @param supertest - The supertest agent.
 * @returns A Promise resolving to the Bearer token.
 */
export async function loginAdmin(supertest: supertest.Agent): Promise<string> {
  return loginUser(supertest, 'admin@example.com');
}

/**
 * Logs in as a Manager.
 * @param supertest - The supertest agent.
 * @returns A Promise resolving to the Bearer token.
 */
export async function loginManager(supertest: supertest.Agent): Promise<string> {
  return loginUser(supertest, 'manager@example.com');
}

/**
 * Logs in as a Responsible.
 * @param supertest - The supertest agent.
 * @returns A Promise resolving to the Bearer token.
 */
export async function loginResponsible(supertest: supertest.Agent): Promise<string> {
  return loginUser(supertest, 'responsible@example.com');
}

/**
 * Logs in as a Technician.
 * @param supertest - The supertest agent.
 * @returns A Promise resolving to the Bearer token.
 */
export async function loginTechnician(supertest: supertest.Agent): Promise<string> {
  return loginUser(supertest, 'technician@example.com');
}

/**
 * Generic login function.
 * Currently defaults to logging in as Admin.
 * @param supertest - The supertest agent.
 * @returns A Promise resolving to the Bearer token.
 */
export async function login(supertest: supertest.Agent): Promise<string> {
  return loginAdmin(supertest);
}
