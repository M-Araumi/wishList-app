import { randomUUID } from "node:crypto";
import { createWishItem, existsCategory, findWishItemById, updateWishItem } from "../repositories/wishItems.repository.js";
import type { CreateWishItem, WishItem, UpdateWishItemRequest } from "../types/index.js";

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

export const findWishItemByIdService = async (wishItemId: string): Promise<WishItem | null> => {
    const wishItemInfo = await findWishItemById(wishItemId);
    return wishItemInfo;
};

export const updateWishItemService = async (changeWishItem:UpdateWishItemRequest, wishItemId:string):Promise<number> => {
    const wishItemExists = await findWishItemByIdService(wishItemId);
    if(!wishItemExists) throw new Error("指定された申請が見つかりませんでした");
    if (changeWishItem.categoryId !== undefined){
        const categoryExists = await existsCategory(changeWishItem.categoryId);
        if(!categoryExists) throw new Error("指定されたカテゴリが見つかりませんでした");
    }
    const affectedRows = await updateWishItem(changeWishItem, wishItemId);
    return affectedRows
}