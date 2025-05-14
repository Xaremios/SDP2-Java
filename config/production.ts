export default {
  port: 9000,
  log: {
    level: 'info',
    disabled: false,
  },
  auth: {
    jwt: {
      audience: 'sdp2.hogent.be',
      issuer: 'sdp2.hogent.be',
      expirationInterval: 60 * 60, // s (1 hour)
    },
    maxDelay: '5000',
  },
  cors: {
    origins: ['https://sdp2-frontend.kittycloud.eu'],
    maxAge: 3 * 60 * 60,
  },
};
