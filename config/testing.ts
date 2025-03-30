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
  auth: {
    jwt: {
      audience: 'sdp2.hogent.be',
      issuer: 'sdp2.hogent.be',
      expirationInterval: 60 * 60, // s (1 hour)
      secret:
                'verysecuresecret',
    },
    maxDelay: '5000',
  },
};
