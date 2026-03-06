<template>
  <div class="knowledge-graph-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>知识图谱与状态画像算法模型可视化</span>
          <div class="action-buttons">
            <el-select
                v-model="selectedNodeName"
                filterable
                remote
                reserve-keyword
                placeholder="搜索节点名称"
                :remote-method="remoteSearch"
                :loading="loading"
                clearable
                style="width: 180px; margin-right: 10px;"
            >
              <el-option
                  v-for="item in nodeOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
              />
            </el-select>
            <el-button type="primary" :icon="Search" @click="handleNodeSelect"/>
            <el-upload
                :show-file-list="false"
                :before-upload="beforeUpload"
                :on-success="handleSuccess"
                :on-error="handleError"
                :http-request="handleUpload"
                accept=".csv"
            >
              <!--              <el-button type="primary" :icon="Upload">上传CSV</el-button>-->
            </el-upload>
            <el-button type="success" @click="refreshGraph" :icon="Refresh">刷新图谱</el-button>
          </div>
        </div>
      </template>

      <div class="graph-content">
        <div ref="graphContainer" class="graph-canvas-container"></div>
        <!-- 节点详情卡片 -->
        <el-card class="node-info-card" shadow="hover" v-if="showNodeInfo">
          <template #header>
            <div class="info-card-header">
              <div class="header-content">
                <span class="header-title">节点详情</span>
                <el-tag type="info">{{ selectedNode.type }}</el-tag>
              </div>
              <el-button
                  type="danger"
                  size="small"
                  circle
                  @click="closeNodeInfo"
                  class="close-button"
              >
                <el-icon><Close /></el-icon>
              </el-button>
            </div>
          </template>
          <!--属性详情-->
          <div class="node-details-content">
            <h3 class="node-title">{{ selectedNode.name }}</h3>
            <p v-if="selectedNode.desc" class="node-description">
              <strong>描述: </strong>{{ selectedNode.desc }}
            </p>
            <el-scrollbar class="node-details-scrollbar" max-height="400px">
              <el-descriptions
                  v-if="Object.keys(selectedNode.properties).length > 0"
                  :column="1"
                  border
                  class="properties-container"
              >
                <el-descriptions-item
                    v-for="(value, key) in selectedNode.properties"
                    :key="key"
                    :label="key"
                >
                  {{ value }}
                </el-descriptions-item>
              </el-descriptions>
            </el-scrollbar>
          </div>
        </el-card>
      </div>

<!--      <div class="legend-container">-->
<!--        <h4>图例说明</h4>-->
<!--        <div class="legend-items">-->
<!--          <div v-for="(color, type) in legendData" :key="type" class="legend-item">-->
<!--            <span class="legend-color" :style="{ backgroundColor: color }"></span>-->
<!--            <span class="legend-label">{{ type }}</span>-->
<!--          </div>-->
<!--        </div>-->
<!--      </div>-->
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as d3 from 'd3'
import { ElMessage } from 'element-plus'
import { Upload, Refresh, Search, Close } from '@element-plus/icons-vue'
import { importGraph, getNodeList, getGraphList } from '@/api/graph/index.js'

const loading = ref(false)
const nodeOptions = ref([])
const selectedNodeName = ref('')
const graphContainer = ref(null)
const selectedNode = ref(null)
const showNodeInfo = ref(false)
const legendData = ref({})

let simulation = null
let canvas = null
let context = null
let transform = d3.zoomIdentity
let zoomBehavior = null
let animationFrameId = null


// 科技感配色方案
const color = d3.scaleOrdinal()
    .domain(["设备", "类型", "属性", "关系", "其他"])
    .range(["#4fc3f7", "#4dd0e1", "#4db6ac", "#81c784", "#aed581"])

// 关系类型颜色
const linkColor = d3.scaleOrdinal()
    .domain(["包含", "属于", "关联", "依赖", "其他"])
    .range(["rgba(129, 199, 132, 0.7)", "rgba(77, 182, 172, 0.7)", "rgba(79, 195, 247, 0.7)", "rgba(174, 213, 129, 0.7)", "rgba(255, 152, 0, 0.7)"])

