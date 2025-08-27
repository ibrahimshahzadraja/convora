"use client"
import React from 'react'

const Popup = ({message}) => {
  return (
    <div className='w-full h-full fixed top-0 left-0 bg-black/30 z-50 flex items-center justify-center'>
        <div className='bg-[#202020] p-6 rounded-md flex flex-col gap-4'>
            <p>{message}</p>
            <div className='flex gap-4 justify-end'>
                <button className='bg-red-600 px-4 py-2 rounded-md hover:bg-red-700 transition'>Delete</button>
                <button className='bg-gray-600 px-4 py-2 rounded-md hover:bg-gray-700 transition'>Cancel</button>
            </div>
        </div>
    </div>
  )
}

export default Popup
