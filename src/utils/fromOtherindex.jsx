import {Modal,message,Image as AntdImage} from 'antd';
import Axios from 'axios';
//import {client} from '@/config'
import Cookies from 'js-cookie'
//import svgArray from '@/assets/svg'
const utils = {
  //判断是否包含指定权限
  hasPermission:(permissions = [],permissionKey)=>{
    return permissions.includes(permissionKey)
  },
  //随机生成字母和数字
  generateRandomString: (length = 16) => {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    const charactersLength = characters.length;
    
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    
    return result;
  },
  //校验字母和数字
   isLetterAndNumber: (str) => {
      const regx = /^[a-zA-Z0-9]+$/;
      return regx.test(str);
   },
    //简单对象去重
    mergeObj:(mergedObj)=>{
      const uniqueObj = {};
      for (let key in mergedObj) {
          if (mergedObj.hasOwnProperty(key)) {
              uniqueObj[key] = mergedObj[key];
          }
      }
      return uniqueObj
    },
     //预览
    onPreview :(file)=>{
      let md = Modal.confirm({
          title:'预览图片',
          icon:null,
          content:<AntdImage src={file.thumbUrl} />,
          maskClosable:true,
          okButtonProps:{style:{display:'none'}},
          cancelButtonProps:{style:{display:'none'}},
      })
    },
    //简单数组对象去重
    uniqueObjToArr:(arr=[])=> ([...new Set(arr.map(JSON.stringify))].map(JSON.parse)),
    //错误提醒
    msgError:(text='错误提醒')=>message.error(text),
    //成功提醒
    msgSuccess:(text)=>message.success(text),
    //获取svg
    //getSvg:(svg)=>{return svgArray[svg]},
    //获取图片
    getCosStream:(fileName=null)=>{
        const token = Cookies.get('token')
        if(!fileName) return ''
        return `${import.meta.env.VITE_APP_BASE_API}/api/project/hdfs/stream/${fileName}?token=${token}`
    },
    //返回menu列表
    getItem : (key=null, label='',icon=null,items=[])=> ({key, icon,items,label}),
    getMenuItem : (key=null, label='',children=null,icon=null)=> ({key, children,icon,label}),
    //confirm弹窗
    confirmModal:(title='', content='null', cfmOperation, cncOperation, okTxt, cncTxt, width='600px') => {
        // 请把你的代码写在这里
        Modal.confirm({
          title,
          icon:null,
          content,
          async onOk() {
            cfmOperation&&await cfmOperation();
          },
          async onCancel() {
            cncOperation&&await cncOperation();
          },
          okText: okTxt || "确认",
          cancelText: cncTxt || "取消",
          width
        });
    },
    //设备状态枚举
    statusEnum:()=> {
      return {1:"未激活",2:"禁用",3:"在线",4:"离线"}
    },
    //设备状态数组
    statusOptions:()=> {
      return [{
        value:1,
        label:"未激活"
      },{
        value:2,
        label:"禁用"
      },{
        value:3,
        label:"在线"
      },{
        value:4,
        label:"离线"
      }]
    },
    //设备类型枚举
    typeEnum:()=> {
      return {1:"普通设备",2:"智能设备"}
    },
    //去除按钮的弹窗
    dialogForm:({title='', Content=null,param={}, width=500,height=400,dialog}) => {
      console.log(param);
      let params = {
        ...param,
        closeModalForm:()=>Modal.destroyAll(),
      }
      let md = dialog.confirm({
        title,
        icon:null,
        maskClosable: true,
        closable: true,
        content:Content&&<Content  {...params}/>,
        width,
        height,
        okButtonProps:{style:{display:'none'}},
        cancelButtonProps:{style:{display:'none'}},
      });
    },
    //DataURL转File
    dataURLToFile : (dataurl,name,type='image/jpeg') => {
        const dataArr = dataurl.split(",")
        const originStr = atob(dataArr[1])
        let n = originStr.length;
        const u8Arr = new Uint8Array(n)
        while(n--){
        u8Arr[n] = originStr.charCodeAt(n)
        }
        return new File([u8Arr],name,{type})
    },
    //压缩图片
    qualityImage : (base64,quality=1)=>{
        return new Promise((resolve,reject)=>{
        var canvas = document.createElement('canvas');
        var context = canvas.getContext('2d');
        let width = 400;
        let height = 320;
        canvas.width = width;
        canvas.height = height;
        let img = new Image();
        img.src = base64;
        img.onload=()=>{
            //解决图片转换jpeg变成黑屏图片
            context.fillStyle = "#fff";
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(img,0,0,width,height);
            resolve(canvas.toDataURL("image/jpeg",quality))
            canvas = null //清空canvas内存占用
        }
        img.error = ()=>{
            canvas = null
            reject()
        }

        })
    },
    //blob转base64 --无效
    blobToBase64:(data, callback) =>{
      const blob  = new Blob([data],{ type: 'image/png' })
      return new Promise ((resolve,reject) => {
        var reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onload = function (e) {
          resolve(e.target.result)
        }
      })

   },
   statusText:(str)=>{
      const text = {
        1:"启用",
        0:"禁用"
      }
      return text[str]
   },
   genderText:(str)=>{
    const text = {
      1:"男",
      0:"女"
    }
    return text[str]
  },
   isJsonString:(str)=> {
      try {
          if (typeof JSON.parse(str) == "object") {
              return true;
          }
      } catch(e) {

      }
      return false;
    },
   defaultCascaderItem:()=>{
    return {
      value:'',
      parentId:'',
      id:1000001,
      label:'一级',
    }
   },
   wrapperCol : ()=> {
      return {
        xs: { span: 16 }, //这个就是当前分辨率小于576px时候运用的比例
        sm: { span: 8 }  //这个就是当前分辨率大于576px时候运用的比例
      }
    },
    setMinHeight:()=>{
      const header = document.querySelector('.ant-layout-header')
      return window.innerHeight - (header?.offsetHeight??0)
    },
    showConfirm:()=>{
      utils.confirmModal("退出", "您确定要退出吗?",()=>{
        localStorage.clear();
        Cookies.remove('token')
        window.location.href = '/'
      })
    },
    //返回selectOptions
    selectOptions:(arr=[])=>{
      return arr.map(v=>({value:v.id,label:v.name}))
    },
    // url转base64
    urlToBase64:(url)=> {
      return new Promise ((resolve,reject) => {
        let image = new Image();
        image.onload = function() {
          let canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          // 将图片插入画布并开始绘制
          canvas.getContext('2d').drawImage(image, 0, 0);
          // result
          let result = canvas.toDataURL('image/png')
          //移除自身
          // canvas.remove()
          resolve(result);

        };
        // CORS 策略，会存在跨域问题https://stackoverflow.com/questions/20424279/canvas-todataurl-securityerror
        image.setAttribute("crossOrigin",'Anonymous');
        image.src = url;
        // 图片加载失败的错误处理
        image.onerror = (err) => {
          // reject(new Error('urlToBase64 error'));
        }
      });
    },
    //数组转树
    arrayToTree:(list,parentId)=>{
      return list.filter(item => item.parentId === parentId).map(item =>{
        let tempItem = {...item}
        let tempChildren = utils.arrayToTree(list, item.id)
        //如果返回不为空则直接添加children
        if(tempChildren&&tempChildren.length>0){
          tempItem['children'] = tempChildren
        }
        return tempItem
      })
    },
    //转换格式
    formatBytes:(bytes) => {
        var marker = 1024; // Change to 1000 if required
        var decimal = 3; // Change as required
        var kiloBytes = marker; // One Kilobyte is 1024 bytes
        var megaBytes = marker * marker; // One MB is 1024 KB
        var gigaBytes = marker * marker * marker; // One GB is 1024 MB
        var teraBytes = marker * marker * marker * marker; // One TB is 1024 GB

        // return bytes if less than a KB
        if(bytes < kiloBytes) return {type:"Bytes",size:bytes};
        // return KB if less than a MB
        else if(bytes < megaBytes) return {type:"KB",size:(bytes / kiloBytes).toFixed(decimal)};
        // return MB if less than a GB
        else if(bytes < gigaBytes) return {type:"MB",size:(bytes / megaBytes).toFixed(decimal)};
        // return GB if less than a TB
        else return {type:"GB",size:(bytes / gigaBytes).toFixed(decimal)};
    },
    //获取进度
    getProgress:(progressEvent)=>{
      const { loaded ,total  } = progressEvent
      let progress = parseInt(loaded / total * 100)
      //等待上传完成才是100%
      if(progress>=100){
          progress = 99
      }
      return progress
    },
    //上传文件
    uploadFiles : async (url,data,onUploadProgress,successCallBack,catchCallBack)=>{
        let headers = {
          'Accept': 'application/json',
          "Content-Type": "multipart/form-data",
          'Authorization':Cookies.get('token')
        }
        await Axios.post(`${import.meta.env.VITE_APP_BASE_API}/api/${url}`,data,{
          timeout:60*60*1000,//超时设置为1小时
          headers,
          onUploadProgress:(event)=>{
            onUploadProgress&&onUploadProgress(utils.getProgress(event))
          }
        }).then((res)=>{
          successCallBack&&successCallBack(res)
        }).catch((err)=>{
          catchCallBack&&catchCallBack(err)
        })

    },
    //上传文件
    putFiles : async (url,data,onUploadProgress,successCallBack,catchCallBack)=>{
        let headers = {
            'Accept': 'application/json',
            "Content-Type": "multipart/form-data",
            'Authorization':Cookies.get('token')
        }
        await Axios.put(`${import.meta.env.VITE_APP_BASE_API}/api/${url}`,data,{
            timeout:60*60*1000,//超时设置为1小时
            headers,
            onUploadProgress:(event)=>{
                onUploadProgress&&onUploadProgress(utils.getProgress(event))
            }
        }).then((res)=>{
            successCallBack&&successCallBack(res)
        }).catch((err)=>{
            catchCallBack&&catchCallBack(err)
        })

    },
    //下载文件
    downloadFiles : async (url,downloadProgress,successCallBack,catchCallBack)=>{
        await Axios.get(url,{},{
            timeout:60*60*1000,//超时设置为1小时
            responseType:"blob",
            onDownloadProgress:(event)=>{
                downloadProgress&&downloadProgress(event)
            }
        }).then((res)=>{
            successCallBack&&successCallBack(res)
        }).catch((err)=>{
            catchCallBack&&catchCallBack(err)
        })

    },
    exportFile: (apiEndpoint, queryParams, requestBody) => {
        // 构建导出的 URL
        const exportUrl = `${apiEndpoint} {new URLSearchParams(queryParams).toString()}`;

        // 发起下载请求
        fetch(exportUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization':Cookies.get('token')
            },
            body: JSON.stringify(requestBody)
        })
            .then(response => {
                // 将响应转换为二进制数据
                return response.blob();
            })
            .then(blob => {
                // 创建一个 URL 对象
                const url = window.URL.createObjectURL(new Blob([blob]));

                // 创建一个虚拟的链接元素
                const link = document.createElement('a');
                link.href = url;

                // 设置下载的文件名
                link.setAttribute('download', `export_${Date.now()}.xlsx`);

                // 触发点击事件以下载文件
                document.body.appendChild(link);
                link.click();

                // 清理
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            })
            .catch(error => {
                console.error('导出失败:', error);
            });
    },



