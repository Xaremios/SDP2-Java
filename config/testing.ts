export default {
  log: {
    level: 'silly',
    disabled: false,
  },
  port: 9000,
  cors: {
    origins: ['http://localhost:5173'],
    maxAge: 3 * 60 * 60,
  },
};
