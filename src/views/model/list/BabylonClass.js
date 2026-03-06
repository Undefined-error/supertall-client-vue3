import * as BABYLON from 'babylonjs';
import 'babylonjs-loaders';
export default class BabylonClass{
    engine = null;//渲染引擎
    scene = null;//场景模块
    camera = null;//相机模块
    container = null;//模型容器
    rootUrl = null;//模型地址路径
    sceneFilename = null;//模型名称
    // 实例化
    constructor(container,rootUrl,sceneFilename){
        this.container = document.querySelector(container)
        this.engine = new BABYLON.Engine(this.container);
        this.rootUrl = rootUrl;
        this.sceneFilename = sceneFilename;
        this.fileSuffix = this.getFileSuffix(sceneFilename)
    }
    //获取后缀
    getFileSuffix = (sceneFilename)=>{
        let fix = 'glb'
        if(sceneFilename.lastIndexOf('.gltf')!=-1){
            fix = 'gltf'
        }
        if(sceneFilename.lastIndexOf('.obj')!=-1){
            fix = 'obj'
        }
        return fix
    }
    init(onSuccess,onProgressEvent,onError){
        let that = this
        const scene = new BABYLON.Scene(this.engine);
        //设置场景背景色
        // scene.clearColor = new BABYLON.Color3.White;
        scene.clearColor = new BABYLON.Color3.FromHexString('#0f1126')
        const alpha =  Math.PI/2;
        const beta = Math.PI*2;
        const radius = 100;//值越大 离模型越远
        const target = new BABYLON.Vector3.Zero();
        scene.useRightHandedSystem = true;
        this.camera = new BABYLON.ArcRotateCamera("Camera", alpha, beta, radius);
        // let light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, -1, 0),scene);
        // this.camera.setPosition(new BABYLON.Vector3(Math.PI*2,Math.PI*2,500));
        // this.camera.attachControl(this.container,true);

        // light.groundColor = new BABYLON.Color3.White();
        //点光源才能跟随相机视角
        // light.parent = scene.activeCamera;
        // 默认强度为 1 稍微调暗灯光
        // light.intensity = 0.8;
        //禁止使用自带加载动画
        var assetsManager = new BABYLON.AssetsManager(scene);
        this.scene = scene
        assetsManager.useDefaultLoadingScreen = false;
        BABYLON.SceneLoader.ShowLoadingScreen = false;
        this.engine.hideLoadingUI();
        BABYLON.SceneLoader.Append(this.rootUrl,this.sceneFilename,scene,(mesh)=>{
            onSuccess&&onSuccess(mesh)
        },(progressEvent)=>{
            onProgressEvent&&onProgressEvent(progressEvent)
        },(scene,msg)=>{
            onError&&onError(msg)
        })
    }
    //循环渲染
    runRenderLoop(){
        this.engine.runRenderLoop(()=>{
            this.scene.render();
        });
    }
    //设置文件后缀类型
    setFileSuffix(fix){
        this.fileSuffix = fix
    }
    //设置url
    setUrl(rootUrl){
        this.rootUrl = rootUrl
    }
    //获取Scene
    getScene(){
        return this.scene
    }
    //获取Camera
    getCamera(){
        return this.scene?.activeCamera
    }
    //获取Render
    getEngine(){
        return this.engine
    }
}
