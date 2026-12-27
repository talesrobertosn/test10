import {defineConfig} from 'vitest/config'
export default defineConfig({envDir:false,test:{pool:'threads',include:['src/orto/shorts/**/*.test.ts','src/orto/videoaulas/**/*.test.ts']}})
