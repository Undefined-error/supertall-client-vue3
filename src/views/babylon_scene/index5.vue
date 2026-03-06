<template>
  <div class="app-container">
    <el-container>
      <!-- 头部区域 -->
      <el-header class="app-header">
        <div class="header-content">
          <h1><i class="el-icon-office-building"></i> 基于视点距离网络模型精度优化算法演示</h1>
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
                  :max="2"
                  :step="1"
                  :disabled="autoLod"
                  show-stops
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
                <el-descriptions-item label="视点距离">
                  {{ distance.toFixed(2) }}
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
            <canvas ref="canvas" class="model-canvas" @wheel.prevent></canvas>
            <div v-if="showDistance" class="distance-info">
<!--              <el-tag type="info">-->
<!--                <i class="el-icon-position"></i> 视点距离: {{ distance.toFixed(2) }} 米-->
<!--              </el-tag>-->
            </div>

            <!-- 模型精度说明面板 -->
            <el-card class="lod-info-panel" shadow="hover">
              <template #header>
                <div class="card-header">
                  <i class="el-icon-info"></i>
                  <span>模型精度级别说明</span>
                </div>
              </template>
              <div class="lod-info-content">
                <div v-for="(desc, level) in lodDescriptions" :key="level" class="lod-info-item">
                  <div class="lod-color" :style="{backgroundColor: getLodColor(level)}"></div>
                  <div class="lod-details">
                    <strong>{{ desc.name }}</strong>
                    <div class="lod-desc">{{ desc.description }}</div>
                    <div class="lod-distance">距离范围: {{ desc.distance }}</div>
                  </div>
                </div>
              </div>
            </el-card>

            <!-- 加载状态提示 -->
            <!-- 加载状态提示 -->
            <div v-if="!modelLoaded" class="model-placeholder">
              <el-empty description="模型加载中...">
                <el-button type="primary" @click="loadModels" :loading="loadingModel">
                  {{ loadingModel ? '加载中...' : '加载建筑模型' }}
                </el-button>
              </el-empty>
            </div>
            <div v-if="errorMessage" class="error-message">
              <el-alert
                  :title="errorMessage"
                  type="error"
                  show-icon
                  closable
                  @close="errorMessage = ''"
              />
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
import '@babylonjs/loaders'
import { ElMessage } from 'element-plus'

