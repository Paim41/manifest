import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default tseslint.config({ ignores: ['dist','release','node_modules','Manifest_Brand_Asset_Pack_V1.0','public'] },js.configs.recommended,...tseslint.configs.recommended,{files:['**/*.ts','**/*.tsx'],rules:{'@typescript-eslint/no-explicit-any':'off'}});
