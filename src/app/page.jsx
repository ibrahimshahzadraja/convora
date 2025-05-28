"use client"
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { BsSearch } from "react-icons/bs";
import Options from './components/Options';
import Chat from './components/Chat';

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
        <div className='flex flex-col lg:flex-row h-screen w-full'>
            <div className='px-4 lg:w-[30%] w-full lg:h-screen h-[90vh] overflow-y-auto relative'>
                <div className='flex justify-between items-center mt-5'>
                    <h1 className='text-3xl font-semibold text-[#504F50]'>Convora</h1>
                    <IoChatbubbleEllipsesOutline className='text-[#504F50] h-8 w-8' />
                </div>
                <div className='relative mt-6'>
                    <input type="text" placeholder='Join a Convo...' value={chatname} onChange={handleSearchInput} className='bg-[#1F1F1F] rounded-2xl px-2 py-2 w-full text-[#919191] placeholder:text-[#504F50] font-semibold' />
                    <Link href={chatname === "" ? "" : `/join/${encodeURIComponent(chatname)}`}>
                        <BsSearch className='text-[#504F50] h-6 w-6 absolute right-0 top-2 mx-4 cursor-pointer' />
                    </Link>
                </div>
                <div className='my-4 flex flex-col items-center gap-4 overflow-y-auto max-h-[63vh]'>
                    {filteredRooms.map((r, index) => {
                        if (typeof window !== 'undefined' && window.outerWidth >= 1024) {
                            return (
                                <div className='w-full cursor-pointer' key={index} onClick={() => {document.getElementById('chat-frame').src = `/chat/${encodeURIComponent(r.chatname)}`;}}>
                                    <Chat r={r} />
                                </div>
                            );
                        } else {
                            return (
                                <Link href={`/chat/${encodeURIComponent(r.chatname)}`} key={index} className='w-full block'>
                                    <Chat r={r} />
                                </Link>
                            );
                        }
                    })}
                </div>
                <div className='w-[85%] absolute bottom-3 mx-auto'>
                    <Options page={"home"} />
                </div>
            </div>
            <iframe src="/defaultPage" frameBorder="0" className='lg:w-[70%] w-0' id='chat-frame'></iframe>
        </div>
        </>
    );
}