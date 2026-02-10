import { httpRouter } from "convex/server";
import { authComponent, createAuth } from "@/convex/betterAuth/auth";

const http = httpRouter();

authComponent.registerRoutes(http, createAuth);

export default http;
