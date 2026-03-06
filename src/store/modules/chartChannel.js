// src/stores/chartChannel.js
import { defineStore } from 'pinia'

export const useChartChannelStore = defineStore('chartChannel', {
  state: () => ({
    msg: null,   // 保存消息
  }),
  actions: {
    setData(msgData) {
      this.msg = msgData   // 更新消息
    },
  },
  getters: {
    latestMsg: (state) => state.msg,   // 获取最新消息
  },
})

export default useChartChannelStore
