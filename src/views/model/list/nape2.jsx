import React, { useEffect, useState } from "react"
import { Spin,Progress,Empty,Button,App,Modal } from "antd"
import * as BABYLON from 'babylonjs';
import BabylonClass from "./BabylonClass"
import './index.scss'
import UploadModelForm from "../components/UploadModelForm"
import {getDirList} from '@/api/model/SxProject'
//import {client} from '@/config'
import Cookies from "js-cookie"
import { message } from 'ant-design-vue';
import {useRoute} from "vue-router";



export default defineComponent({

    name: 'Model',

    setup(props,context) {
        const route = useRoute();
        const projectId = route.query.projectId; // 假设你的路由参数名为id

        const isLoad = ref(false); // 加载状态
        const modelInstance = ref(null);
        const fileName = ref(null); // 文件名称
        const schedule = ref(0); // 加载进度
        const isShow = ref(false); // canvas 显示状态
        const modelScene = ref(null);
        const modelCamera = ref(null);
        const modelEngine = ref(null);
        let { setTreeData } = props;
    
    
        let tempMeshInfo =  {};//临时存mesh材质
        let tempSpriteInfo =  [];//临时存Sprite
    
        let percent = 0;
        let positionAnimation = new BABYLON.Animation(
            "positionAnimation",
            "position.x",
            60,
            BABYLON.Animation.ANIMATIONTYPE_FLOAT,
            BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
        );
        let position_keys = [];
        for (let i = 0; i < 100; i++) {
            position_keys.push({
                frame: i,
                value: i
            });
        }
        positionAnimation.setKeys(position_keys);
         //创建立方体
    const createToolBox = (scene)=>{
        if(!scene) return
        try {
            let mat = new BABYLON.StandardMaterial("cube_mat", scene);
        let texture = new BABYLON.Texture("https://i.imgur.com/lXehwjZ.jpg", scene,null,false);
        mat.diffuseTexture = texture;

        let columns = 6;  // 6 columns
        let rows = 1;  // 1 row
        var faceColors = [];
        faceColors[0] = BABYLON.Color3.Blue();
        faceColors[1] = BABYLON.Color3.Red();
        faceColors[2] = BABYLON.Color3.Green();
        faceColors[3] = BABYLON.Color3.Magenta();
        faceColors[4] = BABYLON.Color3.Yellow();
        faceColors[5] = BABYLON.Color3.Purple();

        //alien sprite
        let faceUV = new Array(6);

        //set all faces to same
        for (let i = 0; i < 6; i++) {
            faceUV[i] = new BABYLON.Vector4(i / columns, 0, (i + 1) / columns, 1 / rows);
        }
        //wrap set
        let options = {
            size:50,
            // faceColors,
            faceUV,
            wrap: true,
            // width:500,
            // height:500
        };
        let box = new BABYLON.MeshBuilder.CreateBox('cube_box', options, scene);
        box.renderingGroupId = 1
        box.material = mat;
        // box.position = new BABYLON.Vector3(0,5,0)
        createAxis(scene,100)
        } catch (error) {
            console.log(error)
        }
    }
    //创建坐标轴
    const createAxis = (scene,size=2)=>{
        var makeTextPlane = function(text, color, size) {
            let dynamicTexture = new BABYLON.DynamicTexture("DynamicTexture", 50, scene, true);
            dynamicTexture.hasAlpha = true;
            dynamicTexture.drawText(text, 5, 40, "bold 36px Arial", color , "transparent", true,true);
            var plane = new BABYLON.MeshBuilder.CreatePlane("TextPlane", {size}, scene);
            plane.material = new BABYLON.StandardMaterial("TextPlaneMaterial", scene);
            plane.material.backFaceCulling = false;
            plane.material.specularColor = new BABYLON.Color3(0, 0, 0);
            plane.material.diffuseTexture = dynamicTexture;
            return plane;
        };
      try {
        var axisX = BABYLON.MeshBuilder.CreateLines("axisX", {
            points:[ 
                new BABYLON.Vector3.Zero(), new BABYLON.Vector3(size, 0, 0), new BABYLON.Vector3(size * 0.95, 0.05 * size, 0), 
                new BABYLON.Vector3(size, 0, 0), new BABYLON.Vector3(size * 0.95, -0.05 * size, 0)
                ]
        }, scene);
          axisX.color = new BABYLON.Color3(1, 0, 0);
          var xChar = makeTextPlane("X", "red", size / 10);
          xChar.position = new BABYLON.Vector3(0.9 * size, -0.05 * size, 0);
          var axisY = BABYLON.MeshBuilder.CreateLines("axisY", {
            points:[
                new BABYLON.Vector3.Zero(), new BABYLON.Vector3(0, size, 0), new BABYLON.Vector3( -0.05 * size, size * 0.95, 0), 
                new BABYLON.Vector3(0, size, 0), new BABYLON.Vector3( 0.05 * size, size * 0.95, 0)
                ]
          }, scene);
          axisY.color = new BABYLON.Color3(0, 1, 0);
          var yChar = makeTextPlane("Y", "green", size / 10);
          yChar.position = new BABYLON.Vector3(0, 0.9 * size, -0.05 * size);
          var axisZ = BABYLON.MeshBuilder.CreateLines("axisZ", {
            points:[
                new BABYLON.Vector3.Zero(), new BABYLON.Vector3(0, 0, size), new BABYLON.Vector3( 0 , -0.05 * size, size * 0.95),
                new BABYLON.Vector3(0, 0, size), new BABYLON.Vector3( 0, 0.05 * size, size * 0.95)
                ]
          }, scene);
          axisZ.color = new BABYLON.Color3(0, 0, 1);
          var zChar = makeTextPlane("Z", "blue", size / 10);
          zChar.position = new BABYLON.Vector3(0, 0.05 * size, 0.9 * size);
      } catch (error) {
        console.log(error)
      }
        
    }
    //获取进度
    const getProgress = (progressEvent)=>{
        const { loaded ,total ,lengthComputable } = progressEvent 
        setIsLoad(true)
        let progress = ++percent //模拟进度
        if(lengthComputable){//线上模式才可以获取长度
            progress = parseInt(loaded / total * 100)
        }
        if(progress>=100){
            progress = 100
        }
        setSchedule(progress)

    }
    const loadModel = (rootUrl,modelName)=>{
        setTimeout(() => {
            const modelIns = new BabylonClass("#renderCanvas",rootUrl,modelName)
            //初始化
            modelIns.init(onSuccess,onProgressEvent,onError)
            //渲染
            modelIns.runRenderLoop()
            let scene = modelIns.getScene()
            let camera = modelIns.getCamera()
            let engine = modelIns.getEngine()
            //setModelInstance(modelIns)
            //setModelScene(scene)
            //setModelCamera(camera)
            //setModelEngine(engine)
            modelScene.value = scene
            modelInstance.value = modelIns
            modelCamera.value = camera
            modelEngine.value = engine

        }, 700);
    }
    //获取模型路径
    const getModelUrl = async (pid)=>{
        let res = await getDirList(pid)
        console.log
        if(res.code == 200){
            let reg = new RegExp(/\.(glb|gltf|obj|fbx)$/)
            let textFileName = ""
            res.data.map(v=>{
                if(reg.test(v)){
                    textFileName = `${v}`
                }
            })
            let rl = `${import.meta.env.VITE_APP_BASE_API}/project/model/${pid}/`
            // let rl = '/glb/'
            // textFileName = '盐田医院发热门诊-结构-1F.gltf'
            if(textFileName){
                //setFileName(textFileName)
                //setIsShow(true)
                fileName.value = textFileName;
                isShow.value = true;
                loadModel(rl,textFileName)
            }else{
                message.error('没有找到模型文件')
            }
            
        }else{
           
            message.error(res.msg||res.error)
        }
        return
        // setIsShow(true)
        // let rl = '/glb/'
        // let name = 'Bee.glb'
        // loadModel(rl,name)
        // return
    }
    //点击svg 显示弹窗
    const showCameraModal = ()=>{
        let md = Modal.confirm({
            title:'信息展示',
            icon:null,
            width:600,
            maskClosable:true,
            content:"我是弹窗内容",
            okButtonProps:{style:{display:'none'}},
            cancelButtonProps:{style:{display:'none'}}
        })
    }
    //上传弹窗
    const showForm = ()=>{
        let md = Modal.confirm({
            title:'上传模型',
            icon:null,
            width:600,
            maskClosable:true,
            content:<UploadModelForm modelId={props.modelId} close={()=>md.destroy()} />,
            okButtonProps:{style:{display:'none'}},
            cancelButtonProps:{style:{display:'none'}}
        })
    }
    //自适应窗口
    const onResize = ()=>{
        if(!modelEngine) return
        let canvas = document.querySelector('#renderCanvas')
        if(canvas){
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
            modelEngine.resize()
        }
        
    }
    //创建设备svg位置
    const createSvgPointer = (x,y,z,scene)=>{
        // 创建sprite纹理
        const optionStyle = {width: 340, height: 340}
        // const optionStyle = {width: 238, height: 953}
        
        let dynamicTexture = new BABYLON.DynamicTexture("dynamicTexture",optionStyle, scene);
        dynamicTexture.updateSamplingMode(BABYLON.Texture.NEAREST_NEAREST);
        // dynamicTexture.hasAlpha = true;
        let context = dynamicTexture.getContext('2d');
        let IMG = new Image();
        let size = dynamicTexture.getSize(); 
        //去除边框
        context.strokeStyle = 'transparent';
        //绘画图片
        context.strokeRect(0, 0, size.width, size.height);
    
        IMG.src = require('@/assets/svg/gun.svg');
        IMG.onload = () => {
            context.drawImage(IMG, 0 , 0, size.width, size.height);
            dynamicTexture.update(false);
        }
        //创建精灵图
        const spriteManager = new BABYLON.SpriteManager("gunSpriteManager", null,1,optionStyle,scene);
        //设置纹理
        spriteManager.texture = dynamicTexture;
        
        //始终在顶部渲染-防止模型遮挡
        spriteManager.renderingGroupId = 1;

        const sprite = new BABYLON.Sprite("gun_sprite", spriteManager);
        //设置位置
        sprite.position.x = x;
        sprite.position.y = y;
        sprite.position.z = z+1;
        sprite.size = 10;
        //两个都开启 才能被选中
        spriteManager.isPickable = true;
        sprite.isPickable = true;
        if(!scene) return
        //注册事件管理
        const thinActionManager = new BABYLON.ActionManager(scene);
        //鼠标点击
        // thinActionManager.registerAction(        
        //     new BABYLON.ExecuteCodeAction(
        //         {
        //             trigger: BABYLON.ActionManager.OnPickTrigger,
        //         },
        //         (event) => {     
        //             const pickingResult = scene.pickSprite(event.pointerX, scene.pointerY); 
        //             if(pickingResult.hit&&pickingResult.pickedSprite){
        //                 showCameraModal()
        //             }
                   
        //         }
        //     )
        // )
        
        //鼠标移入
        thinActionManager.registerAction(        
            new BABYLON.ExecuteCodeAction(
                {
                    trigger: BABYLON.ActionManager.OnPointerOverTrigger,
                },
                (event) => {                
                    const pickingResult = scene.pickSprite(event.pointerX, scene.pointerY); 
                    if(pickingResult.hit&&pickingResult.pickedSprite){
                        //设置背景色
                        pickingResult.pickedSprite.color = new BABYLON.Color4(255,0,0,1)
                        //放大比例
                        pickingResult.pickedSprite.size = 10
                        tempSpriteInfo.push(pickingResult.pickedSprite)

                    }
                }
            )
        )
        //鼠标移出
        thinActionManager.registerAction(        
            new BABYLON.ExecuteCodeAction(
                {
                    trigger: BABYLON.ActionManager.OnPointerOutTrigger,
                },
                (event) => {      
                    tempSpriteInfo.forEach(s=>{
                        s.size = 3
                        s.color = new BABYLON.Color4(1,1,1,1)
                    })
                    tempSpriteInfo = []
                }
            )
        )
        //绑定事件
        sprite.actionManager = thinActionManager;
    }
    // 创建相机动画
const createCameraAnimation = (camera, targetPosition, targetMesh, scene) => {
    const pos = camera.position;
    const tar = camera.getTarget();
    const animation = new BABYLON.Animation(
        "cameraTargetAnimation",
        "target",
        30, // 每秒帧数
        BABYLON.Animation.ANIMATIONTYPE_VECTOR3,
        BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
      );
      
      const keys = [
        { frame: 0, value: camera.target },
        { frame: 30, value: new BABYLON.Vector3(targetPosition.x, targetPosition.y, 0) },
      ];
      const fovAnimation = new BABYLON.Animation(
        "fovAnimation",
        "fov",
        10, // 每秒帧数
        BABYLON.Animation.ANIMATIONTYPE_FLOAT,
        BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
      );
     let currentFov = initialFov*0.5;
      const keys2 = [
        { frame: 0, value: initialFov},
        { frame: 30, value: currentFov},
      ];
     initialFov = currentFov;
      animation.setKeys(keys);
      fovAnimation.setKeys(keys2);
      // 应用动画到相机上
    scene.beginDirectAnimation(camera, [animation,fovAnimation], 0, 30, false);
    
    //   scene.beginAnimation(camera, 0, 30, false);
};
    // 创建并播放动画使相机移动到mesh前面
    const moveCameraToMesh =(camera,scene,position,mesh)=> {
        let tar = camera.getTarget()
        isPlayState = true
        const meshPosition = position;
        const meshForward = mesh.forward;
        const maxDistance = 70; // 最大距离 Mesh 的距离
        const distance = 3; // 距离 Mesh 的距离

        const targetPosition = meshPosition.add(meshForward.scale(distance));
        const targetDirection = meshPosition.subtract(camera.position).normalize();

        const animation = new BABYLON.Animation(
            "cameraAnimation",
            "position",
            30, // 每秒帧数
            BABYLON.Animation.ANIMATIONTYPE_VECTOR3,
            BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
          );
          
          const keys = [
            { frame: 0, value: camera.position },
            { frame: 60, value: new BABYLON.Vector3(tar.x, tar.y, -100) }, // 或预设位置
          ];
          
          animation.setKeys(keys);
          camera.animations = [animation];
          scene.beginAnimation(camera, 0, 60, false);
        return
        const forwardDirection = camera.getDirection(BABYLON.Axis.Z);
        let pos = camera.position.clone()
        
       
        
        // 使用动画库实现平滑移动 (例如 BABYLON.Animation)
        BABYLON.Animation.CreateAndStartAnimation(
          "cameraAnimation",
          camera,
          "target",//position--相机所在位置 target--相机看向目标点的位置
          30, // 每秒帧数
          60, // 动画帧数
          camera.target,
          position,
          BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT,
          new BABYLON.CubicEase(), // 添加缓动效果
          ()=>(isPlayState = false)
        );
        return
        setTimeout(() => {
            // 使用动画库实现平滑移动 (例如 BABYLON.Animation)
            BABYLON.Animation.CreateAndStartAnimation(
                "cameraAnimation2",
                camera,
                "position",//position--相机所在位置 target--相机看向目标点的位置
                30, // 每秒帧数
                60, // 动画帧数
                camera.target,
                new BABYLON.Vector3(tar.x, tar.y, tar.z),
                BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT,
                new BABYLON.CubicEase(), // 添加缓动效果
                ()=>(isPlayState = false)
            );
        }, 100);
        
         
        
    }
    //双击拾取mesh
    const onDBPickUp = (e)=>{
        return
        const camera = modelCamera
        const scene = modelScene
        const engine = modelEngine
        if(!scene) return
        var pickResult = scene.pick(scene.pointerX, scene.pointerY);
        if(pickResult.hit&&pickResult.pickedMesh){
            let pickedMesh = pickResult.pickedMesh
            // 计算相机移动目标位置
            var targetPosition = pickResult.pickedPoint; // mesh 是你点击的模型的 mesh
            // moveCameraToMesh(scene.activeCamera,scene,targetPosition,pickedMesh)
            createCameraAnimation(scene.activeCamera,targetPosition,pickedMesh,scene)
        }
    }
    //监听键盘事件
    const onKeyUp = (e)=>{
        const scene = modelScene
        if(!scene) return
        if(e.keyCode == 27){
            Object.values(tempMeshInfo).forEach(mesh=>{
                scene?.beginAnimation(mesh, position_keys.length-1, 0,false,1,()=>{
                    //还原mesh材质
                    mesh.material = null
                    mesh.animations = []
                });
                
            })
        }
    }
    //相机过渡动画---无效
    const animateCameraTargetToPosition = (cam,speed = 45,frameCount,newPos)=>{
        // 第二种方法 待测试
        const ease = new BABYLON.SineEase();
        ease.setEasingMode(BABYLON.EasingFunction.EASINGMODE_EASEINOUT);
        BABYLON.Animation.CreateAndStartAnimation('cameraTargetAnimation', cam, 'target', 0,60, cam.position, newPos, 0, ease);
        //第一种无效 需要检查
        // const ease = new BABYLON.CubicEase();
        // ease.setEasingMode(BABYLON.EasingFunction.EASINGMODE_EASEOUT);
        // new BABYLON.Animation.CreateAndStartAnimation('ant',cam,'position',speed,frameCount,cam.position,newPos,0,ease)
    }
    
    //加载进度
    const onProgressEvent = (progressEvent)=>{
        const {lengthComputable,loaded,total} = progressEvent
        //setIsLoad(true)
        isLoad.value = true
        let progress = ++percent //模拟进度
        if(lengthComputable){
             progress = parseInt(loaded / total * 100)
        }else{
            if(progress>=100){
                progress = 100
            }
        }
        setSchedule(progress)

    }
    //加载失败
    const onError = (msg)=>{
        //setIsLoad(true)
        isLoad.value = true
        //setSchedule(0)
        schedule.value = 0
        //setModelInstance(null)
        modelInstance.value = null
        message.error(msg)
    }
    //清除mesh材质
    const formattingMaterial = (scene,id,hl)=>{
        if(!scene) return
        scene.meshes.forEach(mesh=>{
            if(mesh.id != id){
                hl.removeMesh(mesh)
            }
        })
    }
    const buildMeshTree = (scene)=> {
        const rootNode = {
            title: 'root',
            key:-1,
            children: []
        };
    
        // 递归函数，用于遍历并构建树状结构
        function traverse(node, babylonNode) {
            const newNode = {
                key: babylonNode.uniqueId,
                title: babylonNode.name,
                children: []
            };
    
            // 遍历当前节点的子节点
            scene.meshes.forEach(childMesh => {
                if (childMesh.parent === babylonNode.id) {
                    traverse(newNode, childMesh);
                }
            });
    
            // 将当前节点添加到父节点的子节点列表中
            node.children.push(newNode);
        }
    
        // 遍历场景中的根节点
        scene.meshes.forEach(mesh => {
            if (mesh.parent) {
                traverse(rootNode, mesh);
            }else{
                rootNode.key = mesh.uniqueId
                rootNode.title = mesh.name
            }
        });
        if(rootNode.children.length == 0){
            return  []
        }else{
            return [rootNode];
        }
      }
    //加载完成
    const onSuccess = (newScene)=>{
        setIsLoad(false)
        // 创建一个默认的弧线旋转摄像机和光源.
        newScene.createDefaultCameraOrLight(true, true, true);
        try {
            const modelTreeData = buildMeshTree(newScene);
            setTreeData(modelTreeData)
        } catch (error) {
            console.log(error);
        }
        
        
        //初始化保存材质
        // newScene.meshes.forEach(mesh=>{
        //     mesh.originalMaterial = mesh.material
        // })
        initialFov = newScene.activeCamera.fov
        
        //限制围绕z轴
        // newScene.activeCamera.upVector = new BABYLON.Vector3(0, 0, 1);
        //默认的相机朝向的背面。
        //将摄像机旋转180度到模型的前面。
        newScene.activeCamera.alpha += Math.PI;
        newScene.activeCamera.beta = Math.PI/2;
        //将当前激活相机的平移速度设置 ==>值越小越快
        newScene.activeCamera.panningSensibility = 50
        //开启相机自动旋转
        newScene.activeCamera.useAutoRotationBehavior = false
        //控制相机缩放速度
        newScene.activeCamera.wheelDeltaPercentage = 0.05;
        //开启右手坐标系
        // newScene.useRightHandedSystem = true;
        //去除材质点云效果
        newScene.materials.forEach(m => m.pointsCloud = false)
        let x1 = -9.298545914336707;
        let y1 = 20.412526421886078;
        let z1 = 541.5026245;
        // createSvgPointer(x1,y1,z1,newScene);
        newScene.lights[0] = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(100, 10, 10),newScene);
        newScene.lights[0].intensity = 0.8
        const hl = new BABYLON.HighlightLayer("hl1", newScene);
        newScene.onPointerObservable.add((pointerInfo) => {
            const pickInfo = pointerInfo.pickInfo;
            const pickedMesh = pickInfo.pickedMesh;
            const pickedPoint = pickInfo.pickedPoint;
            if (pointerInfo.event.type === 'pointerup' && pointerInfo.event.button === 0) { 
                if(pickInfo.hit){
                    // 单击事件添加颜色
                    try {
                        hl.addMesh(pickedMesh, BABYLON.Color3.FromHexString("#7fedff"));
                        hl.innerGlow = 0.5;
                        hl.outerGlow = 0.2;
                        formattingMaterial(newScene,pickedMesh.id,hl)  
                    } catch (error) {
                        
                    }
                    
                }else{
                    hl.removeAllMeshes();
                }
            }
        });
    }

        onMounted(async () => {

            getModelUrl(projectId)


            window.addEventListener('resize', onResize, false);
            window.addEventListener("keyup", onKeyUp, false);
            window.addEventListener('dblclick', onDBPickUp, false);
        });
        onBeforeUnmount(() => {
            Modal.destroyAll();
            window.removeEventListener("dblclick", onDBPickUp);
            window.removeEventListener("keyup", onKeyUp);
            window.removeEventListener('resize', onResize);
            });

            return () => {

                return        <div className="relative min-h-screen">
            {
                isShow&&<canvas className="w-full min-h-screen fixed" id="renderCanvas"></canvas>
            }
            
            {
                modelInstance&&<div className="loading_box">
                    <div id="loading_value" className={`canvas_loading_text ${schedule>=100||!isLoad?'opacity-0':'opacity-100'}`} data-text={`${schedule}%`}>{schedule}%</div>
                </div>
            }
            {
                (!modelInstance&&isLoad)&&<div className="fixed top-1/2 left-1/2 translate-x-[-50%] translate-y-[-50%] flex flex-col items-center">
                <Empty description="暂无模型" />
                <Button className="mt-[5%] w-[50%]" type='primary' onClick={showForm}>上传模型</Button>
                </div>
            }
        </div>
            }

    }

})