// 初始化图谱
const initGraph = () => {
  if (!graphContainer.value) return

  // 清除旧内容
  const container = graphContainer.value
  container.innerHTML = ''

  const width = container.clientWidth
  const height = container.clientHeight > 0 ? container.clientHeight : 830

  // 创建Canvas元素
  canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.style.backgroundColor = '#0a192f'
  canvas.style.borderRadius = '8px'
  container.appendChild(canvas)

  context = canvas.getContext('2d')

  // 初始化缩放行为
  zoomBehavior = d3.zoom()
      .scaleExtent([0.01, 5])
      .on('zoom', (event) => {
        transform = event.transform
        renderGraph()
      })
      .on('end', () => {
        // 确保zoom操作结束后状态一致
        transform = d3.zoomTransform(canvas)
      })

  d3.select(canvas).call(zoomBehavior)
}

// 远程搜索节点
const remoteSearch = async (query) => {
  if (query) {
    loading.value = true
    try {
      const res = await getNodeList(query)
      if (res.code === 200) {
        nodeOptions.value = res.data.map(item => ({
          value: item.name,
          label: item.name
        }))
      } else {
        throw new Error(res.msg || '获取节点列表失败')
      }
    } catch (error) {
      ElMessage.error(error.message)
    } finally {
      loading.value = false
    }
  } else {
    nodeOptions.value = []
  }
}

// 处理节点选择
const handleNodeSelect = async () => {
  if (!selectedNodeName.value) {
    ElMessage.warning("请先选择或输入节点名称")
    return
  }
  try {
    const res = await getGraphList(selectedNodeName.value)
    if (res) {
      processGraphData(res)
      // 等待图形数据更新完成
      await nextTick()
      // 1. 获取当前所有节点
      const nodes = simulation.nodes()
      if (nodes.length === 0) return

      // 2. 计算节点边界（在图形坐标系中）
      let minX = Infinity, maxX = -Infinity
      let minY = Infinity, maxY = -Infinity

      nodes.forEach(node => {
        minX = Math.min(minX, node.x)
        maxX = Math.max(maxX, node.x)
        minY = Math.min(minY, node.y)
        maxY = Math.max(maxY, node.y)
      })

      // 3. 添加边距
      const padding = 80
      minX -= padding
      maxX += padding
      minY -= padding
      maxY += padding

      // 4. 计算最佳缩放比例（基于当前画布大小）
      const width = canvas.width
      const height = canvas.height
      const graphWidth = maxX - minX
      const graphHeight = maxY - minY

      const targetScale = Math.min(
          width / graphWidth * 0.9,
          height / graphHeight * 0.9,
          3 // 最大不超过3倍
      )

      // 5. 计算中心点
      const centerX = (minX + maxX) / 2
      const centerY = (minY + maxY) / 2

      // 6. 计算目标transform（保持当前缩放中心）
      const currentTransform = d3.zoomTransform(canvas)
      const targetTransform = d3.zoomIdentity
          .translate(
              width / 2 - centerX * targetScale,
              height / 2 - centerY * targetScale
          )
          .scale(targetScale)

      // 7. 平滑过渡动画
      const duration = 1000
      const startTime = Date.now()

      const animate = () => {
        const elapsed = Date.now() - startTime
        const progress = Math.min(elapsed / duration, 1)
        const easeProgress = easeOutCubic(progress)

        // 插值计算当前transform
        const newTransform = d3.zoomIdentity
            .translate(
                currentTransform.x + (targetTransform.x - currentTransform.x) * easeProgress,
                currentTransform.y + (targetTransform.y - currentTransform.y) * easeProgress
            )
            .scale(
                currentTransform.k + (targetTransform.k - currentTransform.k) * easeProgress
            )

        // 关键点：直接应用transform到zoomBehavior
        zoomBehavior.transform(
            d3.select(canvas),
            newTransform
        )

        if (progress < 1) {
          requestAnimationFrame(animate)
        }
      }

      animate()
    } else {
      throw new Error('获取图谱数据失败')
    }
  } catch (error) {
    ElMessage.error(error.message)
  }
}

// 缓动函数 - 平滑减速
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

// CSV文件上传
const handleUpload = async (options) => {
  try {
    const formData = new FormData()
    formData.append('file', options.file)

    const res = await importGraph(formData)

    if (res.code === 200) {
      ElMessage.success(res.msg || 'CSV数据导入成功')
      loadGraphData()
    } else {
      throw new Error(res.msg || '上传失败')
    }
  } catch (error) {
    ElMessage.error(`上传失败: ${error.message}`)
  }
}

// 加载图谱数据
const loadGraphData = async () => {
  try {
    const res = await getGraphList(selectedNodeName.value)
    if (res) {
      processGraphData(res)
    } else {
      throw new Error('获取图谱数据失败')
    }
  } catch (error) {
    console.error('获取图谱数据失败:', error)
    ElMessage.error(`获取图谱数据失败: ${error.message}`)
  }
}

