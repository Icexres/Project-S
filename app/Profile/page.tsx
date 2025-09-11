"use client"
import Image from 'next/image';
import React, { useEffect,useState } from 'react';
import { useRouter } from "next/navigation";
import  useAuth  from "@/lib/useAuth";
import { CiCirclePlus } from "react-icons/ci";
import { FaHeart } from "react-icons/fa";
import { IoShare, IoShareOutline } from "react-icons/io5";
import { FaRegCommentAlt } from "react-icons/fa";
import ProtectedRoute from '@/lib/ProtectedRoute';
import { getDatabase, ref, push, onValue, remove, update } from "firebase/database";
import Link from 'next/link';

const Profile = () => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [showForm,setShowForm]= useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
  if (user) {
    const database = getDatabase();
    const userRef = ref(database, "users/" + user.uid);
    onValue(userRef, (snapshot) => {
      const data = snapshot.val();
      if (data && data.username) {
        setUsername(data.username);
      }
      if (data && data.email) {
        setEmail(data.email);
      }
    });
  }
}, [user]);
  
  type Post = {
    id: string;
    content: string;
    userId?: string;
    email?: string;
    username?: string; 
    createdAt?: number;
    [key: string]: any;
  };
  const [posts, setPosts] = useState<Post[]>([]);

  const handlePostSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const database = getDatabase();
  const content = (e.currentTarget.content as HTMLTextAreaElement).value; //id=content for textarea
  e.currentTarget.reset();
  // Save post with user info
  push(ref(database, "posts"), {
    content,
    userId: user?.uid,
    email: user?.email,
    username,
    createdAt: Date.now()
  }).then(() => {
    setShowForm(false);
    // Optionally, fetch posts again here
  });
};
  useEffect(() => {
    if (!loading && !user) {
      router.push("/Authentication/Login");
    }
  }, [user, loading, router]);

