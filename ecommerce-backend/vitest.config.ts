import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Every test file shares one database, so they can't run side by side.
    fileParallelism: false,
    env: {
      NODE_ENV: "test",
      MONGO_URI: "mongodb://127.0.0.1:27017/mern_ecommerce_test",
      JWT_SECRET: "test-only-secret-that-is-at-least-32-characters",
    },
  },
});