// 处理图谱数据
const processGraphData = (data) => {
  if (!data.nodes || !data.links) {
    console.error('图谱数据缺少节点或关系', data)
    throw new Error('图谱数据缺少节点或关系')
  }

  // 1. 创建节点ID映射表
  const nodeMap = {}
  data.nodes.forEach(node => {
    nodeMap[node.id || node.name] = node
  })

  // 2. 提取节点类型用于图例
  const uniqueNodeTypes = [...new Set(data.nodes.map(node => node.type))]
  legendData.value = {}
  uniqueNodeTypes.forEach((type, i) => {
    legendData.value[type] = color(type)
  })

  // 3. 处理links数据 - 修正格式
  const processedLinks = data.links.map(link => {
    if (!nodeMap[link.source] || !nodeMap[link.target]) {
      console.warn('无效的连接关系:', link)
      return null
    }
    return {
      source: link.source,
      target: link.target,
      type: link.properties?.type || '关系',
      properties: link.properties || {}
    }
  }).filter(link => link !== null)

  const graph = {
    nodes: data.nodes.map(node => ({
      id: node.id || node.name,
      name: node.name,
      type: node.type || '未知类型',
      properties: node.properties || {},
      desc: node.desc || '',
      x: Math.random() * graphContainer.value.clientWidth * 0.8,
      y: Math.random() * 600 * 0.8
    })),
    links: processedLinks
  }

  // 初始化力导向图模拟
  initForceSimulation(graph)

  // 初始渲染
  renderGraph()
}

// 初始化力导向图模拟（模拟系统会持续运行，直到达到稳定状态（能量最小化）。）
const initForceSimulation = (graphData) => {
  if (simulation) {
    simulation.stop()
    simulation = null
  }

  const width = graphContainer.value.clientWidth
  const height = graphContainer.value.clientHeight > 0 ? graphContainer.value.clientHeight : 830

  simulation = d3.forceSimulation(graphData.nodes)
      .force("link", d3.forceLink(graphData.links)
          .id(d => d.id)
          .distance(120) // 增加节点间距
      )
      .force("charge", d3.forceManyBody()
          .strength(-600) // 调整斥力强度
      )
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide()
          .radius(30) // 增加碰撞半径
          .iterations(2)
      )
      .force("x", d3.forceX(width / 2).strength(0.03)) // 降低中心引力
      .force("y", d3.forceY(height / 2).strength(0.03))
      .alphaDecay(0.02)
      .velocityDecay(0.5) // 增加速度衰减
      // .alphaTarget(0.1) // 设置初始活跃度
      // .restart()

  // 优化tick事件处理
  simulation.on('tick', () => {
    if (!animationFrameId) {
      animationFrameId = requestAnimationFrame(renderGraph)
    }
  })

  // 设置初始位置
  const radius = Math.min(width, height) * 0.4
  const centerX = width / 2
  const centerY = height / 2
  const angleStep = (2 * Math.PI) / graphData.nodes.length

  simulation.nodes().forEach((node, i) => {
    node.x = centerX + radius * Math.cos(i * angleStep)
    node.y = centerY + radius * Math.sin(i * angleStep)
  })

  // 初始缩放和平移
  const padding = 50
  const xExtent = d3.extent(graphData.nodes, d => d.x)
  const yExtent = d3.extent(graphData.nodes, d => d.y)
  const graphWidth = xExtent[1] - xExtent[0] + padding * 2
  const graphHeight = yExtent[1] - yExtent[0] + padding * 2
  const scale = Math.min(
      width / graphWidth,
      height / graphHeight,
      0.06
  )
  const centerGraphX = (xExtent[0] + xExtent[1]) / 2
  const centerGraphY = (yExtent[0] + yExtent[1]) / 2
  const translate = [
    width / 2 - centerGraphX * scale,
    height / 2 - centerGraphY * scale
  ]

  transform = d3.zoomIdentity
      .translate(translate[0], translate[1])
      .scale(scale)

  d3.select(canvas).call(zoomBehavior.transform, transform)

}

