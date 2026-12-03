import { randomUUID } from "node:crypto";
import { createWishItem, existsCategory, findWishItemById, updateWishItem, deleteWishItem } from "../repositories/wishItems.repository.js";
import type { CreateWishItem, WishItem, UpdateWishItemRequest } from "../types/index.js";

export const createWishItemService = async (
    wishItem: Omit<CreateWishItem, "wishItemId" | "usrId" | "statusId">,
    usrId: string
    ):Promise<{ affectedRows: number; wishItemId: string }> => {
        const exists = await existsCategory(wishItem.categoryId);
        if(exists){
            const data = {
                ...wishItem,
                wishItemReason: wishItem.wishItemReason ?? null,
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
    const updateWishItemInfo = await findWishItemByIdService(wishItemId);
    if (!updateWishItemInfo){
        throw new Error("指定された申請が見つかりませんでした");
    }else{
        if(updateWishItemInfo.statusId === 6)
            throw new Error("現在の状態では申請内容を変更できません");
    }
    if (changeWishItem.categoryId !== undefined){
        const categoryExists = await existsCategory(changeWishItem.categoryId);
        if(!categoryExists) throw new Error("指定されたカテゴリが見つかりませんでした");
    }
    const affectedRows = await updateWishItem(changeWishItem, wishItemId);
    return affectedRows
}

export const deleteWishItemService = async (deleteWishItemId:string):Promise<number> => {
    const deleteWishItemInfo = await findWishItemById(deleteWishItemId);
    if(!deleteWishItemInfo){
        throw new Error("指定された申請が見つかりませんでした");
    }else{
        if(deleteWishItemInfo.statusId === 6)
            throw new Error("現在の状態では申請を削除できません");
    } 
    const affectedRows = await deleteWishItem(deleteWishItemId);
    return affectedRows;
}