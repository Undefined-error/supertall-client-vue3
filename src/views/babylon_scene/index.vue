<template>
  <div class="app-container">
    <el-container>
      <!-- 头部区域 -->
      <el-header class="app-header">
        <div class="header-content">
          <h1><i class="el-icon-data-analysis"></i> 基于视点距离的模型精度优化</h1>
          <div class="header-actions">
            <el-switch
                v-model="showDistance"
                active-text="显示距离"
                inactive-text="隐藏距离"
                active-color="#409EFF"
            />
          </div>
        </div>
      </el-header>

      <el-container>
        <!-- 侧边控制面板 -->
        <el-aside width="280px" class="control-aside">
          <el-card shadow="hover" class="control-card">
            <template #header>
              <div class="card-header">
                <i class="el-icon-s-operation"></i>
                <span>LOD控制面板</span>
              </div>
            </template>

            <div class="control-item">
              <el-switch
                  v-model="autoLod"
                  active-text="自动LOD"
                  inactive-text="手动LOD"
                  active-color="#409EFF"
              />
            </div>

            <div class="control-item">
              <el-divider content-position="left">LOD级别</el-divider>
              <el-slider
                  v-model="manualLodLevel"
                  :min="0"
                  :max="3"
                  :step="1"
                  :disabled="autoLod"
                  show-stops
                  :marks="lodMarks"
                  show-input
              />
            </div>

            <div class="control-item">
              <el-divider content-position="left">相机控制</el-divider>
              <el-button-group class="camera-controls">
                <el-button type="primary" plain @click="resetCamera" size="small">
                  <i class="el-icon-refresh-left"></i> 重置视角
                </el-button>
                <el-button type="info" plain @click="zoomIn" size="small">
                  <i class="el-icon-zoom-in"></i> 放大
                </el-button>
                <el-button type="info" plain @click="zoomOut" size="small">
                  <i class="el-icon-zoom-out"></i> 缩小
                </el-button>
              </el-button-group>
            </div>

            <div class="control-item">
              <el-divider content-position="left">状态信息</el-divider>
              <el-descriptions :column="1" size="small" border>
                <el-descriptions-item label="当前距离">
                  {{ distance.toFixed(2) }} 单位
                </el-descriptions-item>
                <el-descriptions-item label="当前LOD">
                  {{ currentLodName }}
                </el-descriptions-item>
                <el-descriptions-item label="模式">
                  {{ autoLod ? '自动' : '手动' }}
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </el-card>
        </el-aside>

        <!-- 主内容区域 -->
        <el-main class="main-content">
          <div class="model-viewer-container">
            <canvas ref="canvas" class="model-canvas"></canvas>
            <div v-if="showDistance" class="distance-info">
              <el-tag type="info">
                <i class="el-icon-position"></i> 视点距离: {{ distance.toFixed(2) }} 单位
              </el-tag>
            </div>
          </div>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import * as BABYLON from '@babylonjs/core'

