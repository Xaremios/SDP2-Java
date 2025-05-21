import supertest from 'supertest';
import type {Server} from '../../src/createServer';
import createServer from '../../src/createServer';
import {prisma} from '../../src/data';
import {hashPassword} from '../../src/core/password';
import Role from '../../src/core/roles';

export let adminUserId: number;
export let managerUserId: number;
export let responsibleUserId: number;
export let technicianUserId: number;
export let site1Id: number;
export let site2Id: number;
export let machine1Id: number;
export let machine2Id: number;
export let maintenance1Id: number;
export let maintenance2Id: number;
export let maintenance3Id: number;

const today = new Date();
const year = today.getFullYear();
const month = today.getMonth(); // Let op: 0-based!
const day = today.getDate();

/**
 * Sets up a test server and data before tests run.
 * @param setter - A function to receive the supertest agent.
 */
export default function withServer(setter: (s: supertest.Agent) => void): void {
  let server: Server;

  beforeAll(async () => {
    server = await createServer();
    const passwordHash = await hashPassword('kaas');

    adminUserId = (await prisma.user.create({
      data: {
        active: true,
        dob: new Date(2000, 1, 1).toISOString(),
        email: 'admin@example.com',
        firstname: 'Admin',
        lastname: 'LastName',
        password: passwordHash,
        phone: '1111111111',
        role: Role.ADMINISTRATOR,
        city: 'AdminCity',
        country: 'AdminCountry',
        street: 'AdminStreet',
        streetnumber: 1,
        zipcode: 1000,
      },
    })).id;

    managerUserId = (await prisma.user.create({
      data: {
        active: true,
        dob: new Date(2000, 1, 1).toISOString(),
        email: 'manager@example.com',
        firstname: 'Manager',
        lastname: 'LastName',
        password: passwordHash,
        phone: '2222222222',
        role: Role.MANAGER,
        city: 'ManagerCity',
        country: 'ManagerCountry',
        street: 'ManagerStreet',
        streetnumber: 2,
        zipcode: 2000,
      },
    })).id;

    responsibleUserId = (await prisma.user.create({
      data: {
        active: true,
        dob: new Date(2000, 1, 1).toISOString(),
        email: 'responsible@example.com',
        firstname: 'Responsible',
        lastname: 'LastName',
        password: passwordHash,
        phone: '3333333333',
        role: Role.RESPONSIBLE,
        city: 'ResponsibleCity',
        country: 'ResponsibleCountry',
        street: 'ResponsibleStreet',
        streetnumber: 3,
        zipcode: 3000,
      },
    })).id;

    technicianUserId = (await prisma.user.create({
      data: {
        active: true,
        dob: new Date(2000, 1, 1).toISOString(),
        email: 'technician@example.com',
        firstname: 'Technician',
        lastname: 'LastName',
        password: passwordHash,
        phone: '4444444444',
        role: Role.TECHNICIAN,
        city: 'TechnicianCity',
        country: 'TechnicianCountry',
        street: 'TechnicianStreet',
        streetnumber: 4,
        zipcode: 4000,
      },
    })).id;

    site1Id = (await prisma.site.create({
      data: {
        active: true,
        name: 'SiteNameA',
        city: 'SiteCityA',
        country: 'SiteCountryA',
        street: 'SiteStreetA',
        streetnumber: 100,
        zipcode: 9000,
        responsible_id: responsibleUserId,
      },
    })).id;

    site2Id = (await prisma.site.create({
      data: {
        active: true,
        name: 'SiteNameB',
        city: 'SiteCityB',
        country: 'SiteCountryB',
        street: 'SiteStreetB',
        streetnumber: 200,
        zipcode: 9050,
        responsible_id: managerUserId,
      },
    })).id;

    machine1Id = (await prisma.machine.create({
      data: {
        active: true,
        code: 'MachineCodeA',
        last_downtime: new Date(2023, 4, 1).toISOString(),
        name: 'MachineNameA',
        productinfo: 'MachineProductInfoA',
        status: 'RUNNING',
        productionstatus: 'HEALTHY',
        site_id: site1Id,
        technician_id: technicianUserId,
      },
    })).id;

    machine2Id = (await prisma.machine.create({
      data: {
        active: true,
        code: 'MachineCodeB',
        last_downtime: new Date(2023, 4, 1).toISOString(),
        name: 'MachineNameB',
        productinfo: 'MachineProductInfoB',
        status: 'RUNNING',
        productionstatus: 'HEALTHY',
        site_id: site1Id,
        technician_id: technicianUserId,
      },
    })).id;

    maintenance1Id = (await prisma.maintenance.create({
      data: {
        starttime: new Date(2023, 4, 1, 9, 0, 0).toISOString(),
        endtime: new Date(2023, 4, 1, 17, 0, 0).toISOString(),
        maintenancedate: new Date(2023, 4, 1).toISOString(),
        reason: 'MaintenanceReasonA',
        remarks: 'MaintenanceRemarksA',
        status: 'COMPLETED',
        machine_id: machine1Id,
        reporter_id: technicianUserId,
      },
    })).id;

    maintenance2Id = (await prisma.maintenance.create({
      data: {
        starttime: new Date(2024, 4, 1, 9, 0, 0).toISOString(),
        endtime: new Date(2024, 4, 1, 17, 0, 0).toISOString(),
        maintenancedate: new Date(2024, 4, 1).toISOString(),
        reason: 'MaintenanceReasonB',
        remarks: 'MaintenanceRemarksB',
        status: 'COMPLETED',
        machine_id: machine1Id,
        reporter_id: technicianUserId,
      },
    })).id;

    maintenance3Id = (await prisma.maintenance.create({
      data: {
        starttime: new Date(year, month, day, 9, 0, 0).toISOString(),
        endtime: new Date(year, month, day, 17, 0, 0).toISOString(),
        maintenancedate: new Date(year, month, day).toISOString(),
        reason: 'MaintenanceReasonC',
        remarks: 'MaintenanceRemarksC',
        status: 'COMPLETED',
        machine_id: machine2Id,
        reporter_id: technicianUserId,
      },
    })).id;

    setter(supertest(server.getApp().callback()));
  });

  afterAll(async () => {
    if (process.env.NODE_ENV === 'testing') {
      await prisma.maintenance.deleteMany();
      await prisma.machine.deleteMany();
      await prisma.site.deleteMany();
      await prisma.user.deleteMany();
      await prisma.notification.deleteMany();
    }
    await prisma.$executeRawUnsafe('CALL sys.ps_truncate_all_tables(false)');
    await server.stop();
  });
}
