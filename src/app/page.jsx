"use client"
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { BsSearch } from "react-icons/bs";
import Options from './components/Options';
import Chat from './components/Chat';
import DefaultPage from './components/DefaultPage'
import ChatPage from './components/ChatPage'
import ChatDetailsPage from './components/ChatDetailsPage'
import ChatEditPage from './components/ChatEditPage'
import { socket } from '@/socket';
import { useRouter } from 'next/navigation';

export default function Home() {
    const router = useRouter();

    const [chatname, setChatname] = useState("");
    const [rooms, setRooms] = useState([]);
    const [filteredRooms, setFilteredRooms] = useState([]);
    const [isBigDevice, setIsBigDevice] = useState(false);
    const [display, setDisplay] = useState("DefaultPage");
    const [currentRoom, setCurrentRoom] = useState('');
    const [userName, setUserName] = useState("");

    useEffect(() => {
        if (typeof window !== 'undefined' && window.outerWidth >= 1024){
            setIsBigDevice(true);
        }
    }, []);

    async function getRooms() {
        const res = await fetch("/api/chat/getAll", {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });
        const data = await res.json();

        if(data.status === 401){
            localStorage.removeItem("username");
            localStorage.removeItem("email");
            localStorage.removeItem("profilePicture");
            localStorage.removeItem("rooms");
            socket.disconnect();
            router.push("/login");
        }
        
        if(data.success){
            data.data.forEach(room => {
                if(room.chatname){
                    socket.emit("joinRoom", room.chatname);
                }
            });
            setRooms(data.data);
            setFilteredRooms(data.data);
            localStorage.setItem("rooms", JSON.stringify(data.data));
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
                    setUserName(data.data.username);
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
        setRooms(JSON.parse(localStorage.getItem("rooms")) || []);
        setFilteredRooms(JSON.parse(localStorage.getItem("rooms")) || []);
        if(localStorage.getItem("username")){
            setUserName(userName);
        }
        getUser();
        getRooms();
    }, [])

    useEffect(() => {
        if(userName){
            socket.emit("register", userName);

            socket.on("joinedChat", (chatname, profilePicture) => {
                const updateRoomState = (prevRooms) => {
                    const alreadyExists = prevRooms.some(room => room.chatname === chatname);
                    if (alreadyExists) return prevRooms;

                    const updatedRooms = [...prevRooms, {
                        chatname,
                        profilePicture: profilePicture || "/images/default-icon.jpeg",
                        messageText: "",
                        sendByUsername: "",
                        image: { imageName: "" },
                        voice: "",
                        file: { fileName: "" },
                        video: { videoName: "" },
                        date: new Date().toISOString(),
                    }];

                    localStorage.setItem("rooms", JSON.stringify(updatedRooms));
                    return updatedRooms;
                };

                setFilteredRooms(updateRoomState);
                setRooms(updateRoomState);
            });

            socket.on("message", (username, message, replyObj, chatname) => {
                if (chatname && username && message) {
                    const updateRoomState = prevRooms => {
                        const updatedRooms = prevRooms.map(room => {
                            if (room.chatname === chatname) {
                                return {
                                    ...room,
                                    messageText: message,
                                    sendByUsername: username,
                                    image: {imageName: ""},
                                    voice: "",
                                    file: {fileName: ""},
                                    video: {videoName: ""},
                                    date: new Date().toISOString(),
                                };
                            }
                            return room;
                        });
                        localStorage.setItem("rooms", JSON.stringify(updatedRooms));
                        return updatedRooms;
                    };
                    setFilteredRooms(updateRoomState);
                    setRooms(updateRoomState);
                }
            })

            socket.on('receiveImage', (username, image, imageName, replyObj, cname) => {
                if (cname && username && image) {
                    const updateRoomState = prevRooms => {
                        const updatedRooms = prevRooms.map(room => {
                            if (room.chatname === cname) {
                                return {
                                    ...room,
                                    messageText: "",
                                    image: {imageName},
                                    sendByUsername: username,
                                    voice: "",
                                    file: {fileName: ""},
                                    video: {videoName: ""},
                                    date: new Date().toISOString(),
                                };
                            }
                            return room;
                        });
                        localStorage.setItem("rooms", JSON.stringify(updatedRooms));
                        return updatedRooms;
                    };
                    setFilteredRooms(updateRoomState);
                    setRooms(updateRoomState);
                }
            });
            socket.on("roomDeleted", (message, cname) => {
                const updateRoomState = prevRooms => {
                    const updatedRooms = prevRooms.filter(room => room.chatname !== cname);
                    localStorage.setItem("rooms", JSON.stringify(updatedRooms));
                    return updatedRooms;
                };
                setFilteredRooms(updateRoomState);
                setRooms(updateRoomState);
                if (isBigDevice && currentRoom === cname) {
                    setDisplay("DefaultPage");
                    setCurrentRoom('');
                }
            });

            socket.on("kicked", (username, userAdmin, cname) => {
                if (username === userName) {
                    if(isBigDevice && currentRoom === cname){
                        setDisplay("DefaultPage");
                        setCurrentRoom('');
                    }
                    const updateRoomState = prevRooms => {
                        const updatedRooms = prevRooms.filter(room => room.chatname !== cname);
                        localStorage.setItem("rooms", JSON.stringify(updatedRooms));
                        return updatedRooms;
                    };
                    setFilteredRooms(updateRoomState);
                    setRooms(updateRoomState);
                }
            });

            socket.on("banned", (username, type, userAdmin, cname) => {
                if (username === userName){
                    if(isBigDevice && currentRoom === cname){
                        setDisplay("DefaultPage");
                        setCurrentRoom('');
                    }
                    const updateRoomState = prevRooms => {
                        const updatedRooms = prevRooms.filter(room => room.chatname !== cname);
                        localStorage.setItem("rooms", JSON.stringify(updatedRooms));
                        return updatedRooms;
                    };
                    setFilteredRooms(updateRoomState);
                    setRooms(updateRoomState);
                }
            });

            socket.on("chatProfileUpdate", (oldName, newName, profilePicture, message) => {
                const updateRoomState = prevRooms => {
                    const updatedRooms = prevRooms.map(room => {
                        if (room.chatname === oldName) {
                            return {
                                ...room,
                                chatname: newName,
                                profilePicture: profilePicture || room.profilePicture,
                                messageText: message,
                            };
                        }
                        return room;
                    });
                    localStorage.setItem("rooms", JSON.stringify(updatedRooms));
                    return updatedRooms;
                };
                setFilteredRooms(updateRoomState);
                setRooms(updateRoomState);

                if (isBigDevice && currentRoom === oldName) {
                    setCurrentRoom(newName);
                }
            });

            socket.on('receive-voice', (username, audioData, replyObj, cname) => {
                if (cname && username && audioData) {
                    const updateRoomState = prevRooms => {
                        const updatedRooms = prevRooms.map(room => {
                            if (room.chatname === cname) {
                                return {
                                    ...room,
                                    messageText: "",
                                    voice: "voice",
                                    sendByUsername: username,
                                    image: {imageName: ""},
                                    file: {fileName: ""},
                                    video: {videoName: ""},
                                    date: new Date().toISOString(),
                                };
                            }
                            return room;
                        });
                        localStorage.setItem("rooms", JSON.stringify(updatedRooms));
                        return updatedRooms;
                    };
                    setFilteredRooms(updateRoomState);
                    setRooms(updateRoomState);
                }
            });

            socket.on('receive-file', (username, fileUrl, fileName, replyObj, cname) => {
                if (cname && username && fileUrl) {
                    const updateRoomState = prevRooms => {
                        const updatedRooms = prevRooms.map(room => {
                            if (room.chatname === cname) {
                                return {
                                    ...room,
                                    messageText: "",
                                    file: {fileUrl, fileName},
                                    sendByUsername: username,
                                    image: {imageName: ""},
                                    voice: "",
                                    video: {videoName: ""},
                                    date: new Date().toISOString(),
                                };
                            }
                            return room;
                        });
                        localStorage.setItem("rooms", JSON.stringify(updatedRooms));
                        return updatedRooms;
                    };
                    setFilteredRooms(updateRoomState);
                    setRooms(updateRoomState);
                }
            });

            socket.on('receive-video', (username, videoUrl, videoName, replyObj, cname) => {
                if (cname && username && videoUrl) {
                    const updateRoomState = prevRooms => {
                        const updatedRooms = prevRooms.map(room => {
                            if (room.chatname === cname) {
                                return {
                                    ...room,
                                    messageText: "",
                                    video: {videoUrl, videoName},
                                    sendByUsername: username,
                                    image: {imageName: ""},
                                    voice: "",
                                    file: {fileName: ""},
                                    date: new Date().toISOString(),
                                };
                            }
                            return room;
                        });
                        localStorage.setItem("rooms", JSON.stringify(updatedRooms));
                        return updatedRooms;
                    };
                    setFilteredRooms(updateRoomState);
                    setRooms(updateRoomState);
                }
            });

        }
    }, [userName, rooms]);

    return (
        <>
        <Options page={"home"} />
        <div className="flex flex-col lg:flex-row w-full lg:pl-10">
            <div className='px-4 lg:w-[30%] w-full lg:h-screen h-[90vh] overflow-y-auto relative flex flex-col items-center'>
                <div className='flex justify-between items-center mt-5 w-full'>
                    <h1 className='text-3xl font-semibold text-[#504F50]'>Convora</h1>
                    <IoChatbubbleEllipsesOutline className='text-[#504F50] h-8 w-8' />
                </div>
                <div className='relative mt-6 w-full'>
                    <input type="text" placeholder='Join a Convo...' value={chatname} onChange={handleSearchInput} className='bg-[#1F1F1F] rounded-2xl px-2 py-2 w-full text-[#919191] placeholder:text-[#504F50] font-semibold' />
                    <Link href={chatname === "" ? "" : `/join/${encodeURIComponent(chatname)}`}>
                        <BsSearch className='text-[#504F50] h-6 w-6 absolute right-0 top-2 mx-4 cursor-pointer' />
                    </Link>
                </div>
                <div className="my-4 flex flex-col items-center gap-4 overflow-y-auto w-full max-lg:max-h-[63vh]">
                    {[...filteredRooms].sort((a, b) => new Date(b.date) - new Date(a.date)).map((r, index) => {
                        if (isBigDevice) {
                            return (
                                <div className='w-full cursor-pointer' key={index} onClick={() => {setDisplay("Room"), setCurrentRoom(r.chatname)}}>
                                    <Chat r={r} username={userName} />
                                </div>
                            );
                        } else {
                            return (
                                <Link href={`/chat/${encodeURIComponent(r.chatname)}`} key={index} className='w-full block'>
                                    <Chat r={r} username={userName} />
                                </Link>
                            );
                        }
                    })}
                </div>
            </div>
            {isBigDevice && <div className="lg:w-[70%]">
                {display === "DefaultPage" && <DefaultPage /> }
                {display == "Room" && <ChatPage chatname={currentRoom} setChat={setCurrentRoom} setRooms={setFilteredRooms} isBigDevice={isBigDevice} setDisplay={setDisplay} /> }
                {display == "Details" && <ChatDetailsPage chatname={currentRoom} setRooms={setFilteredRooms} isBigDevice={isBigDevice} setDisplay={setDisplay} /> }
                {display == "Edit" && <ChatEditPage chatname={currentRoom} setRooms={setFilteredRooms} isBigDevice={isBigDevice} setDisplay={setDisplay} /> }
            </div>}
        </div>
        </>
    );
}