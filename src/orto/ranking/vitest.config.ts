import {defineConfig} from "vitest/config"
export default defineConfig({envDir:false,test:{pool:"threads",include:["src/orto/{ranking,bichos,ligas}/*.test.ts"]}})
