<template>
  <div class="knowledge-graph-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>电力设备知识图谱可视化</span>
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

      <div class="legend-container">
        <h4>图例说明</h4>
        <div class="legend-items">
          <div v-for="(color, type) in legendData" :key="type" class="legend-item">
            <span class="legend-color" :style="{ backgroundColor: color }"></span>
            <span class="legend-label">{{ type }}</span>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as d3 from 'd3'
import { ElMessage } from 'element-plus'
import { Upload, Refresh, Search, Close } from '@element-plus/icons-vue'
import { importGraph, getNodeList, getGraphList } from '@/api/graph/index.js'

// ====================== 状态管理 ======================
// 加载状态
const loading = ref(false)
// 节点搜索选项
const nodeOptions = ref([])
// 选中的节点名称
const selectedNodeName = ref('')
// 图形容器引用
const graphContainer = ref(null)
// 选中的节点信息
const selectedNode = ref(null)
// 是否显示节点详情卡片
const showNodeInfo = ref(false)
// 图例数据
const legendData = ref({})

// ====================== D3相关变量 ======================
let simulation = null // D3力导向图模拟器
let canvas = null     // Canvas元素
let context = null     // Canvas绘图上下文
let transform = d3.zoomIdentity // 当前变换状态
let zoomBehavior = null // 缩放行为
let animationFrameId = null // 动画帧ID

// ====================== 颜色方案 ======================
// 节点类型颜色映射
// 修改颜色映射，使用层级颜色
const color = d3.scaleOrdinal()
    .domain(["0", "1", "2", "3", "4"]) // 0为中心节点，数字越大层级越远
    .range(["#ff6b6b", "#4ecdc4", "#45aaf2", "#a55eea", "#f7b731"])

// 关系类型颜色映射
const linkColor = d3.scaleOrdinal()
    .domain(["包含", "属于", "关联", "依赖", "其他"])
    .range(["rgba(129, 199, 132, 0.7)", "rgba(77, 182, 172, 0.7)", "rgba(79, 195, 247, 0.7)", "rgba(174, 213, 129, 0.7)", "rgba(255, 152, 0, 0.7)"])

// ====================== 颜色方案 ======================


// ====================== 生命周期钩子 ======================
/**
 * 组件挂载时初始化图形和加载数据
 */
onMounted(() => {
  initGraph() // 初始化图形容器
  loadGraphData() // 加载初始图谱数据

  // 添加窗口大小变化监听
  window.addEventListener('resize', handleWindowResize)

  // 添加点击事件监听
  if (canvas) {
    canvas.addEventListener('click', handleCanvasClick)
  }
})

/**
 * 组件卸载前清理资源
 */
onBeforeUnmount(() => {
  // 停止力导向图模拟
  if (simulation) simulation.stop()

  // 移除事件监听
  window.removeEventListener('resize', handleWindowResize)
  if (canvas) {
    canvas.removeEventListener('click', handleCanvasClick)
  }

  // 取消动画帧
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
})

// ====================== 图形初始化相关函数 ======================
/**
 * 初始化图形容器和Canvas元素
 */
const initGraph = () => {
  if (!graphContainer.value) return

  // 清除旧内容
  const container = graphContainer.value
  container.innerHTML = ''

  // 设置容器尺寸
  const width = container.clientWidth
  const height = container.clientHeight > 0 ? container.clientHeight : 830

  // 创建Canvas元素
  canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.style.backgroundColor = '#0a192f'
  canvas.style.borderRadius = '8px'
  container.appendChild(canvas)

  // 获取绘图上下文
  context = canvas.getContext('2d')

  // 初始化缩放行为
  initZoomBehavior()
}

/**
 * 初始化缩放行为
 */
const initZoomBehavior = () => {
  zoomBehavior = d3.zoom()
      .scaleExtent([0.01, 5]) // 设置缩放范围
      .on('zoom', (event) => {
        transform = event.transform
        renderGraph() // 缩放时重新渲染图形
      })
      .on('end', () => {
        // 确保zoom操作结束后状态一致
        transform = d3.zoomTransform(canvas)
      })

  // 将缩放行为应用到Canvas
  d3.select(canvas).call(zoomBehavior)
}

// ====================== 数据加载相关函数 ======================
/**
 * 加载图谱数据
 */
