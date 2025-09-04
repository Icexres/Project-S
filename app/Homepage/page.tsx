"use client";
import React, { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import  useAuth  from "@/lib/useAuth";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/firebase";
import { getDatabase, ref, get } from "firebase/database";
import ProtectedRoute from "@/lib/ProtectedRoute";

const Homepage = () => {
  const { user, loading } = useAuth();
  const [username, setUsername] = useState("");
  const router = useRouter();

  useEffect(() => {
    // if (!loading && !user) {
    //   router.push("/Authentication/Login");
    // }
    if (user) {
    const fetchUsername = async () => {
      const database = getDatabase();
      const userRef = ref(database, 'users/' + user.uid);
      const snapshot = await get(userRef);
      if (snapshot.exists()) {
        setUsername(snapshot.val().username);
      }
    };
    fetchUsername();
  }
  }, [user, loading, router]);
  
const handleLogout = () => {
  signOut(auth).then(() => {
    router.push("/Authentication/Login"); // Redirect to login after logout
  });
};
  return (
    <>
    <ProtectedRoute>
      <div className="bar w-full border-b-1 border-b-[#283042] h-12 pt-2 flex flex-row justify-center">
        <Link href="/">
          <div className="logo ml-4 text-2xl font-orelega">Space.</div>
        </Link>
      </div>
      <div className="container flex h-screen">
        {/*posts*/}
        <div className="content w-full">
          <div>Content</div>
        </div>
        
        
        {/* Profile and other info */}
        <div className="user-panel w-1/3 bg-[#1d212c] border-b-1 border-b-[#283042] h-full">
          <div className="profile-card flex flex-row justify-between items-center mt-4 ml-2 pl-4 pt-4 pb-4 border-1 rounded-3xl border-[#28304294] ">
            <div className="flex items-center gap-2">{/*pfp and username group*/}
              <div className="border-1 rounded-full overflow-hidden">{/*Pfp section*/}
                <Image src="/globe.svg" alt="Profile Picture" width={45} height={45}/>
              </div>
              {user && (
                <Link href={`/Profile`}>
                  <div className="text-white ml-1.5 font-orelega text-2xl tracking-wider">{username}</div>
                </Link>
              )}
            </div>
            <div className="button-container pl-2"> {/* Logout button  container*/}
              <button onClick={handleLogout} className="hover:bg-sky-800 hover:underline cursor-pointer border-1 border-blue-900 bg-sky-600 rounded-4xl px-2 py-0.5 mr-2">Logout</button>
            </div>
          </div>
        </div>
      </div>
      </ProtectedRoute>
    </>
  );
};

export default Homepage;