// 导入本地模型文件
import highModel from './models/saige-high.glb'
import  mediumModel from './models/saige-medium.glb'
import lowModel from './models/saige-low.glb'
export default {
  setup() {
    // 基础引用
    const canvas = ref(null)
    const engine = ref(null)
    const scene = ref(null)
    const camera = ref(null)
    const distance = ref(0)

    // 控制面板状态
    const autoLod = ref(true)      // 自动LOD开关
    const manualLodLevel = ref(0)  // 手动LOD级别
    const showDistance = ref(true)  // 显示距离开关
    const loadingModel = ref(false) // 加载状态
    const modelLoaded = ref(false)  // 模型加载完成标志
    const errorMessage = ref('')    // 错误信息

    // LOD配置
    const lodMarks = ref({
      0: '高精度',
      1: '中精度',
      2: '低精度',
    })

    // 模型精度描述
    const lodDescriptions = ref({
      0: {name: 'LOD 0 - 高精度', description: '完整建筑细节', distance: '0-100'},
      1: {name: 'LOD 1 - 中精度', description: '中等细节水平', distance: '100-200'},
      2: {name: 'LOD 2 - 低精度', description: '基本建筑形状', distance: '200+'}
    })

    // LOD模型组 [LOD级别]
    const lodModelGroups = ref([])

    // 获取LOD颜色
    const getLodColor = (level) => {
      const colors = ['#3388ff', '#33cc77', '#ff9933', '#ff3333']
      return colors[level] || '#cccccc'
    }

    // 计算当前LOD名称
    const currentLodName = computed(() => {
      return lodMarks.value[autoLod.value ? getAutoLodLevel(distance.value) : manualLodLevel.value]
    })

    /* ========== 场景初始化 ========== */
    const initScene = async () => {
      try {
        // 1. 创建引擎和场景
        engine.value = new BABYLON.Engine(canvas.value, true, {
          preserveDrawingBuffer: true,
          stencil: true
        })
        scene.value = new BABYLON.Scene(engine.value)

        // 设置场景背景
        scene.value.clearColor = new BABYLON.Color4(0.53, 0.81, 0.98, 1)

        // 2. 创建相机（街道视角）
        camera.value = new BABYLON.ArcRotateCamera(
            'camera', -Math.PI / 2, Math.PI / 2.5, 350,
            new BABYLON.Vector3(0, 2, 0), scene.value
        )
        camera.value.attachControl(canvas.value, true)
        camera.value.upperBetaLimit = Math.PI / 2
        camera.value.lowerRadiusLimit = -5
        camera.value.upperRadiusLimit = 500 // 扩展最大距离
        camera.value.wheelPrecision = 5 // 调整滚轮灵敏度
        camera.value.panningSensibility = 50 // 调整平移灵敏度

        // 3. 创建光源
        new BABYLON.HemisphericLight('ambient', new BABYLON.Vector3(0, 1, 0), scene.value).intensity = 0.6
        const sunLight = new BABYLON.DirectionalLight('sun', new BABYLON.Vector3(-1, -1.5, -1), scene.value)
        sunLight.intensity = 0.8
        sunLight.position = new BABYLON.Vector3(20, 40, 20)
        sunLight.shadowEnabled = true // 启用阴影

        // 4. 创建街道环境
        createStreetEnvironment()

        // 5. 加载建筑模型
        await loadModels()

        // 6. 设置每帧渲染回调
        scene.value.registerBeforeRender(() => {
          distance.value = camera.value.radius
          if (autoLod.value) updateLodAutomatically()
        })

        // 7. 启动渲染循环
        engine.value.runRenderLoop(() => {
          scene.value.render()
        })

        // 8. 窗口大小变化处理
        const handleResize = () => {
          engine.value.resize()
        }
        window.addEventListener('resize', handleResize)

        // 9. 清理函数
        onBeforeUnmount(() => {
          window.removeEventListener('resize', handleResize)
          engine.value.dispose()
        })

      } catch (error) {
        console.error('场景初始化失败:', error)
        errorMessage.value = `场景初始化失败: ${getFriendlyError(error)}`
      } finally {
        loadingModel.value = false
      }
    }

    /* ========== 街道环境创建 ========== */
    const createStreetEnvironment = () => {
      // 1. 地面
      // 地面高度降低0.01单位---->解决底座闪烁问题
      const ground = BABYLON.MeshBuilder.CreateGround('ground',
          {width: 200, height: 400}, scene.value)
      ground.position.y = -0.01; // 新增：地面下移
      ground.material = createStandardMaterial('groundMat', [0.7, 0.7, 0.7])
      ground.receiveShadows = true
      // 2. 道路
      const road = BABYLON.MeshBuilder.CreatePlane('road',
          { width:20 , height: 300 }, scene.value)
      road.rotation.x = Math.PI / 2
      road.position.y = 0.01
      road.material = createStandardMaterial('roadMat', [0.1, 0.1, 0.1])

      // 3. 添加道路标记线
      createRoadMarkings(scene.value, road);

      // 4. 添加高质量树木
      createHighQualityTrees();
    }

    // 创建标准材质辅助函数
    const createStandardMaterial = (name, rgb, emissive = false) => {
      const material = new BABYLON.StandardMaterial(name, scene.value)
      material.diffuseColor = new BABYLON.Color3(...rgb)
      if (emissive) material.emissiveColor = new BABYLON.Color3(...rgb)
      material.specularColor = new BABYLON.Color3(0, 0, 0)
      return material
    }

    // 创建道路标记线
    function createRoadMarkings(scene, road) {
      const roadWidth = 20;
      const roadLength = 300;
      const markingWidth = 0.5;
      const markingLength = 3;
      const gapLength = 6;
      const centerLineY = 0.01;

      // 中心线
      const centerLineCount = Math.floor(roadLength / (markingLength + gapLength));
      for (let i = 0; i < centerLineCount; i++) {
        const marking = BABYLON.MeshBuilder.CreateBox("centerMarking", {
          width: markingWidth,
          height: 0.1,
          depth: markingLength
        }, scene);
        marking.position.y = centerLineY;
        marking.position.z = -roadLength/2 + i * (markingLength + gapLength) + markingLength/2;

        const markingMaterial = new BABYLON.StandardMaterial("markingMaterial", scene);
        markingMaterial.diffuseColor = new BABYLON.Color3(1, 1, 1);
        markingMaterial.emissiveColor = new BABYLON.Color3(0.8, 0.8, 0.8);
        marking.material = markingMaterial;
      }

      // 车道线
      const laneLineOffset = roadWidth / 2 - 1;
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < centerLineCount; i++) {
          const marking = BABYLON.MeshBuilder.CreateBox("laneMarking", {
            width: 0.3,
            height: 0.1,
            depth: markingLength * 0.7
          }, scene);
          marking.position.x = side * laneLineOffset;
          marking.position.y = centerLineY;
          marking.position.z = -roadLength/2 + i * (markingLength + gapLength) + markingLength/2;

          const markingMaterial = new BABYLON.StandardMaterial("laneMarkingMaterial", scene);
          markingMaterial.diffuseColor = new BABYLON.Color3(1, 1, 1);
          markingMaterial.emissiveColor = new BABYLON.Color3(0.8, 0.8, 0.8);
          marking.material = markingMaterial;
        }
      }
    }

    // 创建高质量树木（简单几何体版本）
    const createHighQualityTrees = () => {
      const streetWidth = 20; // 缩小街道宽度
      const streetLength = 250; // 缩小街道长度
      const treeSpacing = 12; // 缩小树木间距
      const treeOffset = streetWidth / 2 + 3; // 缩小树木距离道路边缘的距离

      // 创建树木材质
      const trunkMaterial = createStandardMaterial('trunkMat', [0.55, 0.27, 0.07]);
      const leavesMaterial = createStandardMaterial('leavesMat', [0.13, 0.55, 0.13]);

      // 在道路两侧创建树木 (按比例缩小)
      for (let side = -1; side <= 1; side += 2) {
        for (let z = -streetLength/2; z <= streetLength/2; z += treeSpacing) {
          // 随机变化位置避免完全对齐
          const randomOffset = (Math.random() - 0.5) * 2;
          const x = side * (treeOffset + randomOffset);

          // 创建树干（圆柱体）- 缩小尺寸
          const trunk = BABYLON.MeshBuilder.CreateCylinder('trunk', {
            height: 2, // 缩小高度
            diameter: 0.5 // 缩小直径
          }, scene.value);
          trunk.position = new BABYLON.Vector3(x, 1, z + (Math.random() - 0.5) * 2);
          trunk.material = trunkMaterial;

          // 创建树冠（球体）- 缩小尺寸
          const leaves = BABYLON.MeshBuilder.CreateSphere('leaves', {
            diameter: 2.5 // 缩小直径
          }, scene.value);
          leaves.position = new BABYLON.Vector3(x, 2.5, z + (Math.random() - 0.5) * 2);
          leaves.material = leavesMaterial;

          // 添加轻微随机旋转
          trunk.rotation.y = (Math.random() - 0.5) * 0.2;
          leaves.rotation.y = (Math.random() - 0.5) * 0.2;

          // 随机缩放使树木看起来不同 (按比例缩小)
          const scale = (0.8 + Math.random() * 0.4) * 0.6;
          trunk.scaling = new BABYLON.Vector3(scale, scale, scale);
          leaves.scaling = new BABYLON.Vector3(scale, scale * (0.9 + Math.random() * 0.2), scale);
        }
      }
    };

    /* ========== 模型加载相关 ========== */
