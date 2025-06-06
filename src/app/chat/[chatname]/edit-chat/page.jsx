"use client"
import { useParams } from "next/navigation"
import ChatEditPage from '@/app/components/ChatEditPage'

export default function Chat(){
    let { chatname } = useParams();

    return(<>
        <ChatEditPage chatname={chatname} isBigDevice={false}  />
    </>)
}