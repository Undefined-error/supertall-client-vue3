<template>
  <div
      class="custom-scroll-container"
      :style="{
      width: width,
      height: height,
      '--scrollbar-color': scrollbarColor,
      '--scrollbar-bg': scrollbarBg,
      '--scrollbar-size': `${scrollbarSize}px`
    }"
      @wheel.prevent="handleContainerWheel"
      ref="containerRef"
  >
    <!-- 内容容器 -->
    <div
        class="custom-scroll-content"
        ref="contentRef"
        :style="{
        paddingRight: isScrollNeeded ? `${scrollbarSize + 4}px` : '4px',
        overflowClipMargin: '4px'
      }"
    >
      <slot></slot>
    </div>

    <!-- 滚动轨道 -->
    <div
        class="custom-scroll-track"
        v-show="isScrollNeeded"
        @mouseenter="isTrackHovered = true"
        @mouseleave="isTrackHovered = false"
        @mousedown="handleTrackClick"
        :style="{ opacity: isScrollNeeded ? 1 : 0 }"
    >
      <!-- 滚动滑块 -->
      <div
          class="custom-scroll-thumb"
          :style="{
          height: `${thumbHeight}%`,
          top: `${thumbTop}%`,
        }"
          @mouseenter="isTrackHovered = true"
          @mouseleave="isTrackHovered = false"
          @mousedown="startDrag"
          @wheel.prevent="handleThumbWheel"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue';

// 组件 props
const props = defineProps({
  width: { type: String, default: '100%' },
  height: { type: String, default: '906px' },
  scrollbarColor: { type: String, default: '#1b7ff1' },
  scrollbarBg: { type: String, default: '#f1f1f1' },
  scrollbarSize: { type: Number, default: 15 },
  scrollSpeed: { type: Number, default: 1.5 },
  scrollThreshold: { type: Number, default: 3 } // 滚动触发阈值
});

// 引用
const contentRef = ref(null);
const containerRef = ref(null);

// 状态变量
const isDragging = ref(false);
const isTrackHovered = ref(false);
const isScrollNeeded = ref(false);
const startY = ref(0);
const startScrollTop = ref(0);
const thumbHeight = ref(0);
const thumbTop = ref(0);

// 计算属性
const container = computed(() => containerRef.value);
const content = computed(() => contentRef.value);

// 计算滚动参数（核心逻辑）
const computeScrollParams = async () => {
  await nextTick();

  if (!container.value || !content.value) {
    isScrollNeeded.value = false;
    return;
  }

  // 强制刷新DOM尺寸
  content.value.offsetHeight;
  container.value.offsetHeight;

  const contentScrollHeight = content.value.scrollHeight;
  const containerClientHeight = container.value.clientHeight;

  // 判断是否需要滚动（添加阈值避免精度问题）
  isScrollNeeded.value = contentScrollHeight > containerClientHeight + props.scrollThreshold;

  if (!isScrollNeeded.value) {
    thumbHeight.value = 0;
    thumbTop.value = 0;
    return;
  }

  // 计算滑块高度（最小20px）
  const scrollRatio = containerClientHeight / contentScrollHeight;
  thumbHeight.value = Math.max(20, scrollRatio * 100);

  // 计算滑块位置
  const maxScrollTop = contentScrollHeight - containerClientHeight;
  const scrollTopRatio = maxScrollTop > 0 ? content.value.scrollTop / maxScrollTop : 0;
  thumbTop.value = scrollTopRatio * (100 - thumbHeight.value);
};

// 容器滚动事件
const handleContainerScroll = () => {
  requestAnimationFrame(computeScrollParams);
};

// 容器滚轮事件
const handleContainerWheel = (e) => {
  if (!content.value || !isScrollNeeded.value) return;

  const scrollDelta = e.deltaY * props.scrollSpeed;
  content.value.scrollTop += scrollDelta;
};

// 滑块滚轮事件
const handleThumbWheel = (e) => {
  e.stopPropagation();
  e.preventDefault();

  if (!content.value || !isScrollNeeded.value) return;

  const scrollDelta = e.deltaY * props.scrollSpeed;
  content.value.scrollTop += scrollDelta;
};

// 开始拖动
const startDrag = (e) => {
  if (!isScrollNeeded.value || !content.value) return;

  e.preventDefault();
  e.stopPropagation();

  isDragging.value = true;
  startY.value = e.clientY;
  startScrollTop.value = content.value.scrollTop;

  // 全局事件监听
  document.addEventListener('mousemove', handleDrag);
  document.addEventListener('mouseup', stopDrag);
  document.addEventListener('mouseleave', stopDrag);
};

