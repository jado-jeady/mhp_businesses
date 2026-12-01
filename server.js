import dotenv from "dotenv";
dotenv.config();
import app from "./src/app.js";
import { connectDB } from "./config/db.js";
import "./src/models/index.js"; // load models + relations

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () =>
      console.log(`🚀 API running on http://localhost:${PORT}/api`),
    );
  } catch (err) {
    console.error("❌ Failed to start:", err);
    process.exit(1);
  }
};

start();
