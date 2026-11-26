import { Hono } from "hono";
import { createWishItemController,findWishItemController,updateWishItemController } from "../controllers/wishItems.controller.js";

const wishItems = new Hono();

wishItems.post("/", createWishItemController);
wishItems.get("/:wishItemId", findWishItemController);
wishItems.patch("/:wishItemId", updateWishItemController);

export default wishItems;