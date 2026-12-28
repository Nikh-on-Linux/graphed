
import FlowEditorBase from '@/components/blocks/function.floweditor.block.component'
import { ReactFlowProvider } from '@xyflow/react'

function FlowPage() {
    return (
        <ReactFlowProvider>
            <div className='w-full h-full' >
                <FlowEditorBase />
            </div>
        </ReactFlowProvider>
    )
}

export default FlowPage
