import express, { Request, Response } from "express";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
/* ROUTE IMPORTS */
import authRoutes from "./routes/authRoutes";
import projectRoutes from "./routes/projectRoutes";
import taskRoutes from "./routes/taskRoutes";
import searchRoutes from "./routes/searchRoutes";
import userRoutes from "./routes/userRoutes";
import teamRoutes from "./routes/teamRoutes";
import commentRoutes from "./routes/commentRoutes";
import attachmentRoutes from "./routes/attachmentRoutes";
/* MIDDLEWARE IMPORTS */
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

/* CONFIGURATIONS */
dotenv.config();

// Verificar que DATABASE_URL esté configurado
if (!process.env.DATABASE_URL) {
  console.warn("⚠️  WARNING: DATABASE_URL not found in .env file");
  console.warn("💡 The server will start but database operations will fail");
  console.warn("💡 Please configure DATABASE_URL in server/.env");
}

const app = express();
app.use(express.json());
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use(morgan("common"));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cors());

/* ROUTES */
app.get("/", (req, res) => {
  res.send("This is home route");
});

// Rutas públicas
app.use("/auth", authRoutes);

// Rutas protegidas (agregar autenticación según necesidad)
app.use("/projects", projectRoutes);
app.use("/tasks", taskRoutes);
app.use("/search", searchRoutes);
app.use("/users", userRoutes);
app.use("/teams", teamRoutes);
app.use("/comments", commentRoutes);
app.use("/attachments", attachmentRoutes);

// Manejo de rutas no encontradas (debe ir antes del error handler)
app.use(notFoundHandler);

// Middleware de manejo de errores (debe ir al final)
app.use(errorHandler);

/* SERVER */
const port = Number(process.env.PORT) || 5000;
app.listen(port, "0.0.0.0", () => {
  console.log(`Server running on port ${port}`);
});