// 加载所有LOD级别的模型
    const loadModels = async () => {
      try {
        loadingModel.value = true;
        modelLoaded.value = false;
        errorMessage.value = '';

        // 清理现有模型
        clearExistingModels();
        lodModelGroups.value = [];

        // 加载高精度和中精度模型
        const modelUrls = [highModel, mediumModel,lowModel];
        const modelPromises = modelUrls.map(url =>
            BABYLON.SceneLoader.ImportMeshAsync("", "", url, scene.value)
        );

        // 等待模型加载完成
        const results = await Promise.all(modelPromises);
        const sourceModels = results.map(result => result.meshes[0]);

        // 隐藏原始模型
        sourceModels.forEach(model => model.setEnabled(false));

        // 创建沿街建筑
        createBuildingsAlongStreet(sourceModels);

        modelLoaded.value = true;
        ElMessage.success('模型加载完成');
      } catch (error) {
        console.error('模型加载失败:', error);
        errorMessage.value = `模型加载失败: ${getFriendlyError(error)}`;
      } finally {
        loadingModel.value = false;
      }
    };
    // 创建沿街建筑
// 创建沿街建筑
    const createBuildingsAlongStreet = (sourceModels) => {
      const buildingsPerSide = 1;    // 建筑数量
      const spacing = 25;           // 建筑间距
      const streetWidth = 40;       // 街道宽度
      const baseZ = -(buildingsPerSide * spacing) / 2;

      // 只在右侧创建建筑
      const x = streetWidth / 2 + 8;
      const rotY = -Math.PI / 2;

      for (let i = 0; i < buildingsPerSide; i++) {
        const z = baseZ + i * spacing;
        const modelGroup = [];

        // 创建高精度模型(LOD 0)
        if (sourceModels[0]) {
          const clone = sourceModels[0].clone(`building-right-${i}-lod0`, null);
          clone.position = new BABYLON.Vector3(x, 0, z);
          clone.rotation = new BABYLON.Vector3(0, rotY, 0);
          clone.scaling = new BABYLON.Vector3(0.3, 0.3, 0.3);
          if (clone.material) {
            clone.material.emissiveColor = BABYLON.Color3.FromHexString(getLodColor(0).replace('#', '')).scale(0.2);
          }
          clone.setEnabled(false);
          modelGroup.push(clone);
        }

        // 创建中精度模型(LOD 1)
        if (sourceModels[1]) {
          const clone = sourceModels[1].clone(`building-right-${i}-lod1`, null);
          clone.position = new BABYLON.Vector3(x, 0, z);
          clone.rotation = new BABYLON.Vector3(0, rotY, 0);
          clone.scaling = new BABYLON.Vector3(0.3, 0.3, 0.3);
          if (clone.material) {
            clone.material.emissiveColor = BABYLON.Color3.FromHexString(getLodColor(1).replace('#', '')).scale(0.2);
          }
          clone.setEnabled(false);
          modelGroup.push(clone);
        }

        // 创建低精度模型(LOD 2)
        if (sourceModels[2]) {
          const clone = sourceModels[2].clone(`building-right-${i}-lod2`, null);
          clone.position = new BABYLON.Vector3(x, 0, z);
          clone.rotation = new BABYLON.Vector3(0, rotY, 0);
          clone.scaling = new BABYLON.Vector3(0.3, 0.3, 0.3);
          if (clone.material) {
            clone.material.emissiveColor = BABYLON.Color3.FromHexString(getLodColor(2).replace('#', '')).scale(0.2);
          }
          clone.setEnabled(false);
          modelGroup.push(clone);
        }

        lodModelGroups.value.push(modelGroup);
      }

      updateAllModelsVisibility(getAutoLodLevel(distance.value));
    };

    // 创建低精度长柱体建筑模型
    // 创建低精度长圆柱体模型
    // 创建低精度长圆柱体模型（修正版）
    const createLowPolyBuilding = () => {
      // 创建长圆柱体 - 高度125米，直径16米
      const building = BABYLON.MeshBuilder.CreateCylinder("lowPolyBuilding", {
        height: 90,
        diameter: 16,
        tessellation: 8,
        updatable: true
      }, scene.value);

      // 关键修改：重置轴心点到几何中心（默认位置）
      building.setPivotMatrix(BABYLON.Matrix.Identity());

      // 创建灰色材质
      const material = new BABYLON.StandardMaterial("lowPolyMat", scene.value);
      material.diffuseColor = new BABYLON.Color3(0.6, 0.6, 0.6);
      material.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
      building.material = material;

      return building;
    };

    // 清理现有模型
    const clearExistingModels = () => {
      if (!lodModelGroups.value || !Array.isArray(lodModelGroups.value)) {
        return
      }

      lodModelGroups.value.forEach(group => {
        if (Array.isArray(group)) {
          group.forEach(mesh => {
            if (mesh && typeof mesh.dispose === 'function') {
              mesh.getChildMeshes().forEach(child => {
                if (child && typeof child.dispose === 'function') {
                  child.dispose()
                }
              })
              mesh.dispose()
            }
          })
        }
      })

      lodModelGroups.value = []
    }
    /* ========== LOD控制逻辑 ========== */
    const getAutoLodLevel = (dist) => {
      if (dist > 200) return 2   // 低精度模型
      if (dist > 100) return 1   // 中精度模型
      return 0                  // 高精度模型
    }

    // 自动更新LOD
    const updateLodAutomatically = () => {
      const lodLevel = getAutoLodLevel(distance.value)
      updateAllModelsVisibility(lodLevel)
    }

