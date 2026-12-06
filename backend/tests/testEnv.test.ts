
import { describe, it, expect, afterEach } from "vitest";
import {
    mkdtempSync,
    writeFileSync,
    rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadTestEnv } from "../src/config/testEnv.js";

describe("loadTestEnv", () => {
    let tempDir: string;

    afterEach(() => {
        if (tempDir) {
            rmSync(tempDir, { recursive: true, force: true });
        }
    });

    it("テスト用DB名が設定されていれば正常に読み込める", () => {
        tempDir = mkdtempSync(join(tmpdir(), "wishlist-test-"));
        const envPath = join(tempDir, ".env.test");

        writeFileSync(envPath, "DB_NAME=wishlist_test_db");

        const env: NodeJS.ProcessEnv = {};

        expect(() => loadTestEnv(envPath, env)).not.toThrow();
        expect(env.DB_NAME).toBe("wishlist_test_db");
    });

    it(".env.testが存在しない場合はエラーになる", () => {
        tempDir = mkdtempSync(join(tmpdir(), "wishlist-test-"));
        const envPath = join(tempDir, ".env.test");

        const env: NodeJS.ProcessEnv = {};

        expect(() => loadTestEnv(envPath, env)).toThrow(
            ".env.test の読み込みに失敗しました",
        );
    });

    it("テスト用DB以外が指定された場合はエラーになる", () => {
        tempDir = mkdtempSync(join(tmpdir(), "wishlist-test-"));
        const envPath = join(tempDir, ".env.test");

        writeFileSync(envPath, "DB_NAME=wishlist_db");

        const env: NodeJS.ProcessEnv = {};

        expect(() => loadTestEnv(envPath, env)).toThrow(
            "テスト用DB以外への接続を防止するため、テストを停止しました",
        );
    });

    it("既存の環境変数が設定されていてもテスト用DB名で上書きされる", () => {
        tempDir = mkdtempSync(join(tmpdir(), "wishlist-test-"));
        const envPath = join(tempDir, ".env.test");

        writeFileSync(envPath, "DB_NAME=wishlist_test_db");

        const env: NodeJS.ProcessEnv = { DB_NAME: "wishlist_db", };

        expect(() => loadTestEnv(envPath, env)).not.toThrow();
        expect(env.DB_NAME).toBe("wishlist_test_db");
    });

});