const loadGraphData = async () => {
  try {
    const res = await getGraphList(selectedNodeName.value)
    if (res) {
      processGraphData(res) // 处理并显示图谱数据
    } else {
      throw new Error('获取图谱数据失败')
    }
  } catch (error) {
    console.error('获取图谱数据失败:', error)
    ElMessage.error(`获取图谱数据失败: ${error.message}`)
  }
}

/**
 * 处理图谱数据并初始化力导向图
 * @param {Object} data - 图谱数据
 */
/**
 * 处理图谱数据并初始化力导向图
 * @param {Object} data - 图谱数据
 */
/**
 * 处理图谱数据并初始化力导向图
 * @param {Object} data - 图谱数据
 */
const processGraphData = (data) => {
  if (!data.nodes || !data.links) {
    console.error('图谱数据缺少节点或关系', data)
    throw new Error('图谱数据缺少节点或关系')
  }

  // 1. 创建节点ID映射表
  const nodeMap = createNodeMap(data.nodes)

  // 2. 计算节点层级（多中心版本）
  const nodesWithLevel = calculateNodeLevelsMultiCenter(data.nodes, data.links)

  // 3. 初始化图例数据
  initLegendData(nodesWithLevel)

  // 4. 处理连接关系数据
  const processedLinks = processLinks(data.links, nodeMap)

  // 5. 构建图形数据结构
  const graph = {
    nodes: nodesWithLevel.map(node => ({
      id: node.id || node.name,
      name: node.name,
      type: node.type || '未知类型',
      level: node.level || "0", // 添加层级属性
      isCenter: node.isCenter || false, // 是否为中心节点
      properties: node.properties || {},
      desc: node.desc || '',
      x: Math.random() * graphContainer.value.clientWidth * 0.8,
      y: Math.random() * 600 * 0.8
    })),
    links: processedLinks
  }

  // 6. 初始化力导向图模拟
  initForceSimulation(graph)

  // 初始渲染
  renderGraph()
}

/**
 * 计算节点层级（多中心版本）
 * @param {Array} nodes - 节点数组
 * @param {Array} links - 连接关系数组
 * @returns {Array} 带层级的节点数组
 */
const calculateNodeLevelsMultiCenter = (nodes, links) => {
  // 1. 识别所有中心节点（顶点类型或度数高的节点）
  const centerNodes = identifyCenterNodes(nodes, links)

  // 2. 创建邻接表
  const adjacencyList = {}
  nodes.forEach(node => {
    adjacencyList[node.id || node.name] = []
  })

  links.forEach(link => {
    adjacencyList[link.source].push(link.target)
    adjacencyList[link.target].push(link.source)
  })

  // 3. 计算每个节点到最近中心节点的最短距离
  const nodeLevels = {}
  const visited = {}
  const queue = []

  // 初始化：所有中心节点层级为0
  centerNodes.forEach(centerNode => {
    const centerId = centerNode.id || centerNode.name
    nodeLevels[centerId] = 0
    visited[centerId] = true
    queue.push({ id: centerId, distance: 0 })
    centerNode.isCenter = true
  })

  // 使用BFS计算最短距离
  while (queue.length > 0) {
    const { id, distance } = queue.shift()

    adjacencyList[id].forEach(neighborId => {
      if (!visited[neighborId]) {
        const newDistance = distance + 1
        nodeLevels[neighborId] = newDistance
        visited[neighborId] = true
        queue.push({ id: neighborId, distance: newDistance })
      }
    })
  }

  // 4. 为所有节点添加level属性
  return nodes.map(node => {
    const nodeId = node.id || node.name
    const distance = nodeLevels[nodeId] || Infinity

    // 确定层级分组
    let level
    if (node.isCenter) {
      level = "0" // 中心节点
    } else if (distance <= 1) {
      level = "1" // 直接连接中心节点的节点
    } else if (distance <= 2) {
      level = "2" // 二级节点
    } else if (distance <= 3) {
      level = "3" // 三级节点
    } else {
      level = "4+" // 更远的节点
    }

    return {
      ...node,
      level,
      distance // 保留原始距离值用于后续计算
    }
  })
}
/**
 * 识别中心节点
 * @param {Array} nodes - 节点数组
 * @param {Array} links - 连接关系数组
 * @returns {Array} 中心节点数组
 */
