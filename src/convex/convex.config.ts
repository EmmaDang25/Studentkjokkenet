import { defineApp } from "convex/server";
import betterAuth from "@/convex/betterAuth/convex.config";

const app = defineApp();

app.use(betterAuth);

export default app;
