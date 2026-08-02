import { defineConfig } from 'openapi-ts-request'

export default defineConfig([
  {
    describe: 'unibest-openapi',
    schemaPath: 'https://ukw0y1.laf.run/unibest-opapi-test.json',
    serversPath: './src/app/service',
    requestLibPath: `import request from '@/app/http/vue-query';\n import { CustomRequestOptions_ } from '@/app/http/types';`,
    requestOptionsType: 'CustomRequestOptions_',
    isGenReactQuery: false,
    reactQueryMode: 'vue',
    isGenJavaScript: false
  }
])
