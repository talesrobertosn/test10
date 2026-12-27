import {defineConfig} from "vitest/config";

export default defineConfig({
  envDir:false,
  test:{pool:"threads",maxWorkers:1,include:["nucleo/laboratorio.test.ts","src/calculadoras/**/*.test.ts","scripts/calculadoras/**/*.test.ts"]}
});
