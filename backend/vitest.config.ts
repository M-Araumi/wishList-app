import { defineConfig } from "vitest/config";
import { loadTestEnv } from "./src/config/testEnv.js";

loadTestEnv(".env.test");

export default defineConfig({
    test: {
        environment: "node",
    },
});