import { Hono } from "hono";
import { createWishItemController } from "../controllers/wishItems.controller.js";

const wishItems = new Hono();
wishItems.post("/", createWishItemController);
export default wishItems;