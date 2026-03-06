<template>
  <div class="knowledge-graph-container">
    <el-container>
      <!-- 主图谱区域 -->
      <el-main>
        <div class="graph-wrapper">
          <div ref="canvas" class="graph-canvas"></div>
          <el-button
              class="reset-view-btn"
              type="primary"
              :icon="Refresh"
              circle
              @click="resetView"
          />

          <!-- 节点详情面板 - 浮动在canvas上 -->
          <transition name="el-fade-in">
            <el-card
                v-if="selectedNode"
                shadow="hover"
                class="node-detail-panel"
            >
              <template #header>
                <div class="card-header">
                  <span>节点详情</span>
                  <el-tag :type="levelTagType">{{ levelName }}</el-tag>
                  <el-button
                      type="danger"
                      size="small"
                      circle
                      @click="selectedNode= null"
                      class="close-button"
                  >
                    <el-icon><Close /></el-icon>
                  </el-button>
                </div>
              </template>

              <el-descriptions :column="1" border>
                <el-descriptions-item label="节点ID">{{ selectedNode.id }}</el-descriptions-item>
                <el-descriptions-item label="节点名称">{{ selectedNode.name }}</el-descriptions-item>
                <el-descriptions-item label="节点层级">{{ levelName }}</el-descriptions-item>

                <template v-for="(value, key) in selectedNode.properties" :key="key">
                  <el-descriptions-item :label="key">{{ value }}</el-descriptions-item>
                </template>
              </el-descriptions>
            </el-card>
          </transition>

          <!-- 加载状态 -->
          <div v-if="loading" class="loading-overlay">
            <el-icon class="loading-icon"><Loading /></el-icon>
            <span>加载中...</span>
          </div>
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import * as d3 from 'd3'
import {
  Refresh,
  Loading,
  Close
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getKnowledgeGraphList } from '@/api/graph/index.js'

// 状态管理
const nodes = ref([])
const links = ref([])
const selectedNode = ref(null)
const loading = ref(false)
const error = ref(null)
const searchKeyword = ref('')
const selectedLevels = ref([0, 1, 2, 3, 4, 5])
const viewState = ref({
  scale: 1,
  offsetX: 0,
  offsetY: 0
})
let zoomBehavior = null // 缩放行为
let transform = d3.zoomIdentity // 当前变换状态
// DOM 引用
const canvas = ref(null)
let svg = null
let simulation = null

// 配置
const levelConfig = {
  colors: [
    "#08d2ea",    // 第一层 - 荧光蓝 (最亮)
    "#4fc3f7",    // 第二层 - 亮天蓝
    "#4dd0e1",    // 第三层 - 电子蓝
    "#1d7e9b",    // 第四层 - 深科技蓝
    "#08b8ea",    // 第五层 - 霓虹蓝
    "#20a0ef"     // 第六层 - 深靛蓝 (最深)
  ],
  sizes: [100, 80, 60, 40, 30, 20],
  names: ['一级关联', '二级关联', '三级关联', '四级关联', '五级关联', '六级节点'],
  tagTypes: ['danger', 'warning', 'success', 'info', 'primary', '']
}
// 计算属性
const levelName = computed(() => {
  return levelConfig.names[getSafeLevel(selectedNode.value?.level-1)] || '未知层级'
})

const levelTagType = computed(() => {
  return levelConfig.tagTypes[getSafeLevel(selectedNode.value?.level)] || ''
})

const filteredNodes = computed(() => {
  return nodes.value.filter(node =>
      selectedLevels.value.includes(getSafeLevel(node.level)) &&
      (searchKeyword.value === '' ||
          node.name.toLowerCase().includes(searchKeyword.value.toLowerCase())))
})

const filteredLinks = computed(() => {
  const nodeIds = new Set(filteredNodes.value.map(node => node.id))
  return links.value.filter(link =>
      nodeIds.has(link.source) && nodeIds.has(link.target))
})

// 辅助函数
function getSafeLevel(level) {
  return Math.min(Math.max(level || 0, 0), levelConfig.colors.length - 1)
}

// 生命周期钩子
onMounted(async () => {
  await fetchData()
  initGraph()
})

