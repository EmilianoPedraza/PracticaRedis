export const config = {
  server: {
    port: process.env.port || 8080,
  },
  redis: {
    url: process.env.REDIS_URL || "redis://localhost:6379",
  },
};
