import React from 'react'
import { FaImage } from "react-icons/fa6";
import { FaFileAlt } from "react-icons/fa";
import { IoVideocam } from "react-icons/io5";
import { AiFillAudio } from "react-icons/ai";

function Chat({r, username}) {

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

  return (
    <div className='h-20 bg-[#1F1F1F] px-1 py-2 w-full rounded-3xl border-[1px] border-[#3b3b3b] flex items-center mx-auto'>
        <img src={r.profilePicture} alt="image" className='h-16 w-16 rounded-full ml-2' />
        <div className='ml-3'>
            <p className='text-[#C8C8C8] font-medium text-sm'>{r.chatname}</p>
            <div className='flex items-center'>
                <span className='text-[#4A494C] text-sm font-medium'>{r.sendByUsername === username ? "You" : r.sendByUsername}{r.sendByUsername ? ":" : ""}</span>
                <span className='text-white text-sm mx-2'>
                    {modifyMessageBody(r.messageText, false)}
                    {r.image?.imageName ? <div className="flex items-center gap-1"><FaImage />{modifyMessageBody(r.image.imageName, true)}</div> : ""}
                    {r.video?.videoName ? <div className="flex items-center gap-1"><IoVideocam />{modifyMessageBody(r.video.videoName, true)}</div> : ""}
                    {r.voice ? <div className="flex items-center gap-1"><AiFillAudio /></div> : ""}
                    {r.file?.fileName ? <div className="flex items-center gap-1"><FaFileAlt />{modifyMessageBody(r.file.fileName, true)}</div> : ""}
                </span>
            </div>
        </div>
    </div>
  )
}

export default Chat