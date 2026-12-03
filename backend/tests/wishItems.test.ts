
import { describe, it, expect, afterAll } from "vitest";
import app from "../src/app.js";
import connection from "../src/db/connection.js";

describe("POST /wish-items", () => {
    // POST 正常系
    it("ほしいものの申請ができる", async () => {
        // POSTテスト開始
        const [rows] = await connection.query(
            "SELECT categoryId FROM item_categories WHERE categoryName = ?",
            ["ゲーム"]
        );
        const categoryId = rows[0].categoryId;
        const response = await app.request("/wish-items", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                wishItemName: "ほしいものテスト",
                categoryId: categoryId,
                wishItemAmount: 1000,
                wishItemPriority: 2,
                wishItemReason: "Vitestのテスト用",
            }),
        });
        expect(response.status).toBe(201);
        const body = await response.json();
        expect(body.message).toBe("ほしいものを登録しました");
        expect(body.wishItemId).toBeDefined();
        const [result] = await connection.query(
            "SELECT * FROM wish_items WHERE wishItemId = ?",
            [body.wishItemId]
        );
        expect(result).toHaveLength(1);
        expect(result[0].wishItemName).toBe("ほしいものテスト");

        // POSTテストデータを削除
        await connection.query(
            "DELETE FROM wish_items WHERE wishItemId = ?",
            [body.wishItemId]
        );
    });
    // POST 異常系 バリデーションテスト
    it.each([
        { description: "商品名が文字列ではない場合", request: { wishItemName: 123 },},
        { description: "商品名が空文字の場合", request: { wishItemName: "" }, },
        { description: "商品名が45文字を超える場合", request: { wishItemName: "あ".repeat(46) },},
        { description: "金額が数値ではない場合", request: { wishItemAmount: "1000" },},
        { description: "金額が整数ではない場合", request: { wishItemAmount: 1000.5 },},
        { description: "金額が1未満の場合", request: { wishItemAmount: 0 },},
        { description: "優先度が数値ではない場合", request: { wishItemPriority: "2" },},
        { description: "優先度が整数ではない場合", request: { wishItemPriority: 2.5 },},
        { description: "優先度が範囲外の場合", request: { wishItemPriority: 6 },},
        { description: "カテゴリIDが数値ではない場合", request: { categoryId: "1" },},
        { description: "カテゴリIDが整数ではない場合", request: { categoryId: 1.5 },},
        { description: "理由が文字列でもnullでもない場合", request: { wishItemReason: 123 }, },
        { description: "理由が空文字の場合", request: { wishItemReason: "" }, },
    ])("$description", async ({ request }) => {
        const response = await app.request("/wish-items", {
            method: "POST",
            headers: { "Content-Type": "application/json", },
            body: JSON.stringify({
                    wishItemName: "バリデーションテスト商品",
                    categoryId: 1,
                    wishItemAmount: 1000,
                    wishItemPriority: 2,
                    wishItemReason: "テスト用",
                    ...request,
                }),
            });
            expect(response.status).toBe(400);
            const body = await response.json();
            expect(body.message).toBe("入力内容が不正です");
        });
    // POST 異常系 カテゴリー値不正
    it("ほしいものの申請：存在しないcategoryIdの場合", async () => {
        const response = await app.request("/wish-items", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                wishItemName: "カテゴリーエラーテスト",
                categoryId: 99999,
                wishItemAmount: 1000,
                wishItemPriority: 2,
                wishItemReason: "テスト用",
            }),
        });
        expect(response.status).toBe(404);
        const body = await response.json();
        expect(body.message).toBe("指定されたカテゴリが見つかりませんでした");
    });
});

describe("GET /wish-items/:wishItemId", () => {
    // GET 正常系
    it("ほしいものの詳細を取得できる", async () => {
        // GETテストデータを作成
        const createResponse = await app.request("/wish-items", {
            method: "POST",
            headers: { "Content-Type": "application/json",},
            body: JSON.stringify({
                wishItemName: "GETテスト商品",
                categoryId: 4,
                wishItemAmount: 2000,
                wishItemPriority: 3,
                wishItemReason: "GETテスト用",
            }),
        });
        expect(createResponse.status).toBe(201);
        const createBody = await createResponse.json();
        const getWishItemId = createBody.wishItemId;

        // GETテスト開始
        const response = await app.request(`/wish-items/${getWishItemId}`);
        expect(response.status).toBe(200);
        const body = await response.json();
        expect(body.item).toBeDefined();
        expect(body.item.wishItemName).toBe("GETテスト商品");
        expect(body.item.wishItemId).toBe(getWishItemId);
        expect(body.item.wishItemAmount).toBe(2000);
        expect(body.item.wishItemPriority).toBe(3);
        expect(body.item.categoryId).toBe(4);

        // GETテストデータを削除
        await connection.query(
            "DELETE FROM wish_items WHERE wishItemId = ?",
            [getWishItemId]
        );
    });

    // GET 異常系 ほしいものID不正
    it("ほしいものの詳細取得：存在しないwishItemIdの場合", async () => {
        const wishItemId = "00000000-0000-0000-0000-000000000000";
        const response = await app.request(`/wish-items/${wishItemId}`);
        expect(response.status).toBe(404);
        const body = await response.json();
        expect(body.message).toBe("指定された申請が見つかりません");
    });
});

