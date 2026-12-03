import { createWishItemService, findWishItemByIdService, updateWishItemService, deleteWishItemService } from "../services/wishItems.service.js";
import { validateCreateWishItem, validateUpdateWishItem } from "../validators/wishItems.validator.js";
import type { Context } from "hono";

export const createWishItemController = async (c: Context) => {
    try{
        const request: unknown = await c.req.json();
        const checkedRequest = validateCreateWishItem(request)
        if (!checkedRequest) return c.json({message:"入力内容が不正です"},400);
        const usrId = "test-user-001";
        const result = await createWishItemService(request, usrId);
        if (result.affectedRows === 1) {
            return c.json({
                message: "ほしいものを登録しました",
                wishItemId: result.wishItemId
            },201);
        } else {
            return c.json({ 
                message: "ほしいものの登録に失敗しました"
            },500);
        }
    }catch(error){
        if (error instanceof SyntaxError)
            return c.json({ message: "JSON形式が不正です" }, 400);
        if (error instanceof Error &&
            error.message === "指定されたカテゴリが見つかりませんでした" )
            return c.json({ message: error.message },404);
        return c.json({ message: "予期せぬエラーが発生しました" },500);
    }
};

export const findWishItemController = async (c: Context) => {
    try{
        const wishItemId = c.req.param("wishItemId");
        if (!wishItemId) return c.json({message:"入力内容が不正です"},400);
        const findWishItem = await findWishItemByIdService(wishItemId);
        if (findWishItem === null){
            return c.json({message: "指定された申請が見つかりません"},404);
        }else{
            return c.json({item: findWishItem},200);
        }
    }catch(error){
        return c.json({message: "予期せぬエラーが発生しました"},500);
    }
};

export const updateWishItemController = async (c: Context) => {
    try{
        const wishItemId = c.req.param("wishItemId");
        const request: unknown = await c.req.json();
        const checkedRequest = validateUpdateWishItem(request)
        if ( !checkedRequest ||
             !wishItemId )
            return c.json({ message:"入力内容が不正です" },400);
        const result = await updateWishItemService(request, wishItemId);
        if (result === 0 || result === 1) {
            return c.json({ message: "ほしいものを変更しました" },200);
        } else {
            return c.json({ message: "サーバー内でエラーが発生しました" },500);
        }
    }catch(error){
        if (error instanceof SyntaxError)
            return c.json({ message: "JSON形式が不正です" }, 400);
        if (error instanceof Error &&
            error.message === "指定された申請が見つかりませんでした" )
            return c.json({message: error.message},404);
        if (error instanceof Error &&
            error.message === "指定されたカテゴリが見つかりませんでした")
            return c.json({message: error.message},404);
        if (error instanceof Error &&
            error.message === "現在の状態では申請内容を変更できません" )
            return c.json({message: error.message},409);
        return c.json({message: "予期せぬエラーが発生しました"},500);
    }
};

export const deleteWishItemController = async (c: Context) => {
    try{
        const wishItemId = c.req.param("wishItemId");
        if (!wishItemId) return c.json({message:"入力内容が不正です"},400);
        const result = await deleteWishItemService(wishItemId);
        if (result === 1){
           return c.json({message: "ほしいものを削除しました"},200);
        }else{
            return c.json({message: "サーバー内でエラーが発生しました"},500);
        }
    }catch(error){
        if (error instanceof Error &&
            error.message === "指定された申請が見つかりませんでした" )
            return c.json({message: error.message},404);
        if (error instanceof Error &&
            error.message === "現在の状態では申請を削除できません" )
            return c.json({message: error.message},409);
        return c.json({message: "予期せぬエラーが発生しました"},500);
    }
};