//下载文件
    downloadApplicationFiles : async (url,param,downloadProgress,successCallBack,catchCallBack)=>{
        let headers = {
            'Accept': 'application/json',
            // "Content-Type": "multipart/form-data",
            'Authorization':Cookies.get('token')
        }
       /* await Axios.get(`${client.host}/api/${url}?id=${param}`,{headers},{
          timeout:60*60*1000,//超时设置为1小时

          responseType:"blob",
          onDownloadProgress:(event)=>{
            downloadProgress&&downloadProgress(event)
          }
        }).then((res)=>{
          successCallBack&&successCallBack(res)
        }).catch((err)=>{
          catchCallBack&&catchCallBack(err)
        })*/
        await Axios.get(`${import.meta.env.VITE_APP_BASE_API}/api/${url}?id=${param}`, {
            headers,
            timeout: 60 * 60 * 1000,
            responseType: "blob",
            onDownloadProgress: (event) => {
                downloadProgress && downloadProgress(event);
            }
        }).then((res) => {
            // 获取文件名
                const fileName = res.headers.get('Content-Filename');


            // 创建一个虚拟的 URL，并使用该 URL 创建一个链接
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;

            // 设置链接的属性，指定下载文件的名称
            link.setAttribute('download', fileName);

            // 将链接加入到文档中，并点击该链接来下载文件
            document.body.appendChild(link);
            link.click();

            // 下载完成后，清理资源
            window.URL.revokeObjectURL(url);

            successCallBack && successCallBack(res);
        }).catch((err) => {
            catchCallBack && catchCallBack(err);
        });

    },
    //upload+表单警告使用
    normFile:(e)=>{
      if (Array.isArray(e)) return e;
      return e && e.fileList;
    },
    getFileSuffix:(name)=>{
      let fix = ''
      if(!name) return fix
      const suffix = ['glb','gltf','obj','mtl']
      suffix.map(v=>{
        if(name.lastIndexOf(`.${v}`)!=-1){
          fix = v
        }
      })
      return fix
    },
    /**
   * 根据 jpeg、png File 文件对象，转换 webp 格式 File 文件对象
   * @param {File} imageFile jpeg、png图片文件对象
   * @returns image/webp File
   */
   getImageFileToWebpFile:(imageFile) => {
    const base64ToFile = (base64, fileName) => {
      let arr = base64.split(','),
        type = arr[0].match(/:(.*?);/)[1],
        bstr = atob(arr[1]),
        n = bstr.length,
        u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new File([u8arr], fileName, {
        type
      });
    };
    return new Promise((resolve, reject) => {
      const imageFileReader = new FileReader();
      const canvas = document.createElement("canvas");
      imageFileReader.onload = function(e) {
        const image = new Image();
        image.src = e.target.result;
        image.onload = function() {
          canvas.width = image.width;
          canvas.height = image.height;
          canvas.getContext("2d").drawImage(image, 0, 0);
          resolve(base64ToFile(canvas.toDataURL("image/webp"), imageFile.name.split(".")[0] + ".webp"))
        }
      }
      imageFileReader.readAsDataURL(imageFile)
      //删除多余dom元素
      imageFileReader.loadend = function(){
        document.removeChild(canvas)
      }
    });
  }

}
export default utils
