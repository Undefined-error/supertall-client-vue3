<template>
  <div class="pdf-viewer">
    <div class="toolbar">
      <button v-if="showPrevNext" @click="prevPage">上一页</button>
      <button v-if="showPrevNext" @click="nextPage">下一页</button>

      <div v-if="showPageJump">
        <input
            type="number"
            v-model.number="currentPage"
            @change="renderPage"
            min="1"
            :max="totalPages"
        />
      </div>

      <span v-if="showTotalPage">/ {{ totalPages }} 页</span>

      <button v-if="showZoom" @click="zoomIn">放大</button>
      <button v-if="showZoom" @click="zoomOut">缩小</button>

      <button v-if="showDownload" @click="downloadPdf">下载</button>
    </div>

    <div class="canvas-container" ref="containerRef">
      <div class="canvas-box" ref="boxRef">
        <canvas ref="canvasRef" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick, computed } from 'vue';
import * as pdfjsLib from 'pdfjs-dist/build/pdf';
import { getDocument } from 'pdfjs-dist/build/pdf';

const props = defineProps({
  pdfSrc: { type: [String, File], required: true },
  showPrevNext: { type: Boolean, default: true },
  showPageJump: { type: Boolean, default: true },
  showTotalPage: { type: Boolean, default: true },
  showZoom: { type: Boolean, default: true },
  showDownload: { type: Boolean, default: false },
  // 新增：是否优先适应宽度（false 则优先适应高度）
  fitWidthFirst: { type: Boolean, default: true },
  // 新增：边距
  padding: { type: Number, default: 20 },
  cache: { type: Boolean, default: true },
});

let pdfDoc = null;
const totalPages = ref(0);
const currentPage = ref(1);
const scale = ref(1); // 基础缩放比例
const canvasRef = ref(null);
const boxRef = ref(null);
const containerRef = ref(null);
const pdfCache = new Map();
let workerSet = false;
let resizeObserver = null;

// drag state
const isDragging = ref(false);
let dragStartX = 0;
let dragStartY = 0;
let scrollLeft = 0;
let scrollTop = 0;

// offscreen canvas for smooth rendering
const offscreenCanvas = document.createElement('canvas');
const offscreenCtx = offscreenCanvas.getContext('2d');

// 计算容器可用尺寸
const containerSize = computed(() => {
  if (!containerRef.value) return { width: 800, height: 600 };

  const container = containerRef.value;
  const style = window.getComputedStyle(container);

  // 可用宽度 = 容器宽度 - 左右内边距
  const availableWidth = container.clientWidth -
      parseInt(style.paddingLeft) -
      parseInt(style.paddingRight);

  // 可用高度 = 容器高度 - 上下内边距
  const availableHeight = container.clientHeight -
      parseInt(style.paddingTop) -
      parseInt(style.paddingBottom);

  return {
    width: Math.max(availableWidth, 300), // 最小宽度限制
    height: Math.max(availableHeight, 400) // 最小高度限制
  };
});

const normalizeSrc = async (src) => {
  if (!src) return null;
  if (src instanceof File) return URL.createObjectURL(src);
  return src;
};

const initPDF = () => {
  if (workerSet) return;
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.js',
      import.meta.url
  ).toString();
  workerSet = true;
};

const loadPdf = async () => {
  const url = await normalizeSrc(props.pdfSrc);
  if (!url) return;
  try {
    if (props.cache && pdfCache.has(url)) {
      pdfDoc = pdfCache.get(url);
    } else {
      pdfDoc = await getDocument(url).promise;
      if (props.cache) pdfCache.set(url, pdfDoc);
    }
    totalPages.value = pdfDoc.numPages || 0;
    currentPage.value = 1;
    await nextTick(); // 确保 DOM 已更新
    await renderPage();
  } catch (err) {
    console.error('loadPdf error', err);
  }
};

// 计算自适应缩放比例
const calculateFitScale = (page) => {
  const { width: containerWidth, height: containerHeight } = containerSize.value;
  const pdfWidth = page.view[2] - page.view[0]; // PDF 原始宽度
  const pdfHeight = page.view[3] - page.view[1]; // PDF 原始高度

  // 计算宽高比例
  const widthRatio = containerWidth / pdfWidth;
  const heightRatio = containerHeight / pdfHeight;

  // 根据配置选择优先适应的方向，取较小的比例确保完整显示
  if (props.fitWidthFirst) {
    return Math.min(widthRatio, heightRatio);
  } else {
    return Math.min(heightRatio, widthRatio);
  }
};

const renderPage = async () => {
  if (!pdfDoc || !containerRef.value) return;

  const pageNumber = Math.min(
      Math.max(1, Number(currentPage.value) || 1),
      totalPages.value || 1
  );
  currentPage.value = pageNumber;

  try {
    const page = await pdfDoc.getPage(pageNumber);
    // 计算自适应缩放比例
    const fitScale = calculateFitScale(page);
    // 最终缩放比例 = 自适应比例 * 用户缩放比例
    const currentScale = fitScale * scale.value;

    const viewport = page.getViewport({ scale: currentScale });
    const canvas = canvasRef.value;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1; // 设备像素比

    // 配置 offscreen canvas 用于平滑渲染
    offscreenCanvas.width = Math.floor(viewport.width * dpr);
    offscreenCanvas.height = Math.floor(viewport.height * dpr);
    offscreenCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    offscreenCtx.clearRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);

    // 渲染 PDF 到 offscreen canvas
    await page.render({
      canvasContext: offscreenCtx,
      viewport,
      // 优化渲染性能
      transform: [1, 0, 0, 1, 0, 0],
      renderInteractiveForms: true
    }).promise;

    // 复制到可见 canvas
    canvas.width = offscreenCanvas.width;
    canvas.height = offscreenCanvas.height;
    // 控制显示尺寸（确保等比例）
    canvas.style.width = `${Math.floor(viewport.width)}px`;
    canvas.style.height = `${Math.floor(viewport.height)}px`;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(offscreenCanvas, 0, 0);

    // 居中显示
    const box = boxRef.value;
    if (box) {
      box.style.transform = 'translate(-50%, -50%)';
      box.style.left = '50%';
      box.style.top = '50%';
    }
  } catch (err) {
    console.error('renderPage error', err);
  }
};

