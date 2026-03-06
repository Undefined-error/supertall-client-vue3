<template>
  <div>
    <div id="info">直线排列的模型精度优化 Demo - 使用鼠标拖动旋转场景，滚轮缩放</div>
    <div id="controls">
      <div>当前视点距离: {{ viewDistance.toFixed(1) }}</div>
      <div>LOD切换阈值: 近(5) | 中(10) | 远(15+)</div>
    </div>
    <div class="distance-labels">
      <div class="distance-label">近距离(高精度)</div>
      <div class="distance-label">中距离(中精度)</div>
      <div class="distance-label">远距离(低精度)</div>
    </div>
    <div class="lod-indicator">
      <h3>模型精度级别说明</h3>
      <div><span style="color: #ff0000;">■</span> 高精度: 32段球体</div>
      <div><span style="color: #00ff00;">■</span> 中精度: 16段球体</div>
      <div><span style="color: #0000ff;">■</span> 低精度: 8段球体</div>
    </div>
    <div ref="container" class="three-container"></div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export default {
  name: 'LODDemo',
  setup() {
    const container = ref(null)
    const viewDistance = ref(0)

    let scene, camera, renderer, controls, models = []

    const initScene = () => {
      // 初始化场景
      scene = new THREE.Scene()
      scene.background = new THREE.Color(0x333333)

      // 初始化相机
      camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
      camera.position.set(0, 3, 10)

      // 初始化渲染器
      renderer = new THREE.WebGLRenderer({ antialias: true })
      renderer.setSize(window.innerWidth, window.innerHeight)
      renderer.shadowMap.enabled = true
      container.value.appendChild(renderer.domElement)

      // 添加轨道控制器
      controls = new OrbitControls(camera, renderer.domElement)
      controls.enableDamping = true
      controls.dampingFactor = 0.05

      // 添加光源
      const ambientLight = new THREE.AmbientLight(0x404040)
      scene.add(ambientLight)

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
      directionalLight.position.set(1, 3, 2)
      directionalLight.castShadow = true
      scene.add(directionalLight)

      // 添加地面
      const groundGeometry = new THREE.PlaneGeometry(30, 30)
      const groundMaterial = new THREE.MeshStandardMaterial({
        color: 0x777777,
        roughness: 0.8,
        metalness: 0.2
      })
      const ground = new THREE.Mesh(groundGeometry, groundMaterial)
      ground.rotation.x = -Math.PI / 2
      ground.receiveShadow = true
      scene.add(ground)

      // 辅助工具
      const gridHelper = new THREE.GridHelper(30, 30)
      scene.add(gridHelper)

      const axesHelper = new THREE.AxesHelper(5)
      scene.add(axesHelper)

      // 创建直线排列的模型
      const modelPositions = [
        new THREE.Vector3(0, 0.5, -15),  // 最远
        new THREE.Vector3(0, 0.5, -10),  // 中等
        new THREE.Vector3(0, 0.5, -5),   // 较近
        new THREE.Vector3(0, 0.5, 0),    // 最近
        new THREE.Vector3(0, 0.5, 5)     // 非常近
      ]

      // LOD配置
      const lodConfig = {
        levels: [
          { distance: 5,  name: "高精度", segments: 32, color: 0xff0000 },
          { distance: 10, name: "中精度", segments: 16, color: 0x00ff00 },
          { distance: 15, name: "低精度", segments: 8,  color: 0x0000ff }
        ],

        createModel(position) {
          const lod = new THREE.LOD()

          this.levels.forEach(level => {
            const geometry = new THREE.SphereGeometry(0.5, level.segments, level.segments)
            const material = new THREE.MeshStandardMaterial({
              color: level.color,
              roughness: 0.7,
              metalness: 0.3
            })
            const mesh = new THREE.Mesh(geometry, material)
            mesh.castShadow = true
            lod.addLevel(mesh, level.distance)
          })

          lod.position.copy(position)

          // 添加距离标签
          const label = this.createDistanceLabel(position)
          scene.add(label)

          return { lod, label }
        },

        createDistanceLabel(position) {
          const canvas = document.createElement('canvas')
          canvas.width = 128
          canvas.height = 64
          const context = canvas.getContext('2d')
          context.fillStyle = 'rgba(0, 0, 0, 0.7)'
          context.fillRect(0, 0, canvas.width, canvas.height)
          context.font = '12px Arial'
          context.fillStyle = 'white'
          context.textAlign = 'center'
          context.fillText(`Z: ${position.z.toFixed(1)}`, canvas.width/2, 20)
          context.fillText(`距离: ${position.distanceTo(camera.position).toFixed(1)}`, canvas.width/2, 40)

          const texture = new THREE.CanvasTexture(canvas)
          const material = new THREE.SpriteMaterial({ map: texture })
          const sprite = new THREE.Sprite(material)
          sprite.position.copy(position)
          sprite.position.y += 1.2
          sprite.scale.set(1.5, 0.75, 1)

          return sprite
        },

        updateLabels() {
          models.forEach(model => {
            const distance = model.lod.position.distanceTo(camera.position)
            viewDistance.value = camera.position.z

            // 更新标签内容
            const canvas = model.label.material.map.image
            const context = canvas.getContext('2d')
            context.clearRect(0, 0, canvas.width, canvas.height)
            context.fillStyle = 'rgba(0, 0, 0, 0.7)'
            context.fillRect(0, 0, canvas.width, canvas.height)
            context.font = '12px Arial'
            context.fillStyle = 'white'
            context.textAlign = 'center'
            context.fillText(`Z: ${model.lod.position.z.toFixed(1)}`, canvas.width/2, 20)
            context.fillText(`距离: ${distance.toFixed(1)}`, canvas.width/2, 40)

            model.label.material.map.needsUpdate = true

            // 更新LOD
            model.lod.update(camera)
          })
        }
      }

      // 创建模型
      modelPositions.forEach(position => {
        const model = lodConfig.createModel(position)
        scene.add(model.lod)
        models.push(model)
      })

      // 添加一条直线指示 器
      const lineGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0.2, -20),
        new THREE.Vector3(0, 0.2, 10)
      ])
      const lineMaterial = new THREE.LineBasicMaterial({ color: 0xffff00 })
      const line = new THREE.Line(lineGeometry, lineMaterial)
      scene.add(line)

      // 动画循环
      const animate = () => {
        requestAnimationFrame(animate)
        controls.update()
        lodConfig.updateLabels()
        renderer.render(scene, camera)
      }

      animate()

      // 窗口大小调整
      const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight
        camera.updateProjectionMatrix()
        renderer.setSize(window.innerWidth, window.innerHeight)
      }

      window.addEventListener('resize', handleResize)

      // 清理函数
      return () => {
        window.removeEventListener('resize', handleResize)
        container.value?.removeChild(renderer.domElement)
      }
    }

    onMounted(() => {
      initScene()
    })

    onBeforeUnmount(() => {
      // 清理Three.js资源
      if (renderer) {
        renderer.dispose()
      }
    })

    return {
      container,
      viewDistance
    }
  }
}
</script>

<style scoped>
#info {
  position: absolute;
  top: 10px;
  width: 100%;
  text-align: center;
  color: white;
  background-color: rgba(0,0,0,0.5);
  padding: 5px;
  z-index: 100;
}

#controls {
  position: absolute;
  bottom: 20px;
  left: 20px;
  background-color: rgba(0,0,0,0.7);
  color: white;
  padding: 10px;
  border-radius: 5px;
}

.lod-indicator {
  position: absolute;
  top: 50px;
  right: 20px;
  background-color: rgba(0,0,0,0.7);
  color: white;
  padding: 10px;
  border-radius: 5px;
}

.distance-labels {
  position: absolute;
  bottom: 100px;
  width: 100%;
  display: flex;
  justify-content: center;
  gap: 180px;
}

.distance-label {
  background-color: rgba(0,0,0,0.7);
  color: white;
  padding: 5px 10px;
  border-radius: 4px;
}

.three-container {
  width: 100%;
  height: 100vh;
}
</style>