import { Hono } from "hono";
import { createWishItemController,findWishItemController } from "../controllers/wishItems.controller.js";

const wishItems = new Hono();

wishItems.post("/", createWishItemController);
wishItems.get("/:wishItemId", findWishItemController);

export default wishItems;