import "dotenv/config";
import { z } from "zod";

const env = z
  .object({
    PORT: z.coerce.number().default(4000),
    MONGO_URI: z.string().min(1),
    JWT_SECRET: z.string().min(32, "must be at least 32 characters"),
    NODE_ENV: z.string().default("development"),
  })
  .safeParse(process.env);

if (!env.success) {
  const problems = env.error.issues.map((i) => `${i.path}: ${i.message}`);
  throw new Error(`Invalid .env settings. ${problems.join("; ")}`);
}

export const config = env.data;
