
import dotenv from "dotenv";

export const loadTestEnv = (
    path: string,
    env: NodeJS.ProcessEnv = process.env,
): void => {
    const result = dotenv.config({
        path,
        override: true,
        processEnv: env,
    });

    if (result.error) {
        throw new Error(".env.test の読み込みに失敗しました");
    }

    if (env.DB_NAME !== "wishlist_test_db") {
        throw new Error(
            "テスト用DB以外への接続を防止するため、テストを停止しました",
        );
    }
};
