import {defineComponent} from "vue";
import {queryProjectDetail, updateProject,  preserveProject} from "@/api/project/index.js";
import {mediaBlobUrl} from "@/api/media/media.js"
import "./index.scss";
import {RouterLink} from "vue-router";

export default defineComponent({
    name: "ProjectDetail",
    props: {
        id: String,
    },
    setup(props, { emit }) {

        let detailInfo = ref(null);


        onMounted(async () => {

           let data =  await queryProjectDetail(props.id);

           if(data.code === 200){

               detailInfo.value = data.data;

               const media = await mediaBlobUrl(detailInfo.value?.cover?.filePath);

               detailInfo.value.coverFile = media.url;

           }

        })

        return () => {
            return  detailInfo.value !== null ? <div>

                <div className={"mb20"}>
                    <span>项目名称: {detailInfo.value?.name}</span>
                </div>

                <div className={"mb20"}>
                    <span>项目描述: {detailInfo.value?.description}</span>
                </div>
                <div className={"mb20"}>
                    <span>归属部门: {detailInfo.value?.dept.map(v => {
                        return v.deptName
                    }).join(",")}</span>
                </div>
                <div className={"mb20"}>
                    <div style={{
                        display: "inline-block",
                        verticalAlign: "top",
                    }}>项目封面图:

                    </div>
                    <div style={{display: "inline-block", verticalAlign: "bottom", marginLeft: "20px"}}>
                        <img style={{width: "320px"}} alt={""} src={detailInfo.value?.coverFile}/>
                    </div>

                    <div className={"mb20"}>
                        <span>模型预览: {detailInfo.value?.hasModel > 0 ? <RouterLink
                            to={"/item/projectModel?projectId=" + detailInfo.value?.id}>点击跳转</RouterLink> : '无模型'}</span>
                    </div>

                    <div className={"mb20"}>
                        <span>负责人: {detailInfo.value.keeperUser?.userName}</span>
                    </div>

                    <div className={"mb20"}>
                        <span>项目状态: {detailInfo.value.status === 0 ? '禁用' : '启用'}</span>
                    </div>

                    <div className={"mb20"}>
                        <span>项目创建人: {detailInfo.value?.user?.userName}</span>
                    </div>

                </div>
            </div> : null

        }
    }
})