describe("PATCH /wish-items/:wishItemId", () => {
    // PATCH 正常系
    it("ほしいものの申請内容を変更できる", async () => {
        // PATCHテストデータを作成
        const createResponse = await app.request("/wish-items", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                wishItemName: "PATCHテスト商品",
                categoryId: 1,
                wishItemAmount: 50000,
                wishItemPriority: 1,
                wishItemReason: "PATCHテスト用",
            }),
        });
        expect(createResponse.status).toBe(201);
        const createBody = await createResponse.json();
        const patchWishItemId = createBody.wishItemId;

        // PATCHテスト開始
        const response = await app.request(
            `/wish-items/${patchWishItemId}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    wishItemName: "PATCHテスト商品_更新済",
                }),
            }
        );
        expect(response.status).toBe(200);
        const body = await response.json();
        expect(body.message).toBe("ほしいものを変更しました");
        const [rows] = await connection.query(
            "SELECT wishItemName FROM wish_items WHERE wishItemId = ?",
            [patchWishItemId]
        );
        expect(rows[0].wishItemName).toBe("PATCHテスト商品_更新済");

        // PATCHテストデータを削除
        await connection.query( "DELETE FROM wish_items WHERE wishItemId = ?",[patchWishItemId]);
    });

    // PATCH 異常系 バリデーションテスト
    it.each([
        { description: "リクエストがnullの場合", request: null },
        { description: "配列が渡された場合", request: [] },
        { description: "空のリクエストの場合", request: {} },
        { description: "許可されていないキーがある場合", request: { unknown: "test" } },
        { description: "金額が数値ではない場合", request: { wishItemAmount: "1000" } },
        { description: "金額が整数ではない場合", request: { wishItemAmount: 1000.5 } },
        { description: "金額が1未満の場合", request: { wishItemAmount: 0 } },
        { description: "優先度が数値ではない場合", request: { wishItemPriority: "2" } },
        { description: "優先度が整数ではない場合", request: { wishItemPriority: 2.5 } },
        { description: "優先度が範囲外の場合", request: { wishItemPriority: 6 } },
        { description: "カテゴリIDが数値ではない場合", request: { categoryId: "1" } },
        { description: "カテゴリIDが整数ではない場合", request: { categoryId: 1.5 } },
        { description: "商品名が文字列ではない場合", request: { wishItemName: 123 } },
        { description: "商品名が空文字の場合", request: { wishItemName: "" } },
        { description: "商品名が45文字を超える場合", request: { wishItemName: "あ".repeat(46) } },
        { description: "理由が文字列でもnullでもない場合", request: { wishItemReason: 123 } },
        { description: "理由が空文字の場合", request: { wishItemReason: "" } },
    ])("$description", async ({ request }) => {
        const createResponse = await app.request("/wish-items", {
            method: "POST",
            headers: { "Content-Type": "application/json",},
            body: JSON.stringify({
                wishItemName: "PATCHバリデーションテスト商品",
                categoryId: 1,
                wishItemAmount: 1000,
                wishItemPriority: 2,
                wishItemReason: "テスト用",
            }),
        });
        expect(createResponse.status).toBe(201);
        const createBody = await createResponse.json();
        const wishItemId = createBody.wishItemId;
        const response = await app.request(
            `/wish-items/${wishItemId}`,
            {
                method: "PATCH",
                headers: {"Content-Type": "application/json",},
                body: JSON.stringify(request),
            }
        );
        expect(response.status).toBe(400);
        const body = await response.json();
        expect(body.message).toBe("入力内容が不正です");
        await connection.query( "DELETE FROM wish_items WHERE wishItemId = ?",[wishItemId]);
    });
    
    // POST 異常系 カテゴリー値不正
    it("ほしいものの変更：存在しないcategoryIdの場合", async () => {
        const createResponse = await app.request("/wish-items", {
            method: "POST",
            headers: { "Content-Type": "application/json",},
            body: JSON.stringify({
                wishItemName: "PATCHカテゴリ不存在テスト商品",
                categoryId: 1,
                wishItemAmount: 1000,
                wishItemPriority: 2,
                wishItemReason: "テスト用",
            }),
        });
        expect(createResponse.status).toBe(201);
        const createBody = await createResponse.json();
        const wishItemId = createBody.wishItemId;
        const response = await app.request(
            `/wish-items/${wishItemId}`,
            {
                method: "PATCH",
                headers: { "Content-Type": "application/json",},
                body: JSON.stringify({ categoryId: 99999, }),
            }
        );
        expect(response.status).toBe(404);
        const body = await response.json();
        expect(body.message).toBe("指定されたカテゴリが見つかりませんでした");

    // PATCHテストデータを削除
        await connection.query( "DELETE FROM wish_items WHERE wishItemId = ?",[wishItemId] );
});

    // GET 異常系 ほしいものID不正
    it("ほしいものの更新：存在しないwishItemIdの場合", async () => {
        const wishItemId = "00000000-0000-0000-0000-000000000000";
        const response = await app.request(
            `/wish-items/${wishItemId}`,
            {
                method: "PATCH",
                headers: { "Content-Type": "application/json",},
                body: JSON.stringify({ wishItemName: "PATCHテスト商品_更新済", }),
            }
        );
        expect(response.status).toBe(404);
        const body = await response.json();
        expect(body.message).toBe("指定された申請が見つかりませんでした");
    });
    
    // DELETE 異常系 購入済みアイテム
    it("ほしいものの変更：購入済みデータの場合", async () => {
        // テスト用データを作成
        const createResponse = await app.request("/wish-items", {
            method: "POST",
            headers: { "Content-Type": "application/json",},
            body: JSON.stringify({
                wishItemName: "購入済み更新テスト商品",
                categoryId: 1,
                wishItemAmount: 1000,
                wishItemPriority: 2,
                wishItemReason: "テスト用",
            }),
        });
        expect(createResponse.status).toBe(201);
        const createBody = await createResponse.json();
        const wishItemId = createBody.wishItemId;

        // ステータスを購入済みに変更
        await connection.query( "UPDATE wish_items SET statusId = ? WHERE wishItemId = ?",[6, wishItemId],);

        // PATCH APIを実行
        const response = await app.request(`/wish-items/${wishItemId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", },
            body: JSON.stringify({ wishItemName: "更新後の商品名",}),
        });

        // 409が返ることを確認
        expect(response.status).toBe(409);
        const body = await response.json();
        expect(body.message).toBe("現在の状態では申請内容を変更できません");

        // DBの内容が変更されていないことを確認
        const [rows] = await connection.query( "SELECT wishItemName FROM wish_items WHERE wishItemId = ?",[wishItemId],);

        expect(rows).toHaveLength(1);
        expect(rows[0].wishItemName).toBe("購入済み更新テスト商品");

        // テスト用データを削除
        await connection.query( "DELETE FROM wish_items WHERE wishItemId = ?",[wishItemId],);
    });

});

