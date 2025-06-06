"use client"
import { useParams } from "next/navigation"
import ChatDetailsPage from '@/app/components/ChatDetailsPage'

export default function Chat(){
    let { chatname } = useParams();

    return(<>
        <ChatDetailsPage chatname={chatname} isBigDevice={false}  />
    </>)
}