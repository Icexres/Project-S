"use client";
import React, { useEffect, useState } from "react";
import { IoSearchOutline, IoShareOutline } from "react-icons/io5";
import { FaHeart } from "react-icons/fa";
import { FaRegCommentAlt } from "react-icons/fa";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import  useAuth  from "@/lib/useAuth";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/firebase";
import { getDatabase, ref, get, onValue, update, remove } from "firebase/database";
import ProtectedRoute from "@/lib/ProtectedRoute";

interface Post {
  id: string;
  createdAt?: number;
  username?: string;
  content?: string;
  [key: string]: any;
}

const Homepage = () => {
  const { user, loading } = useAuth();
  const [username, setUsername] = useState("");
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);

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

  useEffect(() => {
  const database = getDatabase();
  const postsRef = ref(database, "posts");
  onValue(postsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
            const postsArr: Post[] = Object.entries(data).map(([id, post]) => {
              const { id: _id, ...rest } = post as Post;
              return { id, ...rest };
            });
            // Sort by most recent (descending createdAt)
            postsArr.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
            setPosts(postsArr);
    } else {
      setPosts([]);
    }
  });
}, []);
  
const handleLogout = () => {
  signOut(auth).then(() => {
    router.push("/Authentication/Login"); // Redirect to login after logout
  });
};
const handleLike = (postId: string, liked: boolean) => {
  const database = getDatabase();
  const postLikesRef = ref(database, `posts/${postId}/likes/${user?.uid}`);
  // If already liked, remove like; else, add like
  if (liked) {
    remove(postLikesRef);
  } else {
    update(postLikesRef, { liked: true });
  }
};
  return (
    <>
    <ProtectedRoute>
      <div className="bar w-full border-b-2
       border-b-[#283042] h-12 pt-2 flex flex-row justify-center">
        <Link href="/">
          <div className="logo ml-4 text-2xl font-orelega">Space.</div>
        </Link>
      </div>
      <div className="container flex h-screen">
        {/*posts*/}
        <div className="content w-full">
          {/*Searchbar*/}
          <div className="w-full flex justify-center items-center my-6">
            <div className="searchbox flex items-center gap-3 border rounded-full px-4 py-1 bg-[#23283a] shadow-lg w-fit">
              <div className="text-white font-semibold text-2xl"><IoSearchOutline /></div>
              <input type="text" placeholder="Search..." className="bg-[#23283a] text-white rounded-lg px-4 py-2 outline-none" />
            </div>
          </div>
          <div className="Navbar-part flex flex-row bg-[#4a557e]">
            <div className="explore text-white font-orelega text-2xl ml-4 mt-4 mb-2 mr-6 cursor-pointer border-b-4 border-b-white pb-1">Explore</div>
            <div className="following text-white font-orelega text-2xl mt-4 mb-2 mr-6 cursor-pointer hover:border-b-4 hover:border-b-white pb-1">Messages</div>
            <div className="news text-white font-orelega text-2xl mt-4 mb-2 mr-6 cursor-pointer hover:border-b-4 hover:border-b-white pb-1">News</div>
          </div>

            {/*posts for users */}
            <div className="posts-container container mx-auto px-8 py-6">
  <div className="max-w-3xl mx-auto">
    {posts && posts.length > 0 ? (
      posts.map(post => (
        <div key={post.id} className="bg-black shadow-lg border-b-[1px] border-b-[#505f85a9] pt-4 mb-6">
          {/* Header: Avatar + User Info */}
          <div className="flex items-center gap-4 mb-2 pl-3">
            <div className="w-[50px] h-[50px] rounded-full border-4 border-[#283042] overflow-hidden flex items-center justify-center bg-white">
              <Image src="/try.png" alt="Profile Picture" width={100} height={100} className="object-cover w-full h-full" />
            </div>
            <div className="flex flex-row items-center gap-2">
              <span className="font-semibold text-white text-lg">{post.username || "Unknown"}</span>
              <span className="text-sm text-gray-400">
                | {new Date(post.createdAt ?? 0).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
              </span>
            </div>
          </div>
          {/* Post Content */}
          <div className="text-white text-sm leading-relaxed ml-16 mb-4">
            {(post.content ?? "").split('\n').map((line: string, idx: number) => (
              <React.Fragment key={idx}>
                {line}
                <br />
              </React.Fragment>
            ))}
          </div>
          {/* Post Bar (Like, Share, Comment) */}
          <div className="post-bar py-2 flex justify-between items-center px-6">
            <div className="flex items-center">
              <div
                className={`text-xl cursor-pointer ${post.likes && user?.uid && post.likes[user.uid] ? "text-red-500" : ""}`}
                onClick={() => handleLike(post.id, post.likes && user?.uid && post.likes[user.uid])}
              >
                <FaHeart />
              </div>
              <span className="ml-2 text-white text-sm">
                {Object.keys(post.likes || {}).length}
              </span>
            </div>
            <div className="text-2xl">
              <IoShareOutline />
            </div>
            <div className="text-2xl">
              <FaRegCommentAlt />
            </div>
          </div>
        </div>
      ))
    ) : (
      <div className="text-gray-400 text-center">No posts to display.</div>
    )}
  </div>
</div>

          </div>
        
        
        {/* Profile and other info */}
        <div className="user-panel w-1/3 bg-[#0d0f1470] border-b-1 border-b-[#283042] h-full">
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
          <div className="footer text-gray-400 flex gap-1.5 text-xs justify-center mt-3">
            <div>About</div>
            <div>Blog</div>
            <div>Jobs</div>
            <div>Location</div>
            <div>Terms</div>
        </div>
            <div className="text-sm text-center py-4">
              &copy; {new Date().getFullYear()} Space. All rights reserved.
            </div>
        </div>
      </div>
      </ProtectedRoute>
    </>
  );
};

export default Homepage;