const identifyCenterNodes = (nodes, links) => {
  // 方法1：识别顶点类型的节点
  const vertexNodes = nodes.filter(node => node.type === "顶点")
  if (vertexNodes.length > 0) return vertexNodes

  // 方法2：如果没有顶点类型，则选择度数最高的前10%节点作为中心
  const nodeDegree = {}
  nodes.forEach(node => {
    nodeDegree[node.id || node.name] = 0
  })

  links.forEach(link => {
    nodeDegree[link.source]++
    nodeDegree[link.target]++
  })

  // 按度数排序
  const sortedNodes = [...nodes].sort((a, b) => {
    const degreeA = nodeDegree[a.id || a.name]
    const degreeB = nodeDegree[b.id || b.name]
    return degreeB - degreeA
  })

  // 取前10%作为中心节点（至少1个）
  const centerCount = Math.max(1, Math.floor(nodes.length * 0.1))
  return sortedNodes.slice(0, centerCount)
}

/**
 * 计算节点层级
 * @param {Array} nodes - 节点数组
 * @param {Array} links - 连接关系数组
 * @returns {Array} 带层级的节点数组
 */
const calculateNodeLevels = (nodes, links) => {
  // 1. 计算每个节点的度数
  const nodeDegree = {}
  nodes.forEach(node => {
    nodeDegree[node.id || node.name] = 0
  })

  links.forEach(link => {
    nodeDegree[link.source]++
    nodeDegree[link.target]++
  })

  // 2. 找出中心节点（度数最高的节点）
  let maxDegree = -1
  let centerNodeId = null
  Object.entries(nodeDegree).forEach(([nodeId, degree]) => {
    if (degree > maxDegree) {
      maxDegree = degree
      centerNodeId = nodeId
    }
  })

  // 3. 使用BFS算法计算每个节点的层级
  const nodeLevels = {}
  const visited = {}
  const queue = []

  // 中心节点层级为0
  nodeLevels[centerNodeId] = "0"
  visited[centerNodeId] = true
  queue.push(centerNodeId)

  // 创建邻接表
  const adjacencyList = {}
  nodes.forEach(node => {
    adjacencyList[node.id || node.name] = []
  })

  links.forEach(link => {
    adjacencyList[link.source].push(link.target)
    adjacencyList[link.target].push(link.source)
  })

  // BFS遍历
  while (queue.length > 0) {
    const currentId = queue.shift()
    const currentLevel = parseInt(nodeLevels[currentId])

    adjacencyList[currentId].forEach(neighborId => {
      if (!visited[neighborId]) {
        // 层级为当前节点层级+1，最多到4层
        const newLevel = Math.min(currentLevel + 1, 4)
        nodeLevels[neighborId] = newLevel.toString()
        visited[neighborId] = true
        queue.push(neighborId)
      }
    })
  }

  // 4. 为所有节点添加level属性
  return nodes.map(node => {
    const nodeId = node.id || node.name
    return {
      ...node,
      level: nodeLevels[nodeId] || "4" // 未访问到的节点放在最外层
    }
  })
}

/**
 * 创建节点ID映射表
 * @param {Array} nodes - 节点数组
 * @returns {Object} 节点ID映射表
 */
const createNodeMap = (nodes) => {
  const nodeMap = {}
  nodes.forEach(node => {
    nodeMap[node.id || node.name] = node
  })
  return nodeMap
}

/**
 * 初始化图例数据
 * @param {Array} nodes - 节点数组
 */
const initLegendData = (nodes) => {
  const uniqueLevels = [...new Set(nodes.map(node => node.level))]
  legendData.value = {}
  uniqueLevels.forEach((level) => {
    legendData.value[`层级 ${level}`] = color(level)
  })
}
/**
 * 处理连接关系数据
 * @param {Array} links - 连接关系数组
 * @param {Object} nodeMap - 节点ID映射表
 * @returns {Array} 处理后的连接关系数组
 */
