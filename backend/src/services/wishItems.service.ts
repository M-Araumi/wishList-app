import { randomUUID } from "node:crypto";
import { createWishItem,existsCategory } from "../repositories/wishItems.repository.js";
import type { CreateWishItem } from "../types/index.js";

export const createWishItemService = async (
    wishItem: Omit<CreateWishItem, "wishItemId" | "usrId" | "statusId">,
    usrId: string
    ):Promise<{ affectedRows: number; wishItemId: string }> => {
        const exists = await existsCategory(wishItem.categoryId);
        if(exists){
            const data = {
                ...wishItem,
                wishItemId: randomUUID(),
                usrId,
                statusId: 1
            };
            const affectedRows = await createWishItem(data);
            return {
                affectedRows,
                wishItemId: data.wishItemId
            };
        }else{
            throw new Error("指定されたカテゴリが見つかりませんでした")
        }

};