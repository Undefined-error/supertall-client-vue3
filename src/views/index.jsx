import {defineComponent, watch} from 'vue';
import {DatePicker, Select, SelectOption} from "ant-design-vue";
import {queryList} from "@/api/project/index.js";
import DeviceList from "@/views/project/deviceList/deviceListByProject.jsx";
export default defineComponent({
    name: 'Index',
    setup() {

        let projectData = ref([]);

        let activeId = ref(null);

        let activeDate = ref(new Date());

        let endDate = ref(new Date());
        // watch(activeId, (newVal, oldVal) => {
        //     console.log(1)
        //     console.log(newVal);
        //     console.log(2)
        // });

        onMounted(async () => {
            queryList(1, 10000).then(data => {
                if(data.code === 200){
                    projectData.value = data.data.records ?? [];
                    activeId.value = projectData.value?.[0]?.id ?? null;
                }
            });
        })

        return () => {
            return <div>
                <div style={{textAlign: 'right', marginTop: "20px", marginRight: "20px"}}>

                    <div style={{display: "inline-block", paddingRight: "20px"}}>
                        开始日期： <DatePicker placeholder={"请选择日期"} disabledTime={true} onChange={(e) => {
                        activeDate.value = new Date(e.$d);
                    }}/>
                    </div>

                    <div style={{display: "inline-block", paddingRight: "20px"}}>
                        结束日期： <DatePicker placeholder={"请选择日期"} disabledTime={true} onChange={(e) => {
                        endDate.value = new Date(e.$d);
                    }}/>
                    </div>
                    项目列表:
                    <Select style={{
                        width: "200px",
                        textAlign: 'left',
                    }} value={activeId.value} onChange={(id) => {
                        activeId.value = id;
                    }}>
                        {
                            projectData.value.map(item =>
                                <SelectOption value={item.id}>
                                    {item.name}
                                </SelectOption>
                            )
                        }

                    </Select>
                </div>

                {
                    activeId.value ? <DeviceList id={activeId.value}
                                                 date={activeDate.value}
                                                 endDate={endDate.value}
                    /> : null
                }
            </div>
        }
    }
})