const processLinks = (links, nodeMap) => {
  return links.map(link => {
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
}

// ====================== 力导向图模拟相关函数 ======================
/**
 * 初始化力导向图模拟
 * @param {Object} graphData - 图形数据
 */
const initForceSimulation = (graphData) => {
  // 清理旧模拟
  if (simulation) {
    simulation.stop()
    simulation = null
  }

  // 获取容器尺寸
  const width = graphContainer.value.clientWidth
  const height = graphContainer.value.clientHeight > 0 ? graphContainer.value.clientHeight : 830

  // 1. 初始化力导向模拟
  simulation = d3.forceSimulation(graphData.nodes)
      .force("link", initLinkForce(graphData))
      .force("charge", initManyBodyForce(graphData))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", initCollisionForce(graphData)) // 修改碰撞力
      .force("x", d3.forceX(width / 2).strength(0.05))
      .force("y", d3.forceY(height / 2).strength(0.05))
      .alphaDecay(0.02)
      .velocityDecay(0.5)
      .alphaTarget(0.1)
      .restart()
  // 修改连接力，使不同层级的连接有不同的距离
  simulation.force("link", d3.forceLink(graphData.links)
      .id(d => d.id)
      .distance(link => {
        // 根据连接的节点层级调整距离
        const sourceLevel = parseInt(link.source.level || "0")
        const targetLevel = parseInt(link.target.level || "0")
        const maxLevel = Math.max(sourceLevel, targetLevel)

        // 基础距离 + 层级加成
        return 80 + (maxLevel * 30)
      })
  )

  // 修改电荷力，使不同层级的节点有不同的排斥力
  simulation.force("charge", d3.forceManyBody()
      .strength(node => {
        // 中心节点排斥力更强，保持中心区域清晰
        if (node.level === "0") return -1000
        // 外层节点排斥力递减
        return -600 + (parseInt(node.level || "0") * 100)
      })
  )

  // 修改碰撞力，考虑层级
  simulation.force("collision", d3.forceCollide()
      .radius(node => {
        // 基础碰撞半径 + 层级调整
        const baseRadius = {
          "0": 36,
          "1": 28,
          "2": 22,
          "3": 18,
          "4+": 14
        }[node.level] || 14

        // 根据名称长度微调
        const nameLength = node.name?.length || 0
        return baseRadius + Math.min(nameLength * 0.6, 6)
      })
      .iterations(4) // 增加碰撞迭代次数
  )
  // 2. 优化tick事件处理
  let lastRenderTime = 0
  simulation.on('tick', () => {
    const now = performance.now()
    // 限制渲染频率，最高60fps
    if (now - lastRenderTime > 16) { // ~60fps
      lastRenderTime = now
      if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(renderGraph)
      }
    }
  })

  // 3. 设置初始布局 - 改进的环形布局
  applyInitialLayout(graphData, width, height)
}

/**
 * 初始化连接力
 * @param {Object} graphData - 图形数据
 * @returns {Object} 连接力配置
 */
const initLinkForce = (graphData) => {
  return d3.forceLink(graphData.links)
      .id(d => d.id)
      .distance(d => {
        // 根据节点度数动态调整连接距离
        const degree = graphData.links.filter(
            l => l.source === d.id || l.target === d.id
        ).length
        return 100 + Math.min(degree * 10, 100) // 基础100px，每多一个连接增加10px，最多200px
      })
}

/**
 * 初始化多体力
 * @param {Object} graphData - 图形数据
 * @returns {Object} 多体力配置
 */
const initManyBodyForce = (graphData) => {
  return d3.forceManyBody()
      .strength(d => {
        // 根据节点度数动态调整斥力
        const degree = graphData.links.filter(
            l => l.source === d.id || l.target === d.id
        ).length
        return -400 - (degree * 20) // 基础-400，每多一个连接增加20斥力
      })
}

/**
 * 初始化碰撞力
 * @returns {Object} 碰撞力配置
 */
const initCollisionForce = () => {
  // 定义不同层级的碰撞半径
  const levelRadii = {
    "0": 35, // 中心节点碰撞半径最大
    "1": 28,
    "2": 22,
    "3": 18,
    "4": 14  // 最外层节点碰撞半径最小
  }

  return d3.forceCollide()
      .radius(d => {
        // 根据层级获取基础半径
        const baseRadius = levelRadii[d.level] || 14
        // 根据节点名称长度微调
        const nameLength = d.name?.length || 0
        return baseRadius + Math.min(nameLength * 0.8, 8)
      })
      .iterations(3)
}

/**
 * 应用初始布局
 * @param {Object} graphData - 图形数据
 * @param {number} width - 容器宽度
 * @param {number} height - 容器高度
 */
const applyInitialLayout = (graphData, width, height) => {
  const centerX = width / 2
  const centerY = height / 2

  // 1. 识别中心节点
  const centerNodes = graphData.nodes.filter(node => node.level === "0")

  // 2. 将中心节点均匀分布在中心区域
  const centerRadius = Math.min(width, height) * 0.15
  centerNodes.forEach((node, i) => {
    const angle = (i * 2 * Math.PI) / centerNodes.length
    node.x = centerX + centerRadius * Math.cos(angle)
    node.y = centerY + centerRadius * Math.sin(angle)
    node.vx = node.vy = 0
  })

  // 3. 按层级分组非中心节点
  const nodesByLevel = {}
  graphData.nodes.forEach(node => {
    if (node.level !== "0") {
      if (!nodesByLevel[node.level]) {
        nodesByLevel[node.level] = []
      }
      nodesByLevel[node.level].push(node)
    }
  })

  // 4. 为每个层级的节点设置初始位置（围绕中心区域）
  Object.entries(nodesByLevel).forEach(([level, nodes]) => {
    const levelNum = level === "4+" ? 4 : parseInt(level)
    const radius = centerRadius + 80 + (levelNum * 60) // 每层级半径增加

    nodes.forEach((node, i) => {
      // 随机角度，但避免完全重叠
      const angle = (i * 2 * Math.PI) / nodes.length + (Math.random() * 0.2 - 0.1)

      // 计算相对于所有中心节点的平均位置
      let avgCenterX = 0, avgCenterY = 0
      centerNodes.forEach(center => {
        avgCenterX += center.x
        avgCenterY += center.y
      })
      avgCenterX /= centerNodes.length
      avgCenterY /= centerNodes.length

      // 从平均中心向外辐射
      node.x = avgCenterX + radius * Math.cos(angle)
      node.y = avgCenterY + radius * Math.sin(angle)
      node.vx = node.vy = 0
    })
  })

  // 计算初始视图变换
  calculateInitialViewTransform(graphData, width, height)
}

/**
 * 计算初始视图变换
 * @param {Object} graphData - 图形数据
 * @param {number} width - 容器宽度
 * @param {number} height - 容器高度
 */
const calculateInitialViewTransform = (graphData, width, height) => {
  const padding = 80 // 增加边距
  const xExtent = d3.extent([...graphData.nodes.map(d => d.x), width * 0.1, width * 0.9])
  const yExtent = d3.extent([...graphData.nodes.map(d => d.y), height * 0.1, height * 0.9])

  const graphWidth = xExtent[1] - xExtent[0] + padding * 2
  const graphHeight = yExtent[1] - yExtent[0] + padding * 2

  // 动态计算初始缩放比例
  const scale = Math.min(
      width / graphWidth * 0.9,
      height / graphHeight * 0.9,
      0.08 // 最小缩放比例
  )

  const centerGraphX = (xExtent[0] + xExtent[1]) / 2
  const centerGraphY = (yExtent[0] + yExtent[1]) / 2

  // 计算初始平移
  const translate = [
    width / 2 - centerGraphX * scale,
    height / 2 - centerGraphY * scale
  ]

  // 应用初始变换
  transform = d3.zoomIdentity
      .translate(translate[0], translate[1])
      .scale(scale)

  // 延迟设置以确保canvas已准备好
  setTimeout(() => {
    if (canvas) {
      d3.select(canvas)
          .call(zoomBehavior.transform, transform)
          .call(zoomBehavior) // 重新绑定zoom行为
    }
  }, 50)
}

// ====================== 渲染相关函数 ======================
/**
 * 渲染图谱
 */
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
  renderLinks(links, context, transform)

  // 绘制节点
  renderNodes(nodes, context, transform)

  // 恢复状态
  context.restore()
}

