import React from 'react'

function page() {
  return (
    <div className='flex flex-col items-center justify-center h-screen bg-[#121111]'>
        <img src="/logo.jpg" alt="Convora Logo" className='w-24 h-24' />
        <h1 className='text-3xl text-[#504F50] font-medium my-2'>Convora</h1>
        <h1 className='text-3xl text-[#cccccc] font-medium my-2'>Chat with friends anytime!</h1>
    </div>
  )
}

export default page