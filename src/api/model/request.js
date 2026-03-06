import axios from 'axios'
import { Button, Modal } from 'antd';
// import {get} from 'lockr'
import Cookies from 'js-cookie'

function http(params){
    let instance = axios.create({
        //baseURL:`${client.host}/api`,
        baseURL:`${import.meta.env.VITE_APP_BASE_API}/`,
        headers:{
            'Content-Type':"application/json"
        }
    })
    
    instance.interceptors.request.use(config => {
        // 每次发送请求之前判断是否存在token
        const token = Cookies.get('token')
        config = {...params,...config}
        config.headers.Authorization = token
        return config
    },(error)=>{
        return {data:{code:-1,msg:"发送异常",data:null}}
    })

    instance.interceptors.response.use((res)=>{return res.data},(error)=>{
        if (error.response) {
            const {response} = error
            if (response.status == 401) {
                Modal.confirm({
                    title:"登录提示",
                    content:"登录已过期，请重新登录",
                    okText:"确定",
                    icon:null,
                    onOk:()=>{
                        Cookies.remove('token')
                        window.location.href = '/'
                        Modal.destroyAll()
                    },
                    cancelButtonProps:{style: { display: 'none' }}
                })
                return {data:{code:response.status,msg:'登录已过期',data:null}}
            } else {
                return {data:{code:response.status,msg:response?.data.error??'未知错误',data:null}}
            }
        }else{
            return {data:{code:-10,msg:error.message,data:null}}
        }
    })
    return instance(params)
    
}

export const request = async (params)=>{ return ( await http(params) )}
