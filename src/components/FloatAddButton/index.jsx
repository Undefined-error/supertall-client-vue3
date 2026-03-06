export default defineComponent({
    name: "FloatAddButton",
    props: {
        style: {
            type: Object,
            default: () => ({}),
            require: false
        },
        onClick: {
            type: Function,
            default: () => {},
            required: false
        }
    },
    setup(props, { emit }) {
        return () => {
            return <div onClick={

                    () => {
                        props.onClick()
                    }}

                    className='float_add_button fixed'
            >

            </div>
        }
    }
})
