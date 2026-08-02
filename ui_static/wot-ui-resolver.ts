import type { ComponentResolver } from '@uni-helper/vite-plugin-uni-components'

export function WotResolver(): ComponentResolver {
  return {
    type: 'component',
    resolve: (name: string) => {
      if (name.startsWith('wd-')) {
        const componentName = name.slice(3)
        return {
          name: componentName,
          from: '@wot-ui/ui',
        }
      }
    },
  }
}