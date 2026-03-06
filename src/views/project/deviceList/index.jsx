
  import { ref, defineComponent } from 'vue';
  import { Select, SelectOption } from "ant-design-vue";
  import "./deviceList.scss";
  import {allList} from "@/api/device/device.js";


export default defineComponent({
    props: {
        selectedDeviceIds: {
            type: Array,
            default: () => []
        }
    },
    watch: {
        selectedDeviceIds: {
            immediate: true,
            deep: true
        }
    },
    setup(props, { expose }) {

        let deviceData  = ref([]);

        onMounted(async () => {
            let res = await allList();

            if(res?.code === 200){
                deviceData.value = res.data;
            }
        })

        const selectedKeys = ref( []);
        watch(() => props.selectedDeviceIds, () => {
            selectedKeys.value = props?.selectedDeviceIds ?? []
        })
        expose({
            getSelectedKeys: () => {
                return selectedKeys.value;
            }
        })

        return () => {

            return (
                <Select style={{
                    width: '840px',
                }}
                        mode="multiple"
                        value={selectedKeys.value}
                        max-tag-count = {5}
                        onChange={(value) => {
                            selectedKeys.value = value;
                       }}>
                    {
                        deviceData.value.map(v => {
                            return <SelectOption value={v.id}>
                               {v.address} - {v.name}
                            </SelectOption>
                        })
                    }

                </Select>
            )
            // return <Transfer
            //
            //     listStyle={{ width: `500px` }}
            //
            //     targetKeys={targetKeys.value}
            //     selectedKeys={selectedKeys.value}
            //     format={{
            //         noChecked: null,
            //         hasChecked: null
            //     }}
            //     dataSource = {mockData}
            //
            //     oneWay={false}
            //     rowKey = {item => item.key}
            //     render={item => item.name}
            //     disabled={false}
            //     onChange={
            //         (nextTargetKeys, direction, moveKeys) => {
            //
            //             console.log('onChange', nextTargetKeys);
            //             // handleChange()
            //         }
            //     }
            //     onSelectChange={
            //         (sourceSelectedKeys, targetSelectedKeys) => {
            //
            //             // selectedKeys.value = targetSelectedKeys;
            //             console.log('onSelectChange', sourceSelectedKeys);
            //             console.log('targetSelectedKeys: ', targetSelectedKeys);
            //             // handleSelectChange()
            //
            //         }
            //     }
            //     scroll={
            //         () => {
            //             handleScroll()
            //         }
            //     }
            // />
        }
    }
})