describe("DELETE /wish-items/:wishItemId", () => {
    it("ほしいものの申請を削除できる", async () => {
        // DELETEテストデータを作成
        const createResponse = await app.request("/wish-items", {
            method: "POST",
            headers: { "Content-Type": "application/json", },
            body: JSON.stringify({
                wishItemName: "DELETEテスト商品",
                categoryId: 2,
                wishItemAmount: 5000,
                wishItemPriority: 2,
                wishItemReason: "DELETEテスト用",
            }),
        });
        expect(createResponse.status).toBe(201);
        const createBody = await createResponse.json();
        const deleteWishItemId = createBody.wishItemId;

        // DELETEテスト開始
        const response = await app.request( `/wish-items/${deleteWishItemId}`,{ method: "DELETE",});
        expect(response.status).toBe(200);
        const body = await response.json();
        expect(body.message).toBe("ほしいものを削除しました");

        const [rows] = await connection.query(
            "SELECT wishItemName FROM wish_items WHERE wishItemId = ?",
            [deleteWishItemId]
        );
        expect(rows).toHaveLength(0);
    });

    // GET 異常系 ほしいものID不正
    it("ほしいものの詳細取得：存在しないwishItemIdの場合", async () => {
        const wishItemId = "00000000-0000-0000-0000-000000000000";
        const response = await app.request( `/wish-items/${wishItemId}`,{ method: "DELETE",});
        expect(response.status).toBe(404);
        const body = await response.json();
        expect(body.message).toBe("指定された申請が見つかりませんでした");
    });

    // DELETE 異常系 購入済みアイテム
    it("ほしいものの削除：購入済みデータの場合", async () => {
        const createResponse = await app.request("/wish-items", {
            method: "POST",
            headers: { "Content-Type": "application/json",},
            body: JSON.stringify({
                wishItemName: "購入済み削除テスト商品",
                categoryId: 1,
                wishItemAmount: 1000,
                wishItemPriority: 2,
                wishItemReason: "テスト用",
            }),
        });
        expect(createResponse.status).toBe(201);
        const createBody = await createResponse.json();
        const wishItemId = createBody.wishItemId;

        // ステータスを購入済みに変更
        await connection.query( "UPDATE wish_items SET statusId = ? WHERE wishItemId = ?",[6, wishItemId],);

        // DELETE APIを実行
        const response = await app.request(`/wish-items/${wishItemId}`, { method: "DELETE", });

        expect(response.status).toBe(409);
        const body = await response.json();
        expect(body.message).toBe("現在の状態では申請を削除できません");

        // DBにデータが残っていることを確認
        const [rows] = await connection.query( "SELECT wishItemId FROM wish_items WHERE wishItemId = ?",[wishItemId],);
        expect(rows).toHaveLength(1);

        await connection.query( "DELETE FROM wish_items WHERE wishItemId = ?",[wishItemId],);
    });
});

// 全テスト終了後にDB接続を終了
afterAll(async () => {
    await connection.end();
});
