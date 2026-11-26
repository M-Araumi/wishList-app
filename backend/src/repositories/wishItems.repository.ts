import pool from "../db/connection.js";
import type { ResultSetHeader, RowDataPacket, ExecuteValues } from "mysql2/promise";
import type { CreateWishItem, WishItem, UpdateWishItemRequest } from "../types/index.js";
import wishItems from "../routes/wishItems.routes.js";

type CategoryRow = RowDataPacket & { categoryId: number; };
type WishItemRow = RowDataPacket & WishItem;

export const createWishItem = async ( wishItem: CreateWishItem ): Promise<number> => {
    const sql = `
        INSERT INTO wish_items (
            wishItemId,
            wishItemName,
            categoryId,
            wishItemAmount,
            wishItemPriority,
            wishItemReason,
            usrId,
            statusId
        )
        VALUES(?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        wishItem.wishItemId,
        wishItem.wishItemName,
        wishItem.categoryId,
        wishItem.wishItemAmount,
        wishItem.wishItemPriority,
        wishItem.wishItemReason,
        wishItem.usrId,
        wishItem.statusId
    ];

    const [result] = await pool.execute<ResultSetHeader>(
        sql,
        values
    );

    return result.affectedRows;
};

export  const existsCategory = async (categoryId: number): Promise<boolean> => {
    const sql =`
        SELECT categoryId
        FROM item_categories
        WHERE categoryId = ?
    `;
    const values = [categoryId];
    const [result] = await pool.execute<CategoryRow[]>(sql, values);
    return result.length >= 1;
};

export const findWishItemById = async (wishItemId: string): Promise<WishItem | null> => {
    const sql = `
        SELECT *
        FROM wish_items
        WHERE wishItemId = ?
    `;
    const values = [wishItemId];
    const [result] = await pool.execute<WishItemRow[]>(sql, values);
    const wishItemInfo = result[0]
    if (wishItemInfo){
        return wishItemInfo;
    }else{
        return null;
    }
};

export const updateWishItem = async (
    updateWishItem: UpdateWishItemRequest,
    wishItemId: string
): Promise<number> => {
    const setClauses: string[] = [];
    const values: ExecuteValues[] = [];
    for (const [key, value] of Object.entries(updateWishItem)) {
        setClauses.push(`${key} = ?`);
        values.push(value);
    }
    const sql = `
        UPDATE wish_items
        SET ${setClauses.join(", ")}
        WHERE wishItemId = ?
    `;
    values.push(wishItemId);
    const [result] = await pool.execute<ResultSetHeader>(
        sql,
        values
    );

    return result.affectedRows;
};

export const deleteWishItem = async( wishItemId:string):Promise<number> => {
    const sql = `
        DELETE FROM wish_items
        WHERE wishItemId = ?
    `;
    const values = [wishItemId];
    const [result] = await pool.execute<ResultSetHeader>(
        sql,
        values
    );
    return result.affectedRows;
};