// 方法
async function fetchData() {
  loading.value = true
  try {
    const response = await getKnowledgeGraphList()
    nodes.value = response.nodes.map(node => ({
      ...node,
      level: getSafeLevel(node.level)
    }))
    links.value = response.links

    // 确保links中的节点存在
    const nodeIds = new Set(nodes.value.map(node => node.id))
    links.value = links.value.filter(link =>
        nodeIds.has(link.source) && nodeIds.has(link.target)
    )

    // 添加坐标信息如果不存在
    nodes.value.forEach(node => {
      if (!node.x) node.x = Math.random() * 500
      if (!node.y) node.y = Math.random() * 500
    })

    if (svg) {
      svg.selectAll('*').remove()
      initGraph()
    }
  } catch (err) {
    error.value = err.message
    ElMessage.error('加载数据失败: ' + err.message)
  } finally {
    loading.value = false
  }
}

// 初始化图谱
function initGraph() {
  if (!canvas.value) return

  const width = canvas.value.clientWidth
  const height = canvas.value.clientHeight

  d3.select(canvas.value).selectAll('*').remove()

  // 创建缩放行为
  initZoomBehavior()

  svg = d3.select(canvas.value)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .call(zoomBehavior)
      .append('g')

  // 科技感箭头定义
  svg.append('defs').selectAll('marker')
      .data(['end'])
      .enter().append('marker')
      .attr('id', d => d)
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 30)
      .attr('refY', 0)
      .attr('markerWidth', 8)
      .attr('markerHeight', 8)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', 'rgba(100, 181, 246, 1)')
      .attr('stroke', 'none')

  // 发光效果滤镜
  const defs = svg.append('defs')
  const glowFilter = defs.append('filter')
      .attr('id', 'glow')
      .attr('height', '150%')
      .attr('width', '150%')

  glowFilter.append('feGaussianBlur')
      .attr('stdDeviation', '3.5')
      .attr('result', 'coloredBlur')

  const feMerge = glowFilter.append('feMerge')
  feMerge.append('feMergeNode').attr('in', 'coloredBlur')
  feMerge.append('feMergeNode').attr('in', 'SourceGraphic')

  // 初始化力导向模拟
  // 先初始化力导向模拟
  simulation = d3.forceSimulation()
      .force('link', d3.forceLink().id(d => d.id).distance(120))
      .force('charge', d3.forceManyBody().strength(-800))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(d => levelConfig.sizes[getSafeLevel(d.level)] + 10))
      .alphaDecay(0.02)
      .velocityDecay(0.4)

  // 根据层级设置初始位置
  nodes.value.forEach(node => {
    const level = getSafeLevel(node.level)
    const radius = level * 100
    const angle = Math.random() * Math.PI * 2

    node.x = width / 2 + (level === 0 ? 0 : Math.cos(angle) * radius)
    node.y = height / 2 + (level === 0 ? 0 : Math.sin(angle) * radius)

    node.x += (Math.random() - 0.5) * 30
    node.y += (Math.random() - 0.5) * 30
  })

  // 添加径向力
  simulation.force("radial", d3.forceRadial()
      .radius(d => getSafeLevel(d.level) * 100)
      .x(width / 2)
      .y(height / 2)
      .strength(0.1))

  // 设置初始位置后再更新图形
  updateGraph()

  // 延迟执行初始缩放，确保节点已渲染
  setTimeout(() => {
    applyInitialZoom()
  }, 100)
}

function applyInitialZoom() {
  if (!svg || !canvas.value) return

  const width = canvas.value.clientWidth
  const height = canvas.value.clientHeight

  // 使用simulation节点的位置数据而不是DOM元素
  if (filteredNodes.value.length === 0) return

  // 计算边界
  const xExtent = d3.extent(filteredNodes.value, d => d.x)
  const yExtent = d3.extent(filteredNodes.value, d => d.y)

  // 计算需要的缩放比例
  const xScale = width / (xExtent[1] - xExtent[0] + 200)
  const yScale = height / (yExtent[1] - yExtent[0] + 200)
  const scale = Math.min(xScale, yScale, 1) * 0.9

  // 计算中心点
  const centerX = (xExtent[0] + xExtent[1]) / 2
  const centerY = (yExtent[0] + yExtent[1]) / 2

  const clampedScale = Math.max(0.1, Math.min(scale, 5))

  // 应用变换
  svg.call(
      zoomBehavior.transform,
      d3.zoomIdentity
          .translate(width / 2, height / 2)
          .scale(clampedScale)
          .translate(-centerX, -centerY)
  )
}

