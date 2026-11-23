import pool from "../db/connection.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { CreateWishItem } from "../types/index.js";

type CategoryRow = RowDataPacket & {
    categoryId: number;
};

export const createWishItem = async (
  wishItem: CreateWishItem
): Promise<number> => {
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
}