/**
 * 绘制网格背景
 * @param {Object} context - Canvas绘图上下文
 * @param {number} width - 画布宽度
 * @param {number} height - 画布高度
 * @param {Object} transform - 当前变换状态
 */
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

/**
 * 渲染连接线
 * @param {Array} links - 连接关系数组
 * @param {Object} context - Canvas绘图上下文
 * @param {Object} transform - 当前变换状态
 */
const renderLinks = (links, context, transform) => {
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
            labelX - textWidth / 2 - 5,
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
}

/**
 * 渲染节点
 * @param {Array} nodes - 节点数组
 * @param {Object} context - Canvas绘图上下文
 * @param {Object} transform - 当前变换状态
 */
/**
 * 渲染节点
 * @param {Array} nodes - 节点数组
 * @param {Object} context - Canvas绘图上下文
 * @param {Object} transform - 当前变换状态
 */
const renderNodes = (nodes, context, transform) => {
  // 定义不同层级的节点大小
  const levelSizes = {
    "0": 30, // 中心节点最大
    "1": 24,
    "2": 20,
    "3": 16,
    "4": 12  // 最外层节点最小
  }

  nodes.forEach(node => {
    // 根据层级获取节点大小
    const nodeSize = levelSizes[node.level] || 12

    // 绘制节点圆圈
    context.beginPath()
    context.arc(node.x, node.y, nodeSize, 0, 2 * Math.PI)
    context.fillStyle = color(node.level) // 使用层级颜色
    context.fill()

    // 绘制节点边框
    context.strokeStyle = node === selectedNode.value ? '#ff00f2' : '#00f2ff'
    context.lineWidth = (node === selectedNode.value ? 4 : 2) / transform.k
    context.stroke()

    // 绘制节点文本
    context.fillStyle = '#e6f1ff'
    const fontSize = Math.min(12, 24 / transform.k)
    context.font = `${fontSize}px Arial`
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
}


// ====================== 事件处理函数 ======================
/**
 * 处理窗口大小变化
 */
const handleWindowResize = () => {
  if (graphContainer.value) {
    initGraph() // 重新初始化图形
    if (simulation) {
      renderGraph() // 重新渲染图形
    }
  }
}

/**
 * 处理Canvas点击事件
 * @param {Event} event - 点击事件
 */
const handleCanvasClick = (event) => {
  if (!canvas || !transform) return

  // 计算点击位置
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
    // 显示选中节点信息
    selectedNode.value = clickedNode
    showNodeInfo.value = true
    renderGraph()
  } else {
    // 关闭节点信息
    closeNodeInfo()
  }
}

/**
 * 远程搜索节点
 * @param {string} query - 搜索查询
 */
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

/**
 * 处理节点选择
 */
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
      // 计算并应用最佳视图变换
      calculateBestViewTransform()
    } else {
      throw new Error('获取图谱数据失败')
    }
  } catch (error) {
    ElMessage.error(error.message)
  }
}