// 渲染图谱
const renderGraph = () => {
  animationFrameId = null
  if (!context || !simulation) return

  const width = canvas.width
  const height = canvas.height

  // 清除画布
  context.clearRect(0, 0, width, height)

  // 保存当前状态
  context.save()

  // 应用变换
  context.translate(transform.x, transform.y)
  context.scale(transform.k, transform.k)

  // 绘制网格背景
  drawGrid(context, width, height, transform)

  // 获取当前节点和连线数据
  const nodes = simulation.nodes()
  const links = simulation.force("link").links()

  // 绘制连线
  links.forEach(link => {
    if (link.source && link.target) {
      // 计算连线角度和关键点
      const startX = link.source.x
      const startY = link.source.y
      const endX = link.target.x
      const endY = link.target.y
      const angle = Math.atan2(endY - startY, endX - startX)
      const midX = (startX + endX) / 2
      const midY = (startY + endY) / 2

      // 1. 绘制主连线（带透明度）
      context.beginPath()
      context.moveTo(startX, startY)
      context.lineTo(endX, endY)
      context.strokeStyle = `rgba(100, 181, 246, 0.7)` // 半透明蓝色
      context.lineWidth = 2 / transform.k
      context.stroke()

      // 2. 绘制方向指示箭头（更精致的三角形）
      if (transform.k > 0.5) {
        const arrowSize = 8 / transform.k // 根据缩放调整箭头大小
        const arrowOffset = 15 / transform.k // 箭头离中点的距离

        // 箭头位置（从中点向目标节点偏移）
        const arrowX = midX + Math.cos(angle) * arrowOffset
        const arrowY = midY + Math.sin(angle) * arrowOffset

        // 绘制三角形箭头
        context.beginPath()
        context.moveTo(arrowX, arrowY)
        context.lineTo(
            arrowX - arrowSize * Math.cos(angle - Math.PI / 5),
            arrowY - arrowSize * Math.sin(angle - Math.PI / 5)
        )
        context.lineTo(
            arrowX - arrowSize * Math.cos(angle + Math.PI / 5),
            arrowY - arrowSize * Math.sin(angle + Math.PI / 5)
        )
        context.closePath()
        context.fillStyle = `rgba(100, 181, 246, 0.9)` // 稍深的蓝色
        context.fill()
      }

      // 3. 绘制关系类型标签（简约现代风格）
      if (transform.k > 0.7) {
        const label = link.type || '关系'
        const labelX = midX - Math.cos(angle) * 10 // 向源节点偏移
        const labelY = midY - Math.sin(angle) * 10

        // 先绘制文字背景（轻微模糊效果）
        context.font = `${Math.min(14, 12 / transform.k)}px 'Segoe UI', Arial, sans-serif`
        const textWidth = context.measureText(label).width

        context.fillStyle = 'rgba(30, 50, 80, 0.7)' // 深蓝背景
        context.beginPath()
        context.roundRect(
            labelX - textWidth/2 - 5,
            labelY - 10,
            textWidth + 10,
            20,
            10
        )
        context.fill()

        // 再绘制文字（带轻微阴影）
        context.fillStyle = '#ffffff'
        context.shadowColor = 'rgba(0, 0, 0, 0.3)'
        context.shadowBlur = 2
        context.textAlign = 'center'
        context.textBaseline = 'middle'
        context.fillText(label, labelX, labelY)

        // 重置阴影
        context.shadowColor = 'transparent'
      }
    }
  })

  // 绘制节点
  nodes.forEach(node => {
    // 绘制节点圆圈
    context.beginPath()
    context.arc(node.x, node.y, 18, 0, 2 * Math.PI)
    context.fillStyle = color(node.type)
    context.fill()

    // 绘制节点边框
    context.strokeStyle = node === selectedNode.value ? '#ff00f2' : '#00f2ff'
    context.lineWidth = (node === selectedNode.value ? 4 : 2) / transform.k
    context.stroke()

    // 绘制节点文本
    context.fillStyle = '#e6f1ff'
    context.font = `${Math.min(12, 24 / transform.k)}px Arial`
    context.textAlign = 'center'
    context.textBaseline = 'middle'

    // 根据缩放级别调整文本显示
    if (transform.k > 0.5) {
      // 节点内部文本
      context.fillText(
          node.name.length > 6 ? node.name.substring(0, 5) + '...' : node.name,
          node.x,
          node.y
      )
    }
  })

  // 恢复状态
  context.restore()
}

