export type CreateWishItem = {
    wishItemId: string,
    wishItemName: string,
    categoryId: number,
    wishItemAmount: number,
    wishItemPriority: number,
    wishItemReason: string | null,
    usrId: string,
    statusId: number    
}

export type CreateWishItemRequest = {
    wishItemName: string,
    categoryId: number,
    wishItemAmount: number,
    wishItemPriority: number,
    wishItemReason: string | null
}