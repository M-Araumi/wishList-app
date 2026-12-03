import { describe,it,expect,afterAll } from "vitest";
import pool from "../src/db/connection.js";

describe("MySQL connection", () => {
    it("データベースに接続できる", async () => {
        const [rows] = await pool.query("SELECT 1");

        expect(rows).toEqual([{ 1: 1 }]);
    });
    afterAll(async () => {
        await pool.end();
    })
});
