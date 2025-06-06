"use client"
import { useParams } from "next/navigation"
import ChatPage from '@/app/components/ChatPage'

export default function Chat(){
	let { chatname } = useParams();

	return(<>
		<ChatPage chatname={chatname} isBigDevice={false}  />
	</>)
}