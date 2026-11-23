import type { CreateWishItemRequest } from "../types/index.js";

export const validateCreateWishItem = (
    request: unknown
): request is CreateWishItemRequest => {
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