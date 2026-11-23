import { Hono } from "hono";
import { cors } from "hono/cors";
import wishItems from "./routes/wishItems.routes.js";

const app = new Hono();

app.use("*", cors({
  origin: "http://localhost:3001",
}));

app.route("/wish-items", wishItems);

app.get("/health", (c) => {
  return c.json({ status: "ok" });
});

export default app;