export default {
  port: 9000,
  log: {
    level: 'info',
    disabled: false,
  },
  auth: {
    jwt: {
      audience: 'budget.hogent.be',
      issuer: 'budget.hogent.be',
      expirationInterval: 60 * 60, // s (1 hour)
      secret:
        'verysecuresecret',
    },
    maxDelay: '5000',
  },
  cors: {
    origins: ['http://localhost:5173'],
    maxAge: 3 * 60 * 60,
  },

};
