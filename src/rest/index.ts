import Router from '@koa/router';
import installSessionRouter from './session';
import installUserRouter from './user';
import installSiteRouter from './site';
import installMachineRouter from './machine';
import installMaintenanceRouter from './maintenance';
import installNotifRouter from './notif';
import type {KoaApplication, ShopfloorAppContext, ShopfloorAppState} from '../types/koa';

/**
 * @swagger
 * components:
 *   schemas:
 *     # ---------------------- BASE SCHEMA ----------------------
 *     Base:
 *       type: object
 *       required:
 *         - id
 *       properties:
 *         id:
 *           type: integer
 *           format: int32
 *           example: 1
 *     ListResponse:
 *       type: object
 *       properties:
 *         items:
 *           type: array
 *           items: {}
 *
 *     ListWithCountResponse:
 *       allOf:
 *         - $ref: '#/components/schemas/ListResponse'
 *         - type: object
 *           properties:
 *             totalCount:
 *               type: integer
 *
 *
 *     # ---------------------- MACHINE SCHEMAS ----------------------
 *     Machine:
 *       allOf:
 *         - $ref: '#/components/schemas/Base'
 *         - type: object
 *           properties:
 *             active:
 *               type: boolean
 *             code:
 *               type: string
 *             image:
 *               type: string
 *               format: byte
 *               nullable: true
 *             image_name:
 *               type: string
 *               nullable: true
 *             last_downtime:
 *               type: string
 *               format: date-time
 *               nullable: true
 *             name:
 *               type: string
 *             productinfo:
 *               type: string
 *             productionstatus:
 *               type: string
 *               enum: [HEALTHY, NEEDS_MAINTENANCE, FAILING]
 *             status:
 *               type: string
 *               enum: [RUNNING, STOPPED_AUTO, STOPPED_MANUAL, IN_MAINTENANCE, STARTABLE]
 *             site_id:
 *               type: integer
 *             technician_id:
 *               type: integer
 *             User:
 *               $ref: '#/components/schemas/PublicUser'
 *             Site:
 *               $ref: '#/components/schemas/Site'
 *
 *     GetMachineByIdResponse:
 *       $ref: '#/components/schemas/Machine'
 *     UpdateMachineResponse:
 *       $ref: '#/components/schemas/Machine'
 *
 *     GetAllMachinesBySiteLimitedResponse:
 *       type: object
 *       properties:
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/MachineLimited'
 *
 *     GetAllMachinesBySiteCoordinatesResponse:
 *       type: object
 *       properties:
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/MachineCoordinates'
 *
 *     GetAllMachinesBySiteResponse:
 *       $ref: '#/components/schemas/ListWithCountResponse'
 *       properties:
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/MachineAll'
 *     MachineMetric:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         unitsProduced:
 *           type: number
 *         downtimeHours:
 *           type: number
 *
 *     MachineLimited:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *
 *     MachineCoordinates:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         x:
 *           type: number
 *           nullable: true
 *         y:
 *           type: number
 *           nullable: true
 *         productionstatus:
 *           type: string
 *           enum: [HEALTHY, NEEDS_MAINTENANCE, FAILING]
 *         status:
 *           type: string
 *           enum: [RUNNING, STOPPED_AUTO, STOPPED_MANUAL, IN_MAINTENANCE, STARTABLE]
 *
 *     # ======================= MAINTENANCE SCHEMAS =======================
 *     Maintenance:
 *       allOf:
 *         - $ref: '#/components/schemas/Base'
 *         - type: object
 *           properties:
 *             endtime:
 *               type: string
 *               format: date-time
 *               nullable: true
 *             maintenancedate:
 *               type: string
 *               format: date-time
 *             reason:
 *               type: string
 *             remarks:
 *               type: string
 *               nullable: true
 *             report:
 *               type: string
 *               format: byte
 *               nullable: true
 *             starttime:
 *               type: string
 *               format: date-time
 *             status:
 *               type: string
 *             machine_id:
 *               type: integer
 *             reporter_id:
 *               type: integer
 *             Machine:
 *               $ref: '#/components/schemas/MachineLimited'
 *             User:
 *               $ref: '#/components/schemas/PublicUser'
 *
 *     GetMaintenanceByIdResponse:
 *       $ref: '#/components/schemas/Maintenance'
 *
 *     GetAllMaintenancesBySiteResponse:
 *       $ref: '#/components/schemas/ListWithCountResponse'
 *       properties:
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Maintenance'
 *
 *     GetAllMaintenancesByResponsibleResponse:
 *       $ref: '#/components/schemas/ListWithCountResponse'
 *       properties:
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Maintenance'
 *
 *     # ---------------------- USER SCHEMA ----------------------
 *     PublicUser:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         firstname:
 *           type: string
 *         lastname:
 *           type: string
 *         email:
 *           type: string
 *         role:
 *           type: string
 *
 *     LoginRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         password:
 *           type: string
 *
 *     LoginResponse:
 *       type: object
 *       properties:
 *         token:
 *           type: string
 *
 *     GetAllUsersResponse:
 *       $ref: '#/components/schemas/ListResponse'
 *       properties:
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/PublicUser'
 *
 *     GetUserByIdResponse:
 *       $ref: '#/components/schemas/PublicUser'
 *
 *     # ---------------------- SITE SCHEMA ----------------------
 *     Site:
 *       allOf:
 *         - $ref: '#/components/schemas/Base'
 *         - type: object
 *           properties:
 *             name:
 *               type: string
 *             city:
 *               type: string
 *             country:
 *               type: string
 *             street:
 *               type: string
 *             streetnumber:
 *               type: integer
 *             zipcode:
 *               type: integer
 *             responsible:
 *               $ref: '#/components/schemas/PublicUser'
 *               nullable: true
*     GetAllSitesLimitedResponse:
 *       $ref: '#/components/schemas/ListResponse'
 *       properties:
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/SiteLimited'
 *
 *     GetAllSitesResponse:
 *       $ref: '#/components/schemas/ListWithCountResponse'
 *       properties:
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Site'
 *
 *     CreateSiteRequest:
 *       type: object
 *       required:
 *         - name
 *         - city
 *         - country
 *         - street
 *         - streetnumber
 *         - zipcode
 *         - responsible_id
 *       properties:
 *         name:
 *           type: string
 *         box:
 *           type: string
 *           nullable: true
 *         city:
 *           type: string
 *         country:
 *           type: string
 *         street:
 *           type: string
 *         streetnumber:
 *           type: integer
 *         zipcode:
 *           type: integer
 *         responsible_id:
 *           type: integer
 *
 *     CreateSiteResponse:
 *       $ref: '#/components/schemas/Site'
 *
 *     UpdateSiteRequest:
 *       $ref: '#/components/schemas/CreateSiteRequest'
 *
 *     UpdateSiteResponse:
 *       $ref: '#/components/schemas/Site'
 *
 *     GetSiteMetricsResponse:
 *       type: array
 *       items:
 *         $ref: '#/components/schemas/SiteMetric'
 *
 *     GetSiteMetricResponse:
 *       $ref: '#/components/schemas/SiteMetric'
 *
 *     GetSiteByIdResponse:
 *       $ref: '#/components/schemas/Site'
 *
 * 
 *   parameters:
 *     idParam:
 *       in: path
 *       name: id
 *       description: Id of the item to fetch/update/delete
 *       required: true
 *       schema:
 *         type: integer
 *         format: "int32"
 *   securitySchemes:
 *     bearerAuth: # arbitrary name for the security scheme
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT # optional, arbitrary value for documentation purposes
 *   responses:
 *     400BadRequest:
 *       description: You provided invalid data
 *     401Unauthorized:
 *       description: You need to be authenticated to access this resource
 *     403Forbidden:
 *       description: You don't have access to this resource
 *     404NotFound:
 *       description: The requested resource could not be found
 */

export default (app: KoaApplication) => {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({
    prefix: '/api',
  });

  installSessionRouter(router);
  installUserRouter(router);
  installSiteRouter(router);
  installMachineRouter(router);
  installMaintenanceRouter(router);
  installNotifRouter(router);
  
  app.use(router.routes())
    .use(router.allowedMethods());
};
