import Link from 'next/link'
import React from 'react'

const Landing = () => {
  return (
    <div className="Container">
        <div className='bar w-screen bg-[#2f374C] h-16 flex flex-row justify-between items-center'>
            <div className='logo ml-4 text-4xl font-orelega'>Space.</div>
            <div className='login/signup_area flex flex-row gap-4 mr-8'>
               <Link href="/Authentication/Login"> <div className='bg-[#4E8855] px-5 py-1 rounded-lg cursor-pointer'>Login</div></Link>
            </div>
        </div>
        {/* end of bar */}

        <div className='container_content min-h-96 w-screen flex flex-col justify-center items-center gap-4'>
                <div className='mt-36 text-6xl font-orelega text-center'>
                  Welcome to <br /> <span className="block mt-2">Space</span>
                </div>
                <div style={{fontFamily: 'mozillaB'}} className='mt-4'>Your <span className='italic'>space</span>, Your <span className='italic text-orange-400'>place</span>, Your <span className='italic text-yellow-400'>story</span></div>
                <Link href="/Authentication/SignUp"><div className='mt-10 bg-[#3C5FC7] px-14 py-2 rounded-sm font-semibold cursor-pointer'> Create account</div></Link>
        </div>
        {/* end of text section */}
    </div>
  )
}

export default Landing
