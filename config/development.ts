export default {
  log: {
    level: 'silly',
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
};