function updateGraph() {
  if (!svg) return

  // 科技感连线
  const link = svg.selectAll('.link')
      .data(filteredLinks.value)
      .join('line')
      .attr('class', 'link')
      .attr('stroke', 'rgba(0,140,246,0.7)')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', function (d) {
        return d.type === '特殊关系' ? '5,3' : '0'
      })
      .attr('marker-end', 'url(#end)')

  // 关系类型标签
  const linkText = svg.selectAll('.link-text')
      .data(filteredLinks.value)
      .join('text')
      .attr('class', 'link-text')
      .attr('font-size', '8px')
      .attr('fill', '#ffffff')
      .attr('text-shadow', '0 0 5px #00F0FF')
      .text(d => d.type)
      .style('opacity', 0)
      .style('display', 'none')

  // 科技感节点
  const node = svg.selectAll('.node')
      .data(filteredNodes.value, d => d.id)
      .join('g')
      .attr('class', 'node')
      .call(d3.drag()
          .on('start', dragStarted)
          .on('drag', dragged)
          .on('end', dragEnded))
      .on('click', (event, d) => selectNode(d))

  node.selectAll('*').remove()

  // 节点外圈发光效果
  node.append('circle')
      .attr('r', d => levelConfig.sizes[getSafeLevel(d.level)] + 5)
      .attr('fill', d => levelConfig.colors[getSafeLevel(d.level)])
      .attr('opacity', 0.3)
      .attr('filter', 'url(#glow)')

  // 主节点圆形
  node.append('circle')
      .attr('r', d => levelConfig.sizes[getSafeLevel(d.level)])
      .attr('fill', d => levelConfig.colors[getSafeLevel(d.level)])
      .attr('stroke', '#fff')
      .attr('stroke-width', 1.5)
      .attr('class', 'node-circle')

  // 节点文字
  node.append('text')
      .attr('dy', 4)
      .attr('text-anchor', 'middle')
      .text(d => d.name)
      .attr('fill', '#fff')
      .attr('font-size', d => Math.max(10, levelConfig.sizes[getSafeLevel(d.level)] - 4))
      .attr('font-weight', 'bold')
      .attr('text-shadow', '0 0 8px currentColor')
      .style('opacity', 0)
      .style('display', 'none')

  // 力导向模拟
  simulation.nodes(filteredNodes.value).on('tick', () => {
    link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => {
          const angle = Math.atan2(d.target.y - d.source.y, d.target.x - d.source.x)
          return d.target.x - (levelConfig.sizes[getSafeLevel(d.target.level)] + 2) * Math.cos(angle)
        })
        .attr('y2', d => {
          const angle = Math.atan2(d.target.y - d.source.y, d.target.x - d.source.x)
          return d.target.y - (levelConfig.sizes[getSafeLevel(d.target.level)] + 2) * Math.sin(angle)
        })

    linkText
        .attr('x', d => (d.source.x + d.target.x) / 2)
        .attr('y', d => (d.source.y + d.target.y) / 2)

    node.attr('transform', d => `translate(${d.x},${d.y})`)
  })

  simulation.force('link').links(filteredLinks.value)

  // 应用当前缩放状态
  if (transform) {
    handleZoom({transform})
  }
}

const initZoomBehavior = () => {
  zoomBehavior = d3.zoom()
      .scaleExtent([0.1, 5])
      .on('zoom', handleZoom)
      .on('end', () => {
        transform = d3.zoomTransform(canvas.value)
      })
}

