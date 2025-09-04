'use client';
import { useState } from "react";
import Image from "next/image"
import Link from "next/link"
import { signupSchema } from '@/lib/Validation/signupSchema';
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { auth } from "@/lib/firebase"; // your firebase.tsx export
import { db } from "@/lib/firebase";   // your firebase.tsx export
import { getDatabase, ref, set } from "firebase/database";
import { redirect } from "next/dist/server/api-utils";
import { useRouter } from "next/navigation";

const SignUp_page = () => {
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [message,setMessage] = useState<string>("");
  const router = useRouter();

  const handleSubmit = (e: any) => {
    e.preventDefault();
    const formData = {
      username: e.target.username.value,
      email: e.target.email.value,
      password: e.target.password.value,
    };

    const result = signupSchema.safeParse(formData);

    if (!result.success) {
      // Extract errors from Zod
      const fieldErrors: { [key: string]: string } = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) fieldErrors[String(err.path[0])] = err.message;
      });
      setErrors(fieldErrors);
    }
    if (result.success) {
  const { username, email, password } = result.data;
  const database = getDatabase();
  createUserWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      const user = userCredential.user;
      set(ref(database, 'users/' + user.uid), {
      username,
      email
    });
      // Store username and email in Firestore
      setDoc(doc(db, "users", user.uid), {
        username,
        email
      });
      setMessage("User created successfully!");
      setTimeout(() => {
        router.push("/Authentication/Login");
      }, 1000);
    })
    .catch((error) => {
      // Handle Firebase errors
      setErrors({ firebase: error.message });
      setMessage("User creation failed.");
    });
} 
  };

  return (<>
    <div className='bar w-screen bg-[#2f374C] h-16 flex flex-row justify-between items-center'>
           <Link href="/"><div className='logo ml-4 text-4xl font-orelega'>Space.</div></Link>
    </div>
    {/* end of bar */}

    {/* page container*/}
    <div className="container min-h-[475px] mt-16 flex items-center justify-center">
      <div className="card container h-[457px] flex flex-row items-center gap-5 xl:justify-start justify-center">
        <div className="form_card ml-28 xl:ml-28">
          <div className="card bg-[#303543] pt-16 pb-18 px-16 rounded-3xl">
            <form onSubmit={handleSubmit} noValidate>
              <div className="Email_part mb-2">
                <label className="text-3xl font-orelega" htmlFor="username">Username :</label><br />
                <input className="pl-5 pr-10 py-2 bg-[#D7E2FF] text-black rounded-3xl" type="text" id="username" name="username" />
                {errors.username && <p className="text-red-500 text-sm">{errors.username}</p>}
              </div>  

              <div className="email_part mb-4">
                <label className="text-3xl font-orelega" htmlFor="email">Email:</label><br />
                <input className="pl-5 pr-10 py-2 bg-[#D7E2FF] text-black rounded-3xl" type="email" id="email" name="email"/>
                {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
              </div>
    
              <div className="Password_part mb-4">
                <label className="text-3xl font-orelega" htmlFor="password">Password:</label><br />
                <input className="pl-5 pr-10 py-2 bg-[#D7E2FF] text-black rounded-3xl" type="password" id="password" name="password" />
                {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
              </div>
              <button className="ml-16 mt-3 bg-[#4E8855] px-8 py-1 rounded-2xl hover:bg-[#39633e] cursor-pointer" type="submit">Sign Up</button>
              <p className="pl-5 pt-4">Already got an Account? <Link href="/Authentication/Login"><span className="text-blue-500 hover:underline cursor-pointer">Login</span></Link></p>
            </form>
            {errors.firebase && <p className="text-red-500 text-sm">{errors.firebase}</p>}
          </div>
        </div>
        <div className="Picture rounded-2xl overflow-hidden hidden xl:block">
          <Image src="/login_image.png" alt="loginImage" width={730} height={600} />
        </div>
      </div>
    </div>
    {message && (
  <div className="absolute top-7 left-[40%] px-14 py-6 bg-[#1a1e29] border-2 border-[#363f58] font font-mozilla">
    <p className="text-green-500">{message}</p>
  </div>
)}
    </>
  )
}

export default SignUp_page
