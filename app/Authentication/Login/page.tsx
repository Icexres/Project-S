'use client';
import Image from "next/image"
import Link from 'next/link'
import { useState } from "react";
import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";

const Login_page = () => {
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [message, setMessage] = useState<string>("");
  const router = useRouter();

  const handleLogin = (e: any) => {
  e.preventDefault();
  const email = e.target.email.value;
  const password = e.target.password.value;

  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      setMessage("Login successful!");  
      setTimeout(() => {
        router.push("/Homepage"); // Redirect to Homepage
      }, 1000);
    })
    .catch((error) => {
      setErrors({ firebase: error.message });
      setMessage("Login unsuccessful.");
    });
  };
  return (<>
  
     <div className='bar w-screen bg-[#2f374C] h-16 flex flex-row justify-between items-center'>
           <Link href="/"><div className='logo ml-4 text-4xl font-orelega'>Space.</div></Link>
    </div>
    {/* end of bar */}

    {/* page container*/}
    <div className="container min-h-[475px] mt-9 flex items-center justify-center">
      <div className="card container h-[457px] flex flex-row items-center gap-5 xl:justify-start justify-center">
        <div className="form_card ml-28 xl:ml-28">
          <div className="card bg-[#303543] pt-16 pb-18 px-16 rounded-3xl">
            <form onSubmit={handleLogin} noValidate>
              <div className="Email_part mb-2">
                <label className="text-3xl font-orelega" htmlFor="email">Email :</label><br />
                <input className="pl-5 pr-10 py-2 bg-[#D7E2FF] text-black rounded-3xl" type="email" id="email" name="email" />
              </div>  
              <div className="Password_part mb-4">
                <label className="text-3xl font-orelega" htmlFor="password">Password:</label><br />
                <input className="pl-5 pr-10 py-2 bg-[#D7E2FF] text-black rounded-3xl" type="password" id="password" name="password" />
                <p className="text-xs mt-2 text-blue-500 hover:underline cursor-pointer">Forgot password</p>
              </div>
              <button className="ml-20 bg-[#4E8855] px-8 py-1 rounded-2xl hover:bg-[#39633e] cursor-pointer" type="submit">Login</button>
              <div className="acc_create_container mt-6 border-blue-600 bg-[#4C5367] border-2 rounded-xl ">
                <Link href="/Authentication/SignUp"><div className="text-md px-12 py-1">Create a new account</div></Link>
              </div>
            </form>
          </div>
        </div>
        <div className="Picture rounded-2xl overflow-hidden hidden xl:block">
          <Image src="/login_image.png" alt="loginImage" width={640} height={600} />
        </div>
      </div>
      {message && (
        <div className="absolute top-7 left-[40%] px-14 py-6 bg-[#1a1e29] border-2 border-[#363f58] font font-mozilla">
          <p className={message === "Login successful!" ? "text-green-500" : "text-red-500"}>{message}</p>
          
        </div>
      )}  
    </div>
    </>
  )
}

export default Login_page
