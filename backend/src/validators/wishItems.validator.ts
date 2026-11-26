import type { CreateWishItemRequest,UpdateWishItemRequest } from "../types/index.js";

export const validateCreateWishItem = (request: unknown): request is CreateWishItemRequest => {
    if (
        typeof request !== "object" ||
        request === null ||
        Array.isArray(request)
    ) {
        return false;
    }

    const data = request as Record<string, unknown>;

    if (typeof data.wishItemName !== "string") return false;
    if (data.wishItemName.trim() === "") return false;
    if (data.wishItemName.length > 45) return false;
    if (typeof data.wishItemAmount !== "number") return false;
    if (!(Number.isInteger(data.wishItemAmount))) return false;
    if (data.wishItemAmount < 1)return false;
    if (!(Number.isInteger(data.wishItemPriority))) return false;
    if (typeof data.wishItemPriority !== "number") return false;
    if (data.wishItemPriority < 1 || data.wishItemPriority > 5) return false;
    if (typeof data.categoryId !== "number") return false;
    if (!(Number.isInteger(data.categoryId))) return false;
    if (
        data.wishItemReason !== null  &&
        typeof data.wishItemReason !== "string"
    ) return false;
    if (
        data.wishItemReason !== null  &&
        typeof data.wishItemReason === "string" &&
        data.wishItemReason.trim() === ""
    ) return false;
    return true;
};

export const validateUpdateWishItem = (request:unknown): request is UpdateWishItemRequest => {
    if (
        typeof request !== `object` ||
        request === null ||
        Array.isArray(request)
    ){
        return false;
    }
    const data = request as Record<string, unknown>;
    if (Object.keys(data).length === 0) return false;
    const allowedKeys = [
        "wishItemName",
        "categoryId",
        "wishItemAmount",
        "wishItemPriority",
        "wishItemReason"
    ];
    const checkedRequestItem = Object.keys(data).every((requestItem) => allowedKeys.includes(requestItem));
    if (!checkedRequestItem) return false;
    if (Object.hasOwn(data, "wishItemAmount")){
        if (typeof data.wishItemAmount !== "number" ) return false;
        if (!(Number.isInteger(data.wishItemAmount))) return false;
        if (data.wishItemAmount < 1) return false;
    }
    if (Object.hasOwn(data, "wishItemPriority")){
        if (typeof data.wishItemPriority !== "number" ) return false;
        if (!(Number.isInteger(data.wishItemPriority))) return false;
        if (data.wishItemPriority < 1 || data.wishItemPriority > 5) return false;
    }
    if (Object.hasOwn(data, "categoryId")){
        if (typeof data.categoryId !== "number" ) return false;
        if (!(Number.isInteger(data.categoryId))) return false;
    }
    if (Object.hasOwn(data, "wishItemName")){
        if (typeof data.wishItemName !== "string" ) return false;
        if (data.wishItemName.trim() === "") return false;
        if (data.wishItemName.length > 45) return false;
    }
    if (Object.hasOwn(data, "wishItemReason")){
        if (
            data.wishItemReason !== null  &&
            typeof data.wishItemReason !== "string"
        ) return false;
        if (
            data.wishItemReason !== null  &&
            typeof data.wishItemReason === "string" &&
            data.wishItemReason.trim() === ""
        ) return false;
    }
    return true;
};