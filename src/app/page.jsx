"use client"
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { BsSearch } from "react-icons/bs";
import Options from './components/Options';
import { FaImage } from "react-icons/fa6";
import { FaFileAlt } from "react-icons/fa";
import { IoVideocam } from "react-icons/io5";
import { AiFillAudio } from "react-icons/ai";

export default function ChatPage() {
    const [chatname, setChatname] = useState("");
    const [rooms, setRooms] = useState([]);
    const [filteredRooms, setFilteredRooms] = useState([]);

    async function getRooms() {
        const res = await fetch("/api/chat/getAll", {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });
        const data = await res.json();
        
        if(data.success){
            console.log(data.data)
            setRooms(data.data);
            setFilteredRooms(data.data);
        }
    }
    
    async function getUser() {
        try {
            const response = await fetch("/api/users/getUser",
                {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    }
                });
                const data = await response.json();

                if(data.success){
                    localStorage.setItem("username", data.data.username)
                    localStorage.setItem("email", data.data.email)
                    localStorage.setItem("profilePicture", data.data.profilePicture)
                }
        }
        catch (error) {
            router.push("/");
        }
    }

    function handleSearchInput(e){
        setChatname(e.target.value);
        setFilteredRooms(rooms.filter(r => r.chatname.toLowerCase().includes(e.target.value.toLowerCase())));
    }

    function modifyMessageBody(message, isFile){
        if(isFile){
            if(message.length > 13){
                message = message.slice(0, 13) + "...";
            }
        } else{
            if(message.length > 20){
                message = message.slice(0, 20) + "...";
            }
        }
        return message;
    }


    useEffect(() => {
        getRooms();
    }, [])

    useEffect(() => {
        if(!localStorage.getItem("username") || !localStorage.getItem("email") || !localStorage.getItem("profilePicture")){
            getUser();
        }
    }, [])

    return (
        <>
            <div className='sm:px-8 px-4'>
                <div className='flex justify-between items-center mt-5'>
                    <h1 className='text-3xl font-semibold text-[#504F50]'>Convora</h1>
                    <IoChatbubbleEllipsesOutline className='text-[#504F50] h-8 w-8' />
                </div>
                <div className='relative mt-6'>
                    <input type="text" placeholder='Join a Convo...' value={chatname} onChange={handleSearchInput} className='bg-[#1F1F1F] rounded-2xl sm:px-4 px-2 py-2 sm:text-lg w-full text-[#919191] placeholder:text-[#504F50] font-semibold' />
                    <Link href={chatname === "" ? "" : `/join/${encodeURIComponent(chatname)}`}>
                        <BsSearch className='text-[#504F50] h-6 w-6 absolute right-0 top-2 mx-4 cursor-pointer' />
                    </Link>
                </div>
                <div className='my-4 flex flex-col items-center gap-4 overflow-y-auto max-h-[63vh]'>
                    {filteredRooms.map((r, index) => {
                        return(
                            <Link href={`/chat/${encodeURIComponent(r.chatname)}`} className='w-full' key={index}>
                                <div className='sm:h-24 h-20 bg-[#1F1F1F] sm:px-3 px-1 sm:py-5 py-2 sm:w-[500px] w-full rounded-3xl border-[1px] border-[#3b3b3b] flex items-center mx-auto'>
                                    <img src={r.profilePicture} alt="image" className='sm:h-20 sm:w-20 h-16 w-16 rounded-full sm:ml-4 ml-2' />
                                    <div className='sm:ml-8 ml-3'>
                                        <p className='text-[#C8C8C8] font-medium sm:text-lg text-sm'>{r.chatname}</p>
                                        <div className='flex items-center'>
                                            <span className='text-[#4A494C] sm:text-base text-sm font-medium'>{r.sendByUsername}:</span>
                                            <span className='text-white sm:font-semibold sm:text-base text-sm mx-2'>
                                                {modifyMessageBody(r.messageText, false)}
                                                {r.image.imageName ? <div className="flex items-center gap-1"><FaImage />{modifyMessageBody(r.image.imageName, true)}</div> : ""}
                                                {r.video.videoName ? <div className="flex items-center gap-1"><IoVideocam />{modifyMessageBody(r.video.videoName, true)}</div> : ""}
                                                {r.voice ? <div className="flex items-center gap-1"><AiFillAudio /></div> : ""}
                                                {r.file.fileName ? <div className="flex items-center gap-1"><FaFileAlt />{modifyMessageBody(r.file.fileName, true)}</div> : ""}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                            )
                        })
                    }
                </div>
            </div>
            <Options page={"home"} />
        </>
    );
}