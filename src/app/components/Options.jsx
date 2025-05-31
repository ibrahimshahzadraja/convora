"use effect"
import React, {useState, useEffect} from 'react'
import { IoChatbubbleEllipses } from "react-icons/io5";
import { FaPlus } from "react-icons/fa6";
import { FaCircleUser } from "react-icons/fa6";
import Link from 'next/link';

export default function Options({page}) {
    
  return (
    <div className="lg:h-[200px] lg:top-1/2 lg:-translate-y-1/2 max-lg:bottom-3 max-lg:w-full fixed z-50">
        <div className="bg-[#252525] lg:flex-col lg:h-full lg:gap-4 max-lg:h-14 max-lg:max-w-[400px] max-lg:w-[85%] rounded-3xl flex mx-auto justify-around items-center px-2">
            <Link href={'/'}>
                <IoChatbubbleEllipses className={`h-8 w-8 cursor-pointer ${page == "home" ? 'text-[#7C01F6]' : 'text-[#4D4C4E]'}`} />
            </Link>
            <Link href={'/create-room'}>
                <FaPlus className={`h-8 w-8 cursor-pointer ${page == "create-room" ? 'text-[#7C01F6]' : 'text-[#4D4C4E]'}`} />
            </Link>
            <Link href={'/profile'}>
                <FaCircleUser className={`h-8 w-8 cursor-pointer ${page == "profile" ? 'text-[#7C01F6]' : 'text-[#4D4C4E]'}`} />
            </Link>
        </div>
    </div>
  )
}
