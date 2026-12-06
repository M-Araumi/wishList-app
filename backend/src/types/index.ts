export type CreateWishItem = {
    wishItemId: string,
    wishItemName: string,
    categoryId: number,
    wishItemAmount: number,
    wishItemPriority: number,
    wishItemReason?: string | null,
    usrId: string,
    statusId: number    
}

export type CreateWishItemRequest = {
    wishItemName: string,
    categoryId: number,
    wishItemAmount: number,
    wishItemPriority: number,
    wishItemReason?: string | null
}

export type WishItem = {
    wishItemId: string,
    wishItemName: string,
    categoryId: number,
    wishItemAmount: number,
    wishItemPriority: number,
    wishItemReason: string | null,
    createdAt: Date,
    usrId: string,
    statusId: number,
    responseDeadline: Date | null
}

export type UpdateWishItemRequest = {
    wishItemName?: string,
    categoryId?: number,
    wishItemAmount?: number,
    wishItemPriority?: number,
    wishItemReason?: string | null
}