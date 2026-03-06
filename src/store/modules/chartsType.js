import { defineStore } from 'pinia'

const useChartsTypeStore = defineStore(
  'chartsType',
  {
    state: () => ({
      type: '2' // 初始值
    }),
    actions: {
      setType(newType) {
        this.type = newType
      },
      
      // 辅助方法：获取当前类型
      getType() {
        return this.type
      }
    },
    // 可选：添加getter用于组件中获取值
    getters: {
      currentType: (state) => state.type
    }
  }
)

export default useChartsTypeStore
    