// 更新单个建筑组的可见性
    // 更新单个建筑组的可见性
    const updateModelVisibilityForGroup = (groupIndex, activeLod) => {
      if (!lodModelGroups.value || !lodModelGroups.value[groupIndex]) {
        return
      }

      const group = lodModelGroups.value[groupIndex]

      // 确保group是数组
      if (!Array.isArray(group)) {
        return
      }

      group.forEach((mesh, lod) => {
        if (!mesh || typeof mesh.setEnabled !== 'function') {
          return
        }

        const visible = lod === activeLod
        mesh.setEnabled(visible)

        // 高亮当前LOD模型
        if (mesh.material) {
          const color = BABYLON.Color3.FromHexString(getLodColor(lod).replace('#', ''))
          mesh.material.emissiveColor = color.scale(visible ? 0.8 : 0.2)
        }
      })
    }

    // 更新所有模型的可见性
    const updateAllModelsVisibility = (activeLod) => {
      lodModelGroups.value.forEach((group, index) => {
        updateModelVisibilityForGroup(index, activeLod)
      })
    }


    /* ========== 相机控制 ========== */
    const resetCamera = () => {
      if (camera.value) {
        camera.value.alpha = -Math.PI / 2
        camera.value.beta = Math.PI / 2.5
        camera.value.radius = 350
        camera.value.target = new BABYLON.Vector3(0, 0, 0)
      }
    }

    const zoomIn = () => camera.value && (camera.value.radius = Math.max(-50, camera.value.radius - 1))
    const zoomOut = () => camera.value && (camera.value.radius = Math.min(500, camera.value.radius + 1))

    // 错误信息友好提示
    const getFriendlyError = (error) => {
      const msg = error.message || error.toString()

      if (/Magic number/.test(msg)) return '模型文件格式无效'
      if (/JSON parsing/i.test(msg)) return '模型数据解析失败'
      if (/WebGL/i.test(msg)) return '浏览器不支持WebGL或版本过低'
      if (/vertex data/i.test(msg)) return '模型顶点数据错误'
      if (/too large/i.test(msg)) return '模型文件过大'

      return msg.length > 50 ? msg.substring(0, 50) + '...' : msg
    }

    /* ========== 生命周期和响应式监听 ========== */
    onMounted(initScene)
    onBeforeUnmount(() => engine.value?.dispose())

    watch(manualLodLevel, (level) => !autoLod.value && updateAllModelsVisibility(level))
    watch(autoLod, (enabled) => enabled ? updateLodAutomatically() : updateAllModelsVisibility(manualLodLevel.value))

    return {
      // 暴露给模板的变量和方法
      canvas, distance, autoLod, manualLodLevel, showDistance,
      lodMarks, lodDescriptions, currentLodName,
      loadingModel, modelLoaded, errorMessage,
      resetCamera, zoomIn, zoomOut, getLodColor, loadModels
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
  overflow: hidden;
}

.model-canvas {
  width: 100%;
  height: 100%;
  display: block;
  outline: none; /* 移除canvas的焦点边框 */
}

.distance-info {
  position: absolute;
  bottom: 20px;
  left: 20px;
}

.lod-info-panel {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 200px;
  z-index: 10;
}

.lod-info-content {
  padding: 5px;
}

.lod-info-item {
  display: flex;
  margin-bottom: 10px;
  align-items: flex-start;
}

.lod-color {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  margin-right: 10px;
  flex-shrink: 0;
}

.lod-details {
  flex-grow: 1;
}

.lod-desc {
  font-size: 12px;
  color: #666;
  margin: 3px 0;
}

.lod-distance {
  font-size: 11px;
  color: #999;
}

.control-item {
  margin-bottom: 20px;
}

.camera-controls {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.model-placeholder {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgba(255, 255, 255, 0.9);
  z-index: 5;
}

.error-message {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 80%;
  max-width: 600px;
  z-index: 20;
}
</style>