// 拖动滑块
const handleDrag = (e) => {
  if (!isDragging.value || !container.value || !content.value) return;

  const containerClientHeight = container.value.clientHeight;
  const contentScrollHeight = content.value.scrollHeight;
  const maxScrollTop = contentScrollHeight - containerClientHeight;

  // 计算可拖动区域高度
  const thumbPixelHeight = (thumbHeight.value / 100) * containerClientHeight;
  const dragAbleHeight = containerClientHeight - thumbPixelHeight;

  if (dragAbleHeight <= 0) return;

  // 计算新滚动位置
  const dragDelta = e.clientY - startY.value;
  const dragRatio = dragDelta / dragAbleHeight;
  const newScrollTop = startScrollTop.value + (dragRatio * maxScrollTop);

  content.value.scrollTop = Math.max(0, Math.min(maxScrollTop, newScrollTop));
};

// 停止拖动
const stopDrag = () => {
  isDragging.value = false;
  document.removeEventListener('mousemove', handleDrag);
  document.removeEventListener('mouseup', stopDrag);
  document.removeEventListener('mouseleave', stopDrag);
};

// 点击轨道滚动
const handleTrackClick = (e) => {
  if (!container.value || !content.value || !isScrollNeeded.value) return;

  const trackRect = e.currentTarget.getBoundingClientRect();
  const clickY = e.clientY - trackRect.top;
  const clickPositionRatio = clickY / trackRect.height;

  const maxScrollTop = content.value.scrollHeight - container.value.clientHeight;
  const targetScrollTop = clickPositionRatio * maxScrollTop;

  // 平滑滚动
  content.value.scrollTo({
    top: targetScrollTop,
    behavior: 'smooth'
  });
};

// 滚动方法
const scrollToTop = () => {
  if (content.value && isScrollNeeded.value) {
    content.value.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

const scrollToBottom = () => {
  if (content.value && isScrollNeeded.value) {
    const maxScrollTop = content.value.scrollHeight - container.value.clientHeight;
    content.value.scrollTo({ top: maxScrollTop, behavior: 'smooth' });
  }
};

// 暴露方法给父组件
defineExpose({
  scrollToTop,
  scrollToBottom,
  scrollTo: (position) => {
    if (content.value && isScrollNeeded.value) {
      const maxScrollTop = content.value.scrollHeight - container.value.clientHeight;
      content.value.scrollTop = Math.max(0, Math.min(maxScrollTop, position));
    }
  },
  refreshScroll: computeScrollParams
});

// 初始化与监听
onMounted(() => {
  // 初始计算（延迟确保DOM渲染）
  setTimeout(computeScrollParams, 100);

  // 滚动事件监听
  if (content.value) {
    content.value.addEventListener('scroll', handleContainerScroll, { passive: true });
  }

  // 窗口大小变化监听
  window.addEventListener('resize', computeScrollParams);

  // 容器尺寸监听
  if (container.value) {
    const containerObserver = new ResizeObserver(computeScrollParams);
    containerObserver.observe(container.value);
    onUnmounted(() => containerObserver.disconnect());
  }

  // 内容尺寸监听
  if (content.value) {
    const contentObserver = new ResizeObserver(computeScrollParams);
    contentObserver.observe(content.value);
    onUnmounted(() => contentObserver.disconnect());
  }
});

onUnmounted(() => {
  // 移除事件监听
  if (content.value) {
    content.value.removeEventListener('scroll', handleContainerScroll);
  }
  window.removeEventListener('resize', computeScrollParams);
  stopDrag();
});

// 监听props变化
watch([
  () => props.width,
  () => props.height,
  () => props.scrollbarSize,
  () => props.scrollThreshold
], computeScrollParams);

// 监听内容变化
watch(() => content.value?.innerHTML, computeScrollParams, { deep: true });
</script>

<style scoped>
.custom-scroll-container {
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
}

.custom-scroll-content {
  height: 100%;
  width: 100%;
  overflow-y: scroll;
  scrollbar-width: none; /* 隐藏原生滚动条 */
  -ms-overflow-style: none; /* IE/Edge */
  box-sizing: border-box;
}

/* 隐藏WebKit原生滚动条 */
.custom-scroll-content::-webkit-scrollbar {
  display: none;
}

.custom-scroll-track {
  position: absolute;
  top: 0;
  right: 0;
  width: var(--scrollbar-size);
  height: 100%;
  background-color: var(--scrollbar-bg);
  border-radius: calc(var(--scrollbar-size) / 2);
  cursor: pointer;
  transition: opacity 0.2s ease, background-color 0.2s ease;
}

.custom-scroll-thumb {
  position: absolute;
  left: 0;
  width: 100%;
  background-color: var(--scrollbar-color); /* 仅使用传入颜色 */
  border-radius: calc(var(--scrollbar-size) / 2);
  transition: opacity 0.2s ease;
  cursor: grab;
}

.custom-scroll-thumb:active {
  cursor: grabbing;
}

/* 仅改变透明度，不改变颜色 */
.custom-scroll-thumb:hover {
  opacity: 1 !important;
}

.custom-scroll-track:hover {
  background-color: rgba(0, 0, 0, 0.08);
}
</style>