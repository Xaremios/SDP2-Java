import supertest from 'supertest';
import type {Server} from '../../src/createServer';
import createServer from '../../src/createServer';
import {prisma} from '../../src/data';
import {hashPassword} from '../../src/core/password';

export default function withServer(setter: (s: supertest.Agent) => void): void {
  let server: Server;

  beforeAll(async () => {
    server = await createServer();
    const passwordHash = await hashPassword('kaas');
    await prisma.user.createMany({
      data: [
        {
          id: 1,
          active: true,
          dob: new Date(1743348479363).toISOString(),
          email: 'test@test.com',
          firstname: 'Test',
          lastname: 'user',
          password: passwordHash,
          phone: '4677356732',
          role: 'ADMINISTRATOR',
          city: 'Stad',
          country: 'land',
          street: 'straat',
          streetnumber: 12,
          zipcode: 2357,
        },
        {

          id: 2,
          active: true,
          dob: new Date(1743348479363).toISOString(),
          email: 'test2@test.com',
          firstname: 'Test',
          lastname: 'user2',
          password: passwordHash,
          phone: '4677356732',
          role: 'RESPONSIBLE',
          city: 'Stad',
          country: 'land',
          street: 'straat',
          streetnumber: 12,
          zipcode: 2357,
        },
      ],
    });

    await prisma.site.createMany({
      data: [ {
        id: 1,
        active: true,
        name: 'test',
        responsible_id: 2,
      },
      ],
    });

    await prisma.user.update(
      {
        where: {
          id: 1,
        },
        data: {
          site_id: 1,
        },
      });
    await prisma.user.update(
      {
        where: {
          id: 2,
        },
        data: {
          site_id: 1,
        },
      });

    setter(supertest(server.getApp().callback()));
  });

  afterAll(async () => {
    await prisma.user.updateMany({
      data: {
        site_id: null,
      },
    });
    await prisma.site.deleteMany();
    await prisma.user.deleteMany();
    await server.stop();
  });
}
