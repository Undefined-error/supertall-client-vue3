import React, { useEffect, useState } from "react"
import { Spin,Progress,Empty,Button,App } from "antd"
import Model from "./model"
import './index.scss'
import UploadModelForm from "./components/UploadModelForm"
export default function BIM(){
    const [modelInstance,setModelInstance] = useState(null)
    const [schedule,setSchedule] = useState(0)
    const [isLoad,setIsLoad] = useState(false)
    const {message,modal} = App.useApp()
    const [url,setUrl] = useState('/glb/Bee.glb');
    // require('@/assets/glb/超高层办公大厦Revit模型地上54层地下4层含裙房场地建筑结构模型.obj')
    let percent = 0;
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
    const getFileSuffix = ()=>{
        let fix = 'glb'
        if(url.lastIndexOf('.gltf')!=-1){
            fix = 'gltf'
        }
        if(url.lastIndexOf('.obj')!=-1){
            fix = 'obj'
        }
        return fix
    }
    //刷新接口
    const refresh = ()=>{
        console.log(6666);
    }
    //上传弹窗
    const showForm = ()=>{
        let md = modal.confirm({
            title:'上传模型',
            icon:null,
            width:600,
            maskClosable:true,
            content:<UploadModelForm close={()=>md.destroy()} />,
            okButtonProps:{style:{display:'none'}},
            cancelButtonProps:{style:{display:'none'}}
        })
    }
    const testload = ()=>{
      const scene =  modelInstance?.getScene()??null;
      if(scene){
        scene.children.map(v=>{
            console.log(v);
            if(v.name==='模型'&&v.type==='Scene'){
                scene.remove(v)
            }
          })
      }
      setTimeout(() => {
        modelInstance.setUrl('/glb/Bee.glb')
        modelInstance.initLoadModel((v)=>{
            setSchedule(v)
            setIsLoad(false)
        },getProgress)
      }, 1000);
    }
    useEffect(()=>{
        setTimeout(()=>{
            if(url){
                let fix = getFileSuffix()
                console.log(fix);
                const modelIns = new Model('#model_container',url,fix)
                modelIns.init((v)=>{
                    setSchedule(v)
                    setIsLoad(false)
                },getProgress)
                setModelInstance(modelIns)
                console.log(modelIns);
            }
        },500)
        return ()=>{ 
            console.log("dispose");
            modelInstance&&modelInstance.disposeModel()
         }
    },[])
    return(<div className="relative">
        <div id="model_container" className="w-full min-h-screen" ></div>
        {/* <Button type="primary" onClick={testload}>删除模型重载</Button> */}
        {
            url&&<div className="loading_box">
                <div id="loading_value" className={`canvas_loading_text ${schedule>=100&&!isLoad?'opacity-0':'opacity-100'}`} data-text={`${schedule}%`}>{schedule}%</div>
            </div>
        }
        {
            !url&&<div className="fixed top-1/2 left-1/2 translate-x-[-50%] translate-y-[-50%] flex flex-col items-center">
            <Empty description="暂无模型" />
            <Button className="mt-[5%] w-[50%]" type='primary' onClick={showForm}>上传模型</Button>
        </div>
        }
    </div>)
}