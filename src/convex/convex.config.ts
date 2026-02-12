import { defineApp } from "convex/server";
import betterAuth from "@/convex/betterAuth/convex.config";
import aggregate from "@convex-dev/aggregate/convex.config.js";

const app = defineApp();

app.use(betterAuth);
app.use(aggregate, { name: "ratingsAggregate" });

export default app;
