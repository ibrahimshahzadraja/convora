"use client"
import React from 'react'
import { FaRegFileLines } from "react-icons/fa6";
import { HiOutlineDownload } from "react-icons/hi";

export default function FileMessage({downloadFile, message, isReply, replyIcon}) {

  function modifyFileName(name){
      if(name.length > 13){
          name = name.slice(0, 13) + "...";
      }
      return name;
  }

  return (
    <div className={`bg-[#0D0D0D] flex items-center justify-between rounded-md ${isReply ? "mr-2" : "m-2"} px-5 py-2 min-w-[250px] relative`}>
        {!isReply && replyIcon()}
        <div className='flex items-center'>
            <FaRegFileLines className='text-gray-300 w-7 h-8 mr-2' />
            <div>
                <p className='text-[#475569] font-semibold'>{isReply ? modifyFileName(message.replyFile.fileName) : modifyFileName(message.file.fileName)}</p>
                <p className='text-[#94A3B8] text-xs'>File</p>
            </div>
        </div>
        <HiOutlineDownload className='text-[#132669] font-bold w-7 h-7 cursor-pointer' onClick={() => downloadFile(isReply ? message.replyFile.fileUrl : message.file.fileUrl, isReply ? message.replyFile.fileName : message.file.fileName)} />
    </div>
  )
}
