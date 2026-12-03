import { Hono } from "hono";
import { createWishItemController,findWishItemController,updateWishItemController, deleteWishItemController } from "../controllers/wishItems.controller.js";

const wishItems = new Hono();

wishItems.post("/", createWishItemController);
wishItems.get("/:wishItemId", findWishItemController);
wishItems.patch("/:wishItemId", updateWishItemController);
wishItems.delete("/:wishItemId", deleteWishItemController);


export default wishItems;