function handleZoom(event) {
  svg.attr('transform', event.transform)
  viewState.value = {
    scale: event.transform.k,
    offsetX: event.transform.x,
    offsetY: event.transform.y
  }
  transform = event.transform

  // 根据缩放级别控制元素显示
  const currentScale = event.transform.k

  // 节点文字显示逻辑 - 阈值降低到0.05
  svg.selectAll('.node text')
      .style('display', currentScale > 0.3 ? 'block' : 'none')
      .style('opacity', Math.min(1, currentScale * 3)) // 更快的透明度变化

  // 关系标签显示逻辑 - 阈值降低到0.05
  svg.selectAll('.link-text')
      .style('display', currentScale > 0.3 ? 'block' : 'none')
      .style('opacity', Math.min(1, currentScale * 2)) // 更快的透明度变化
}

function dragStarted(event, d) {
  if (!event.active) simulation.alphaTarget(0.3).restart()
  d.fx = d.x
  d.fy = d.y
}

function dragged(event, d) {
  d.fx = event.x
  d.fy = event.y
}

function dragEnded(event, d) {
  if (!event.active) simulation.alphaTarget(0)
  d.fx = null
  d.fy = null
}

function selectNode(node) {
  selectedNode.value = node
  if (svg) {
    // 重置所有样式
    svg.selectAll('.node-circle')
        .attr('stroke', null)
        .attr('stroke-width', 0)

    svg.selectAll('.link')
        .attr('stroke', '#999')
        .attr('stroke-width', 1.5)
        .classed('highlight', false)

    svg.selectAll('.link-text')
        .attr('font-weight', 'normal')

    // 高亮选中节点
    svg.selectAll('.node')
        .filter(d => d.id === node.id)
        .select('.node-circle')
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)

    // 高亮关联连线和文本
    const connectedLinks = filteredLinks.value.filter(
        link => link.source === node.id || link.target === node.id
    )

    svg.selectAll('.link')
        .filter(d => connectedLinks.includes(d))
        .attr('stroke', '#ffeb3b')
        .attr('stroke-width', 2)
        .classed('highlight', true)

    svg.selectAll('.link-text')
        .filter(d => connectedLinks.includes(d))
        .attr('font-weight', 'bold')
  }
}

function resetView() {
  if (canvas.value && svg) {
    applyInitialZoom()
  }
}

// 监听筛选条件变化
watch([selectedLevels, searchKeyword], () => {
  if (svg) updateGraph()
})
</script>

<style scoped>
.knowledge-graph-container {
  height: 100vh;
  display: flex;
  background-color: #f5f7fa;
}

.graph-wrapper {
  position: relative;
  height: 100%;
  background-color: #0a192f;
  border-radius: 8px;
  overflow: hidden;
}

.graph-canvas {
  width: 100%;
  height: 100%;
}

.reset-view-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 10;
}

.node-detail-panel {
  position: absolute;
  top: 200px;
  right: 10px;
  width: 250px;
  z-index: 100;
  background-color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.2);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.close-btn {
  padding: 0;
  margin-left: auto;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  z-index: 10;
}

.loading-icon {
  font-size: 40px;
  margin-bottom: 10px;
  animation: rotating 2s linear infinite;
}

@keyframes rotating {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* D3.js 元素样式 */
:deep(.node-circle) {
  transition: all 0.3s;
}

:deep(.node-circle:hover) {
  stroke: #00F0FF !important;
  stroke-width: 3px !important;
  filter: drop-shadow(0 0 10px currentColor);
  transform: scale(1.1);
}

:deep(.link) {
  transition: all 0.3s;
}

:deep(.link:hover) {
  stroke: #FF2D75 !important;
  stroke-width: 3px !important;
}

:deep(.link.highlight) {
  stroke: #FFD300 !important;
  stroke-width: 3px !important;
  animation: pulse 1.5s infinite;
}

:deep(.node text),
:deep(.link-text) {
  transition: opacity 0.3s ease;
}

:deep(.node-circle) {
  opacity: 1 !important;
}

@keyframes pulse {
  0% {
    stroke-opacity: 0.6;
  }
  50% {
    stroke-opacity: 1;
  }
  100% {
    stroke-opacity: 0.6;
  }
}
</style>