export default {
  setup() {
    const canvas = ref(null)
    const engine = ref(null)
    const scene = ref(null)
    const camera = ref(null)
    const model = ref(null)
    const distance = ref(0)

    // 控制面板状态
    const autoLod = ref(true)
    const manualLodLevel = ref(0)
    const showDistance = ref(true)
    const lodMarks = ref({
      0: '高精度',
      1: '中精度',
      2: '低精度',
      3: '最低精度'
    })

    // 计算当前LOD名称
    const currentLodName = computed(() => {
      return lodMarks.value[autoLod.value ? getAutoLodLevel() : manualLodLevel.value]
    })

    // LOD模型组
    const lodMeshes = ref([])

    // 初始化场景
    const initScene = () => {
      // 创建引擎和场景
      engine.value = new BABYLON.Engine(canvas.value, true)
      scene.value = new BABYLON.Scene(engine.value)
      scene.value.clearColor = new BABYLON.Color4(0.9, 0.9, 0.95, 1)

      // 创建相机
      camera.value = new BABYLON.ArcRotateCamera(
          'camera',
          -Math.PI / 2,
          Math.PI / 3,
          10,
          BABYLON.Vector3.Zero(),
          scene.value
      )
      camera.value.attachControl(canvas.value, true)
      camera.value.upperBetaLimit = Math.PI / 2
      camera.value.lowerRadiusLimit = 2
      camera.value.upperRadiusLimit = 20

      // 创建光源
      new BABYLON.HemisphericLight('light1', new BABYLON.Vector3(0, 1, 0), scene.value).intensity = 0.7
      new BABYLON.DirectionalLight('light2', new BABYLON.Vector3(0, -1, 1), scene.value).intensity = 0.5

      // 创建地面
      const ground = BABYLON.MeshBuilder.CreateGround('ground', { width: 10, height: 10 }, scene.value)
      ground.position.y = -1
      const groundMaterial = new BABYLON.StandardMaterial('groundMat', scene.value)
      groundMaterial.diffuseColor = new BABYLON.Color3(0.8, 0.8, 0.8)
      groundMaterial.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2)
      ground.material = groundMaterial

      // 创建不同精度的模型
      createLodModels()

      // 默认显示最高精度模型
      updateModelVisibility(0)

      // 每帧更新距离信息
      scene.value.registerBeforeRender(() => {
        if (model.value) {
          distance.value = BABYLON.Vector3.Distance(camera.value.position, model.value.position)

          if (autoLod.value) {
            updateLodAutomatically()
          }
        }
      })

      // 窗口大小变化时调整引擎
      window.addEventListener('resize', () => {
        engine.value.resize()
      })

      // 运行渲染循环
      engine.value.runRenderLoop(() => {
        scene.value.render()
      })
    }

    // 创建不同LOD级别的模型
    const createLodModels = () => {
      // 清空现有模型
      lodMeshes.value.forEach(mesh => mesh.dispose())
      lodMeshes.value = []

      // 最高精度模型 (LOD 0)
      const highDetail = BABYLON.MeshBuilder.CreateSphere('highDetail', {
        segments: 32,
        diameter: 1
      }, scene.value)
      highDetail.position.y = 0.5
      highDetail.material = createMaterial(new BABYLON.Color3(0.2, 0.5, 0.9), scene.value)
      lodMeshes.value.push(highDetail)

      // 中精度模型 (LOD 1)
      const mediumDetail = BABYLON.MeshBuilder.CreateSphere('mediumDetail', {
        segments: 16,
        diameter: 1
      }, scene.value)
      mediumDetail.position.y = 0.5
      mediumDetail.material = createMaterial(new BABYLON.Color3(0.3, 0.6, 0.9), scene.value)
      lodMeshes.value.push(mediumDetail)

      // 低精度模型 (LOD 2)
      const lowDetail = BABYLON.MeshBuilder.CreateSphere('lowDetail', {
        segments: 8,
        diameter: 1
      }, scene.value)
      lowDetail.position.y = 0.5
      lowDetail.material = createMaterial(new BABYLON.Color3(0.4, 0.7, 0.9), scene.value)
      lodMeshes.value.push(lowDetail)

      // 最低精度模型 (LOD 3) - 使用立方体代替
      const lowestDetail = BABYLON.MeshBuilder.CreateBox('lowestDetail', {
        size: 1
      }, scene.value)
      lowestDetail.position.y = 0.5
      lowestDetail.material = createMaterial(new BABYLON.Color3(0.5, 0.8, 0.9), scene.value)
      lodMeshes.value.push(lowestDetail)

      model.value = highDetail
    }

    // 创建材质
    const createMaterial = (color, scene) => {
      const material = new BABYLON.StandardMaterial('mat', scene)
      material.diffuseColor = color
      material.specularColor = new BABYLON.Color3(0.5, 0.5, 0.5)
      material.emissiveColor = new BABYLON.Color3(color.r * 0.2, color.g * 0.2, color.b * 0.2)
      return material
    }

    // 获取自动LOD级别
    const getAutoLodLevel = () => {
      if (distance.value > 15) return 3
      if (distance.value > 10) return 2
      if (distance.value > 5) return 1
      return 0
    }

    // 自动更新LOD
    const updateLodAutomatically = () => {
      updateModelVisibility(getAutoLodLevel())
    }

    // 更新模型可见性
    const updateModelVisibility = (lodLevel) => {
      lodMeshes.value.forEach((mesh, index) => {
        mesh.setEnabled(index === lodLevel)
      })
      model.value = lodMeshes.value[lodLevel]
    }

    // 重置相机位置
    const resetCamera = () => {
      if (camera.value) {
        camera.value.alpha = -Math.PI / 2
        camera.value.beta = Math.PI / 3
        camera.value.radius = 10
      }
    }

    // 放大
    const zoomIn = () => {
      if (camera.value) {
        camera.value.radius = Math.max(camera.value.lowerRadiusLimit, camera.value.radius - 2)
      }
    }

    // 缩小
    const zoomOut = () => {
      if (camera.value) {
        camera.value.radius = Math.min(camera.value.upperRadiusLimit, camera.value.radius + 2)
      }
    }

    // 监听手动LOD级别变化
    watch(manualLodLevel, (newLevel) => {
      if (!autoLod.value) {
        updateModelVisibility(newLevel)
      }
    })

    // 组件挂载时初始化场景
    onMounted(() => {
      initScene()
    })

    // 组件卸载时清理资源
    onBeforeUnmount(() => {
      if (engine.value) {
        engine.value.dispose()
      }
    })

    return {
      canvas,
      distance,
      autoLod,
      manualLodLevel,
      showDistance,
      lodMarks,
      currentLodName,
      resetCamera,
      zoomIn,
      zoomOut
    }
  }
}
</script>

<style scoped>
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
}

.app-header {
  background-color: #409EFF;
  color: white;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12);
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h1 {
  margin: 0;
  font-size: 18px;
  display: flex;
  align-items: center;
}

.header-content h1 i {
  margin-right: 10px;
}

.control-aside {
  padding: 15px;
  background-color: #f5f7fa;
  border-right: 1px solid #e6e6e6;
}

.control-card {
  height: 100%;
}

.card-header {
  font-weight: bold;
  display: flex;
  align-items: center;
}

.card-header i {
  margin-right: 8px;
}

.main-content {
  padding: 0;
  position: relative;
  background-color: #ffffff;
}

.model-viewer-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.model-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.distance-info {
  position: absolute;
  bottom: 20px;
  left: 20px;
}

.control-item {
  margin-bottom: 20px;
}

.camera-controls {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.el-divider {
  margin: 15px 0;
}

.el-descriptions {
  margin-top: 10px;
}

.el-tag {
  font-size: 12px;
  padding: 0 10px;
  height: 28px;
  line-height: 28px;
}
</style>