// 绘制网格背景
const drawGrid = (context, width, height, transform) => {
  const gridSize = 40
  const scaledGridSize = gridSize * transform.k

  // 只在实际可见的范围内绘制网格
  const visibleX1 = -transform.x / transform.k
  const visibleX2 = (width - transform.x) / transform.k
  const visibleY1 = -transform.y / transform.k
  const visibleY2 = (height - transform.y) / transform.k

  context.fillStyle = '#0a192f'
  context.fillRect(visibleX1, visibleY1, visibleX2 - visibleX1, visibleY2 - visibleY1)

  context.strokeStyle = '#1a2a4a'
  context.lineWidth = 1 / transform.k

  // 绘制垂直线
  const startX = Math.floor(visibleX1 / scaledGridSize) * scaledGridSize
  for (let x = startX; x < visibleX2; x += scaledGridSize) {
    context.beginPath()
    context.moveTo(x, visibleY1)
    context.lineTo(x, visibleY2)
    context.stroke()
  }

  // 绘制水平线
  const startY = Math.floor(visibleY1 / scaledGridSize) * scaledGridSize
  for (let y = startY; y < visibleY2; y += scaledGridSize) {
    context.beginPath()
    context.moveTo(visibleX1, y)
    context.lineTo(visibleX2, y)
    context.stroke()
  }
}

// 关闭节点详情
const closeNodeInfo = () => {
  showNodeInfo.value = false
  selectedNode.value = null
  renderGraph()
}

// 文件上传处理
const beforeUpload = (file) => {
  const isCSV = file.type === 'text/csv' || file.name.endsWith('.csv')
  if (!isCSV) {
    ElMessage.error('只能上传CSV文件')
    return false
  }
  return true
}

const handleSuccess = (response) => {
  ElMessage.success('文件上传成功')
  loadGraphData()
}

const handleError = () => {
  ElMessage.error('文件上传失败')
}

// 刷新图谱
const refreshGraph = () => {
  selectedNodeName.value = ''
  loadGraphData()
}

// 组件挂载时初始化
onMounted(() => {
  initGraph()
  loadGraphData()

  // 添加窗口大小变化监听
  window.addEventListener('resize', () => {
    if (graphContainer.value) {
      initGraph()
      if (simulation) {
        renderGraph()
      }
    }
  })

  // 添加点击事件监听
  if (canvas) {
    canvas.addEventListener('click', handleCanvasClick)
  }
})

// 处理Canvas点击事件
const handleCanvasClick = (event) => {
  if (!canvas || !transform) return

  const rect = canvas.getBoundingClientRect()
  const x = (event.clientX - rect.left - transform.x) / transform.k
  const y = (event.clientY - rect.top - transform.y) / transform.k

  // 查找点击的节点
  const clickedNode = simulation?.nodes().find(node => {
    const dx = node.x - x
    const dy = node.y - y
    return Math.sqrt(dx * dx + dy * dy) < 20 // 稍微增大点击区域
  })

  if (clickedNode) {
    selectedNode.value = clickedNode
    showNodeInfo.value = true
    renderGraph()
  } else {
    closeNodeInfo()
  }
}

// 组件卸载前清理
onBeforeUnmount(() => {
  if (simulation) simulation.stop()
  window.removeEventListener('resize', initGraph)
  if (canvas) {
    canvas.removeEventListener('click', handleCanvasClick)
  }
})
</script>

<style scoped>
.knowledge-graph-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 10px;
}

.graph-content {
  display: flex;
  gap: 20px;
  position: relative;
  justify-content: center;
  align-items: center;
}

.graph-canvas-container {
  flex: 1;
  min-height: 830px;
  position: relative;
  z-index: 1;
}

.node-info-card {
  width: 320px;
  height: 530px;
  position: absolute;
  right: 15px;
  top: 100px;
  z-index: 10;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.node-details-scrollbar {
  display: flex;
  height: 400px;
  padding: 0 12px;
}

.node-details-content {
  min-height: 100%;
  padding-bottom: 20px;
  color: #e6f1ff;
}

.node-title {
  margin: 0 0 12px 0;
  font-size: 18px;
  color: #333;
}

.node-description {
  margin: 0 0 12px 0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.properties-container {
  margin-top: 12px;
}

/* 强制滚动容器正确显示 */
:deep(.el-scrollbar__wrap) {
  max-height: 100% !important;
  overflow-x: hidden;
}

/* 节点详情头部布局样式 */
.info-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}
.header-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-title {
  font-size: 16px;
  font-weight: 500;
}

.close-button {
  margin-left: auto;
  flex-shrink: 0;
}

:deep(.el-scrollbar__view) {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}
:deep(.el-scrollbar__thumb) {
  background-color: rgba(144, 147, 153, 0.3);
  transition: background-color .3s;
}

:deep(.el-scrollbar__thumb:hover) {
  background-color: rgba(144, 147, 153, 0.5);
}

/* 图例样式 */
.legend-container {
  margin-top: 20px;
}

.legend-items {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-top: 10px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.legend-label {
  font-size: 14px;
}
</style>