useEffect(() => {
  const database = getDatabase();
  const postsRef = ref(database, "posts");
  onValue(postsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      // Convert object to array
      setPosts(
        Object.entries(data).map(([id, post]) => { //if data is there it maps an array of id and post
          const typedPost = post as any;
          if (typeof typedPost === 'object' && typedPost !== null) {
            return { id, ...typedPost, content: String(typedPost.content ?? "") };
          } else {
            return { id, content: String(typedPost ?? "") };
          }
        })
      );
    } else {
      setPosts([]);
    }
  });
}, []);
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
  <div className="flex">
    {/* Fixed Left Sidebar (Navbar) */}
    <div className="fixed left-0 top-0 h-screen w-64 bg-[#13161d] p-6 flex flex-col">
      {/* Navigation content */}
      <div className="text-white text-xl font-semibold mb-8">Dashboard</div>
      <nav>
        <ul className="space-y-6">
          <li className="text-white hover:text-sky-400 cursor-pointer transition-colors"><Link href="/Homepage">Home</Link></li>
          <li className="text-white hover:text-sky-400 cursor-pointer transition-colors"><Link href="/Profile">Profile</Link></li>
          <li className="text-white hover:text-sky-400 cursor-pointer transition-colors">Messages</li>
          <li className="text-white hover:text-sky-400 cursor-pointer transition-colors">Settings</li>
        </ul>
      </nav>
    </div>

    {/* Main Content Area with proper margin for fixed navbar */}
    <div className="flex-1 ml-64 min-h-screen">
      {/* Profile Section */}
      <div className="profile-container border-b-2 border-b-[#283042] py-8">
        <div className="info-section container mx-auto flex items-center justify-center gap-16 px-8">
          <div className="w-[200px] h-[200px] rounded-full border-4 border-[#283042] overflow-hidden flex items-center justify-center bg-white">
            <Image src="/try.png" alt="Profile Picture" width={300} height={300} className="object-cover w-full h-full" />
          </div>
          <div className="userinfo-container">
            <div className="flex flex-row items-center gap-4">
              <div className="font-bold text-4xl">{username}</div>
              <div className="group rounded-full bg-black cursor-pointer transition-all duration-200 hover:bg-white" onClick={() => setShowForm(true)}>
                <CiCirclePlus className="w-10 h-10 text-white group-hover:text-black transition-all duration-200" />
              </div>
              <div className="bg-sky-600 px-3 py-1 rounded-full">Edit profile</div>
            </div>
            <div className="text-gray-600">{email}</div>
            <div className="bio max-w-md break-words text-sm pt-5">
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Ea, unde repellat? Praesentium placeat illum laboriosam atque delectus commodi sed hic, similique reprehenderit explicabo, voluptas neque sequi natus debitis? Sapiente, dolor.
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Bar (Posts, Liked, Saved) */}
      <div className="bar-section flex flex-row mt-6 gap-2 bg-[#283042] mx-auto py-1 px-2 rounded-full w-fit">
        <div className="cursor-pointer px-8 py-2 rounded-full transition-all duration-200 hover:bg-[#5c6b8d] hover:text-white">
          Posts
        </div>
        <div className="cursor-pointer px-8 py-2 rounded-full transition-all duration-200 hover:bg-[#5c6b8d] hover:text-white">
          Liked
        </div>
        <div className="cursor-pointer px-8 py-2 rounded-full transition-all duration-200 hover:bg-[#5c6b8d] hover:text-white">
          Saved
        </div>
      </div>

      {/* Posts Container */}
      <div className="posts-container container mx-auto px-8 py-6">
        <div className="max-w-3xl mx-auto">
          {posts
            .filter(post => post.userId === user?.uid) // Only show current user's posts
            .map(post => (
              <div key={post.id} className="bg-black shadow-lg border-b-[1px] border-b-[#505f85a9] pt-4">
                
                {/* Header: Avatar + User Info */}
                <div className="flex items-center gap-4 mb-2 pl-3">
                  <div className="w-[50px] h-[50px] rounded-full border-4 border-[#283042] overflow-hidden flex items-center justify-center bg-white">
                    <Image src="/try.png" alt="Profile Picture" width={100} height={100} className="object-cover w-full h-full" />
                  </div>

                  <div className="flex flex-row items-center gap-2">
                    <span className="font-semibold text-white text-lg">{username}</span>
                    <span className="text-sm text-gray-400">
                      | {new Date(post.createdAt ?? 0).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                    </span>
                  </div>
                </div>

                {/* Post Content */}
                <div className="text-white text-sm leading-relaxed ml-16 mb-4">
                  {post.content.split('\n').map((line, idx) => (
                    <React.Fragment key={idx}>
                      {line}
                      <br />
                    </React.Fragment>
                  ))}
                </div>

                {/* Post Bar (Like, Share, Comment) */}
                <div className="post-bar py-2 flex justify-between items-center px-6">
                  <div className="flex items-center">
                    <div className={`text-xl cursor-pointer ${post.likes && user?.uid && post.likes[user.uid] ? "text-red-500" : ""}`}
                      onClick={() => handleLike(post.id, post.likes && user?.uid && post.likes[user.uid])}>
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
            ))}
        </div>
      </div>
    </div>
  </div>

  {/* Post Form Modal */}
  {showForm && (
    <div className="fixed top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-[#13161d] p-9 rounded-xl shadow-lg z-50 w-[600px]">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <div className="w-[50px] h-[50px] rounded-full border-4 border-[#283042] overflow-hidden flex items-center justify-center bg-white">
            <Image src="/try.png" alt="Profile Picture" width={100} height={100} className="object-cover w-full h-full" />
          </div>
          <div className="text-white font-semibold text-xl">Create a Post</div>
        </div>
        {/* Close button */}
        <button className="text-white font-bold text-2xl" onClick={() => setShowForm(false)}>
          &times;
        </button>
      </div>

      {/* Post Form */}
      <form onSubmit={handlePostSubmit}>
        <div className="mb-4">
          <textarea
            id="content" name="content" placeholder="Enter post content"
            className="block w-full h-32 p-2 rounded-lg bg-[#1a1f27] text-white focus:outline-none"
            required
          />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="cursor-pointer bg-sky-700 text-white px-6 py-2 rounded-lg hover:bg-sky-500 transition-colors">
            Post
          </button>
        </div>
      </form>
    </div>
  )}
</ProtectedRoute>

    </>
  );
};

export default Profile;