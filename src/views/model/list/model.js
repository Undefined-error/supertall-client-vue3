import * as THREE from 'three'
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls"; 
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import {message} from 'antd'
export default class Model{
    renderer = null;//渲染
    scene = null;//场景模块
    camera = null;//相机模块
    controls = null;//控制模块
    animationID = null;//定时器id
    animationID = null;//定时器id
    container = null;//模型容器
    url = null;//模型地址
    fileSuffix = 'glb';//模型加载格式 
    //跟踪时间线
    clock = new THREE.Clock()
    // 设置渲染频率为30FBS，也就是每秒调用渲染器render方法大约30次
    FPS = 30;
    renderT = 1 / this.FPS; //单位秒  间隔多长时间渲染渲染一次
    // 声明一个变量表示render()函数被多次调用累积时间
    // 如果执行一次renderer.render，timeS重新置0
    timeS = 0;
    // 实例化
    constructor(container,url,fix='glb'){
        this.container = document.querySelector(container)
        this.url = url
        this.fileSuffix = fix
    }
    //初始化
    init(onComplete,onLoad){
        let proportion = 1;//摄像机视锥体的长宽比例
        let max_width = this.container.offsetWidth;
        // let max_height = container.offsetWidth/proportion;
        let max_height = this.container.offsetHeight;
        this.scene = new THREE.Scene();
		this.camera = new THREE.PerspectiveCamera(45, max_width /max_height, 1.2, 5000);
        //相机位置
        this.camera.position.set(0,0,0);
        //相机看向哪个坐标
        this.camera.lookAt({x: 0,y: 0,z: 0});
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,//是否执行抗锯齿默认false
            alpha: true,//背景透明
        })
        //初始化灯光
        this.initLight()
        //创建控制器
		this.initControl();
        //加载模型
        this.initLoad(onComplete,onLoad)
		//监听窗口变化
		window.addEventListener('resize', this.onWindowResize);
    }
    initLoad(onComplete,onLoad){
        let that = this
        
        let result =  that.initLoadModel(onComplete,onLoad)
        Promise.all([result]).then((values) => {
            if (values[0]) {
                // that.renderer.compile(that.scene, that.camera)
                setTimeout(() => {
                    that.initAnimate();
                }, 1000);
            } else {
                message.error('加载模型失败！！');
            }
        }).catch((err)=>{
            console.log(err);
            message.error('加载模型异常,请检查模型是否正确！！');
        })
    }
    //监听窗口变化
    onWindowResize(){
        let proportion = 1;//摄像机视锥体的长宽比例
		let max_width = this.container.offsetWidth;
		// let max_height = container.offsetWidth/proportion;
		let max_height = this.container.offsetHeight;
		// camera.aspect = container.offsetWidth / container.offsetHeight;
		this.camera.aspect = max_width / max_height;//设置摄像机视锥体的长宽比例
		this.camera.updateProjectionMatrix();//更新摄像机内容
		this.renderer.setSize(this.container.offsetWidth, this.container.offsetHeight);
    }
    //初始化灯光
    initLight(){
        //聚光灯光源
        // let spotLight = new THREE.SpotLight(0xb6eeff, 0.3, 200, 10, 0, 0.1);
        // spotLight.position.set(100, 100, 50);
        // spotLight.castShadow = true;
        // spotLight.shadow.bias = -0.001;
        // spotLight.shadow.mapSize.width = 5000;
        // spotLight.shadow.mapSize.height = 5000;
        // spotLight.shadow.camera.near = 1;
        // spotLight.shadow.camera.far = 6000;
        // spotLight.shadow.camera.fov = 3;

        // //阴影暗度
        // spotLight.shadowDarkness = 1;
        // this.spotLight = spotLight
        // this.scene.add(spotLight)

        //点光源
        // let pointLight = new THREE.PointLight(0xffffff, 0.01)
        // this.scene.add(pointLight)

        // 平行光
        // let directionalLight = new THREE.DirectionalLight(0xffffff, 0.45);
        // directionalLight.castShadow = true;
        // directionalLight.shadow.camera.top = 0;
        // directionalLight.shadow.camera.bottom = 0;
        // directionalLight.shadow.camera.left = 0;
        // directionalLight.shadow.camera.right = 0;
        // this.scene.add(directionalLight);

        // 环境光
        // hemisphereLight = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.42);
        let hemisphereLight = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.42);
        hemisphereLight.position.set(0, 0, 0);
        this.scene.add(hemisphereLight);
    }
    //初始化控制器
    initControl(){
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;  //运动阻尼是否使用
        this.controls.dampingFactor = 0.01;  //阻尼系数
        this.controls.enableZoom = true;    //禁用摄像机缩放
        this.controls.enablePan = true;    //禁用摄像机平移

        this.controls.minDistance = 16;   //相机向内移动多少,仅适用于PerspectiveCamera 
        this.controls.maxDistance = 1000;  //相机向外移动多少,仅适用于PerspectiveCamera
        // this.controls.autoRotate = true; //摄像机开启自动旋转
        // this.controls.autoRotateSpeed = 1;

        this.controls.screenSpacePanning = false;    //定义摄像机平移如何移动
        // controls.minZoom = 1;     //够将相机放大多少,仅适用于OrthographicCamera
        // controls.maxZoom  = 1.2;    //能够将相机缩小多少,仅适用于OrthographicCamera
        this.controls.maxPolarAngle = Math.PI / 3;   //垂直旋转的角度的上限
        this.controls.minPolarAngle = Math.PI / 3;   //垂直旋转的角度的下限
    }
    //初始化循环渲染
    initAnimate(){
        this.animationID = requestAnimationFrame(()=>{this.initAnimate()})
        this.controls.update();
        // this.spotLight.position.set(
        //     this.camera.position.x + 5,
        //     this.camera.position.y + 5,
        //     this.camera.position.z - 5
        // )

        const delta = this.clock.getDelta()
        this.timeS = delta + this.timeS

        if (this.mixer) { this.mixer.update(delta);	}
        if(this.renderer){
            this.renderer.render(this.scene, this.camera)
            // if(this.timeS > this.renderT){//减少绘制次数
            //     //renderer.render每执行一次，timeS置0
            //     this.timeS = 0;
            // }
        }
    }
    //加载模型
    initLoadModel(onComplete,onLoad){
        let that = this
        let loader;
        if(this.fileSuffix=='obj'){
            loader = new OBJLoader()
        }else if(this.fileSuffix=='glb'||this.fileSuffix=='gltf'){
            loader =  new GLTFLoader()
        }
        console.log(loader);
        let aspect = window.innerHeight/window.innerWidth;
        return  new Promise((resolve, reject)=>{
            loader.load(that.url, function (object) {
                console.log(object);
                onComplete&&onComplete(100)
                if(that.fileSuffix=='obj'){
                    let box3 = new THREE.Box3().setFromObject(object);//包裹模型
                    const box_size = box3.getSize(new THREE.Vector3()).length();//计算模型长度
                    box3.getCenter(new THREE.Vector3());
                    const fov = that.camera.fov * (Math.PI / 180);
                    const cameraZ = box_size / 2 / Math.tan(fov/2)
                    that.camera.position.z = cameraZ
                    // let m,h,w,Fov;
                    // let bbox = new THREE.Box3().setFromObject(object);
                    // let x=bbox.max.x-bbox.min.x;
                    // let y=bbox.max.y-bbox.min.y;
                    // let z=bbox.max.z-bbox.min.z;
                    // object.position.set(-(bbox.max.x+bbox.min.x)/2,
                    //     -(bbox.max.y+bbox.min.y)/2,
                    //     -(bbox.max.z+bbox.min.z)/2);

                    // w=parseInt(x)/2;//宽度
                    // if(y/x>=aspect){
                    //     h=y;                       
                    // }else{
                    //     h=w*aspect;
                    // }
                    // Fov= that.camera.fov * Math.PI/180;
                    // m=h/(2 * Math.tan(Fov* 0.5) );
                    // that.camera.position.y = 0;
                    // that.camera.position.z = 2*m+(z/2);
                    // that.camera.position.x = 0;
                   
                    // object.traverse((child)=>{
                    //     console.log(child);
                    // })
                    that.scene.add(object)
                }else if(that.fileSuffix=='glb'||that.fileSuffix=='gltf'){
                    let box3 = new THREE.Box3().setFromObject(object.scene);//包裹模型
                    const box_size = box3.getSize(new THREE.Vector3()).length();//计算模型长度
                    box3.getCenter(new THREE.Vector3());
                    const fov = that.camera.fov * (Math.PI / 180);
                    const cameraZ = box_size / 2 / Math.tan(fov/2)
                    that.camera.position.z = cameraZ
                    if(object.animations.length>0){
                        that.mixer = new THREE.AnimationMixer(object.scene);
                        const action = that.mixer.clipAction(object.animations[0]);
                        action.play();
                    }
                    if(object.scene){
                        object.scene.name = '模型'
                        object.scene.traverse(function (child) {
                            if (child.isMesh) {
                                child.castShadow = true;
                                child.receiveShadow = true;
                                if (child.material.map) child.material.map.anisotropy = 100;
                            }
                        });

                    }
                    that.scene.add(object?.scene)
                }
                that.initModelLayout()
                resolve(true);
            }, function (load) {
                onLoad&&onLoad(load);
            }, function (err) {
                reject(err)
            })
        })
    }
    //模型布局
    initModelLayout() {
        // renderer.toneMapping = THREE.ReinhardToneMapping;    //光影映射
        // renderer.toneMappingExposure = 0.1;  //光影映射曝光度
        //伽马
        if(this.renderer.hasOwnProperty('gammaInput')){
            this.renderer.gammaInput = true;
        }
        if(this.renderer.hasOwnProperty('gammaOutput')){
            this.renderer.gammaOutput = true;
        }
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;

        //style样式
        // renderer.domElement.className = 'canvas';
        this.container.appendChild(this.renderer.domElement)
    }
    //清空Scene
    clearScene(myObjects){
        // 从scene中删除模型并释放内存
        if(myObjects.length > 0){		
            for(var i = 0; i< myObjects.length; i++){
                var currObj = myObjects[i];
                // 判断类型
                if(currObj instanceof THREE.Scene){
                    var children = currObj.children;
                    for(var i = 0; i< children.length; i++){
                        this.deleteGroup(children[i]);
                    }	
                }else{				
                    this.deleteGroup(currObj);
                }
                this.scene.remove(currObj);
            }
        }
    }
    //清除group
    deleteGroup(group) {
		if (!group) return;
		// 删除掉所有的模型组内的mesh
		group.traverse(function (child) {
			if (child.material) {
				child.material.dispose(); // 删除材质
			}
			if (child.geometry) {
			child.geometry.dispose(); // 删除几何体
			}
			child = null;
		});
	}
    //清除模型
    disposeModel(){
        let that = this;
        setTimeout(()=>{
            window.removeEventListener('resize', that.onWindowResize);
        },10)
        if(that.renderer){
			//清除材质占用GPU
			that.clearScene(that.scene.children)
			that.controls.dispose();
			that.renderer.renderLists.dispose();
			that.renderer.dispose();
			that.renderer.forceContextLoss();
			that.renderer.domElement = null
			that.renderer.content = null
			that.renderer = null
			that.scene = null
		}
		cancelAnimationFrame(that.animationID)
		THREE.Cache.clear()

    }
    //设置文件后缀类型
    setFileSuffix(fix){
        this.fileSuffix = fix
    }
    //设置url
    setUrl(url){
        this.url = url
    }
    //获取AnimationID
    getAnimationID(){
        return this.animationID
    }
    //获取Container
    getContainer(){
        return this.container
    }
    //获取Controls
    getControls(){
        return this.controls
    }
    //获取Scene
    getScene(){
        return this.scene
    }
    //获取Camera
    getCamera(){
        return this.camera
    }
    //获取Render
    getRender(){
        return this.renderer
    }
}