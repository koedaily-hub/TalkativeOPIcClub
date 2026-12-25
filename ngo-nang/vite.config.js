import { defineConfig } from 'vite'; import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig({ base:'./', assetsInclude:['**/*.bin'], plugins:[viteSingleFile()], build:{ assetsInlineLimit:1e8, chunkSizeWarningLimit:2e4, target:'es2020' }, server:{ port:5188 } });