// 页面切换
const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
    renderPage();
  }
};
const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
    renderPage();
  }
};

// 缩放控制
const zoomIn = () => {
  scale.value = +(scale.value + 0.1).toFixed(2);
  renderPage();
};
const zoomOut = () => {
  scale.value = Math.max(0.3, +(scale.value - 0.1).toFixed(2));
  renderPage();
};

// 下载功能
const downloadPdf = async () => {
  const url = await normalizeSrc(props.pdfSrc);
  if (!url) return;
  const a = document.createElement('a');
  a.href = url;
  a.download = (url.split('/').pop() || 'document.pdf').replace(/#.*/, '');
  a.click();
  // 释放 Blob URL（如果是 File 对象）
  if (props.pdfSrc instanceof File) {
    URL.revokeObjectURL(url);
  }
};

// 滚轮事件：上下滚动切换页码，Shift+滚轮缩放
const onWheel = (e) => {
  e.preventDefault();

  // Shift+滚轮 控制缩放
  if (e.shiftKey) {
    if (e.deltaY < 0) {
      zoomIn();
    } else {
      zoomOut();
    }
    return;
  }

  // 普通滚轮 切换页码
  if (e.deltaY < 0 && currentPage.value > 1) {
    prevPage();
  } else if (e.deltaY > 0 && currentPage.value < totalPages.value) {
    nextPage();
  }
};

// 拖拽控制
const onPointerDown = (e) => {
  isDragging.value = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  const box = boxRef.value;
  if (box) {
    scrollLeft = box.scrollLeft;
    scrollTop = box.scrollTop;
  }
  boxRef.value?.classList.add('grabbing');
};

const onPointerMove = (e) => {
  if (!isDragging.value || !boxRef.value) return;
  const box = boxRef.value;
  // 计算拖拽偏移量
  const deltaX = e.clientX - dragStartX;
  const deltaY = e.clientY - dragStartY;
  // 滚动容器
  box.scrollLeft = scrollLeft - deltaX;
  box.scrollTop = scrollTop - deltaY;
};

const onPointerUp = () => {
  isDragging.value = false;
  boxRef.value?.classList.remove('grabbing');
};

// 监听容器尺寸变化，重新渲染
const initResizeObserver = () => {
  if (resizeObserver) return;

  resizeObserver = new ResizeObserver(() => {
    // 容器尺寸变化时重新渲染
    renderPage();
  });

  if (containerRef.value) {
    resizeObserver.observe(containerRef.value);
  }
};

// 监听依赖变化
watch(() => props.pdfSrc, loadPdf, { immediate: true });
watch(containerSize, renderPage, { deep: true });
watch(scale, renderPage);
watch(currentPage, renderPage);
watch(() => props.fitWidthFirst, renderPage);

onMounted(() => {
  initPDF();
  initResizeObserver();

  const container = containerRef.value;
  const box = boxRef.value;

  if (container) {
    container.addEventListener('wheel', onWheel, { passive: false });
  }

  if (box) {
    box.addEventListener('pointerdown', onPointerDown);
  }

  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp); // 处理指针取消事件
});

onBeforeUnmount(() => {
  const container = containerRef.value;
  const box = boxRef.value;

  if (container) {
    container.removeEventListener('wheel', onWheel);
  }

  if (box) {
    box.removeEventListener('pointerdown', onPointerDown);
  }

  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('pointerup', onPointerUp);
  window.removeEventListener('pointercancel', onPointerUp);

  // 清理资源
  resizeObserver?.disconnect();
  pdfCache.clear();
  pdfDoc = null;
  offscreenCanvas.remove();

  // 释放 Blob URL
  if (props.pdfSrc instanceof File) {
    const url = normalizeSrc(props.pdfSrc);
    url && URL.revokeObjectURL(url);
  }
});
</script>

<style scoped>
.pdf-viewer {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.toolbar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: transparent;
  padding: 10px;
  border-radius: 0 0 6px 6px;
  z-index: 10;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.toolbar button {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  background: #1c7ff3;
  color: white;
  cursor: pointer;
  transition: background 0.2s;
}



.toolbar input {
  width: 60px;
  padding: 6px;
  border: 1px solid #ddd;
  border-radius: 4px;
  text-align: center;
}

.canvas-container {
  flex: 1;
  position: relative;
  padding: v-bind('props.padding + "px"');
  background: #f8f8f8;
  overflow: hidden;
}

.canvas-box {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: auto;
  cursor: grab;
  transition: transform 0.1s ease-out;
}

.canvas-box.grabbing {
  cursor: grabbing;
}

canvas {
  display: block;
  margin: 0 auto;
  background: white;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .toolbar {
    flex-wrap: wrap;
    gap: 8px;
    padding: 8px;
  }

  .canvas-container {
    padding: calc(v-bind('props.padding') / 2 + "px");
  }
}
</style>