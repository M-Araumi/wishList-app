import mysql from "mysql2/promise"; 

const getEnv = (key: string): string => {
    const value = process.env[key];
    if (!value) {
        throw new Error(`環境変数 ${key} が設定されていません`);
    }
    return value;
};

const pool = mysql.createPool({
    host: getEnv("DB_HOST"),
    port: Number(getEnv("DB_PORT")),
    user: getEnv("DB_USER"),
    password: getEnv("DB_PASSWORD"),
    database: getEnv("DB_NAME"),
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
});

export default pool;