/**
 * 计算并应用最佳视图变换
 */
const calculateBestViewTransform = () => {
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
  animateTransformTransition(currentTransform, targetTransform)
}

/**
 * 动画过渡变换
 * @param {Object} currentTransform - 当前变换
 * @param {Object} targetTransform - 目标变换
 */
const animateTransformTransition = (currentTransform, targetTransform) => {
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
}

/**
 * 缓动函数 - 平滑减速
 * @param {number} t - 进度值(0-1)
 * @returns {number} 缓动后的进度值
 */
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

// ====================== 文件上传相关函数 ======================
/**
 * 处理文件上传
 * @param {Object} options - 上传选项
 */
const handleUpload = async (options) => {
  try {
    const formData = new FormData()
    formData.append('file', options.file)

    const res = await importGraph(formData)

    if (res.code === 200) {
      ElMessage.success(res.msg || 'CSV数据导入成功')
      loadGraphData() // 重新加载图谱数据
    } else {
      throw new Error(res.msg || '上传失败')
    }
  } catch (error) {
    ElMessage.error(`上传失败: ${error.message}`)
  }
}

/**
 * 文件上传前校验
 * @param {File} file - 上传的文件
 * @returns {boolean} 是否允许上传
 */
const beforeUpload = (file) => {
  const isCSV = file.type === 'text/csv' || file.name.endsWith('.csv')
  if (!isCSV) {
    ElMessage.error('只能上传CSV文件')
    return false
  }
  return true
}

/**
 * 上传成功处理
 * @param {Object} response - 响应数据
 */
const handleSuccess = (response) => {
  ElMessage.success('文件上传成功')
  loadGraphData() // 重新加载图谱数据
}

/**
 * 上传失败处理
 */
const handleError = () => {
  ElMessage.error('文件上传失败')
}

// ====================== 其他功能函数 ======================
/**
 * 关闭节点详情
 */
const closeNodeInfo = () => {
  showNodeInfo.value = false
  selectedNode.value = null
  renderGraph()
}

/**
 * 刷新图谱
 */
const refreshGraph = () => {
  selectedNodeName.value = ''
  loadGraphData()
}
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