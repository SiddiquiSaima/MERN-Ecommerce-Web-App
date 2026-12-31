import mongoose from "mongoose";
import app from "./app.js";
import { config } from "./config.js";

await mongoose.connect(config.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
console.log("Connected to MongoDB");

app.listen(config.PORT, () => {
  console.log(`API running at http://localhost:${config.PORT}`);
});
