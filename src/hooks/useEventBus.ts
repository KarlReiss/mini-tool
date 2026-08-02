import { onBeforeUnmount } from 'vue'

interface Option {
  name: string // 事件名称
  callback: (result?: any) => void // 回调
}

export function useEventBus(option?: Option) {
  if (option) {
    uni.$on(option.name, option.callback)

    onBeforeUnmount(() => {
      uni.$off(option.name)
    })
  }

  return {
    on: uni.$on,
    off: uni.$off,
    emit: uni.$emit,
    once: uni.$once,
  }
}
