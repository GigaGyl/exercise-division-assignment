"use client";
import { useState, useEffect, useRef } from 'react';
import { getPosts, savePost, deletePost, registerUser, loginUser, getUsers, toggleLike, toggleFollow, saveComment, deleteComment} from '@/lib/store';

const formatTimeAgo = (dateString) => {
  const now = new Date();
  const past = new Date(dateString);
  const diffInSeconds = Math.floor((now - past) / 1000);
  if (diffInSeconds < 60) return 'just now';
  const minutes = Math.floor(diffInSeconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState("");
  const [viewingUser, setViewingUser] = useState(null); 
  const [selectedImg, setSelectedImg] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    refreshData();
    const savedUser = localStorage.getItem('exercise_user');
    if (savedUser) {
      setUsername(savedUser);
      setIsLoggedIn(true);
    }
  }, []);

  const refreshData = () => {
    setPosts(getPosts());
    setUsers(getUsers());
  };

  const getUserKarma = (targetUsername) => {
    return posts
      .filter(p => p.username === targetUsername)
      .reduce((acc, post) => acc + (post.likes?.length || 0), 0);
  };

  const navigateToProfile = (name) => {
    setViewingUser(name);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHome = () => {
    setViewingUser(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuth = (e) => {
    e.preventDefault();
    setError(""); 
    const result = isRegistering ? registerUser(username) : loginUser(username);
    if (result?.error) return setError(result.error);
    localStorage.setItem('exercise_user', result.user.username);
    setIsLoggedIn(true);
    refreshData();
  };

  const handleLogout = () => {
    localStorage.removeItem('exercise_user');
    setIsLoggedIn(false);
    setUsername("");
    setViewingUser(null);
  };

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!content.trim() && !image) return;
    savePost(content, username, image);
    setContent("");
    setImage(null);
    refreshData();
  };

  const currentUserData = users.find(u => u.username === username);

  return (
    <div className="min-h-screen bg-[#DAE0E6] text-[#1A1A1B] font-sans">
      {selectedImg && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out" onClick={() => setSelectedImg(null)}>
          <img src={selectedImg} className="max-w-full max-h-full rounded shadow-2xl" alt="Preview" />
        </div>
      )}

      <header className="sticky top-0 z-50 bg-white border-b border-[#EDEFF1] h-12 flex items-center px-5 justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={navigateHome}>
          <div className="w-8 h-8 bg-[#FF4500] flex items-center justify-center text-white font-bold text-xl">r/EXERCISE</div>
        </div>
        
        {isLoggedIn ? (
          <button onClick={handleLogout} className="text-[#0079D3] font-bold text-sm px-4 py-1.5 rounded-full border border-[#0079D3]">Log Out</button>
        ) : (
          <div className="flex gap-2">
             <button onClick={() => setIsRegistering(false)} className="text-[#0079D3] font-bold text-sm px-4">Log In</button>
             <button onClick={() => setIsRegistering(true)} className="bg-[#0079D3] text-white font-bold text-sm px-4 py-1.5 rounded-full">Sign Up</button>
          </div>
        )}
      </header>

      <div className="max-w-[1040px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_312px] gap-6 p-5">
        <main className="space-y-4">
          {!isLoggedIn ? (
            <AuthCard {...{isRegistering, setIsRegistering, username, setUsername, handleAuth, error}} />
          ) : (
            <>
              {viewingUser ? (
                <div className="space-y-4 animate-in fade-in duration-300">
                  <div className="bg-white border border-[#CCCCCC] rounded-md p-4">
                    <button onClick={navigateHome} className="text-[#0079D3] font-bold text-xs uppercase hover:underline mb-4">← Back to Home</button>
                    <ProfileHeader user={users.find(u => u.username === viewingUser)} karma={getUserKarma(viewingUser)} isOwnProfile={viewingUser === username} onFollow={() => { toggleFollow(username, viewingUser); refreshData(); }} isFollowing={currentUserData?.following?.includes(viewingUser)} />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-gray-500 uppercase px-2">Posts by u/{viewingUser}</h3>
                    {posts.filter(p => p.username === viewingUser).map((post) => (
                      <PostCard key={post.id} post={post} currentUsername={username} onLike={(dir) => { toggleLike(post.id, username, dir); refreshData(); }} onDelete={() => { deletePost(post.id); refreshData(); }} onUserClick={navigateToProfile} onRefresh={refreshData} onImgClick={setSelectedImg} />
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <PostEditor {...{content, setContent, onSubmit: handleCreatePost, image, setImage, fileInputRef}} />
                  <div className="space-y-3">
                    {posts.map((post) => (
                      <PostCard key={post.id} post={post} currentUsername={username} onLike={(dir) => { toggleLike(post.id, username, dir); refreshData(); }} onDelete={() => { deletePost(post.id); refreshData(); }} onUserClick={navigateToProfile} onRefresh={refreshData} onImgClick={setSelectedImg} />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </main>

        {isLoggedIn && (
          <aside className="hidden lg:block space-y-4">
            <ProfileCard user={currentUserData} karma={getUserKarma(username)} onSelfClick={() => navigateToProfile(username)} />
            <SearchCard {...{users, currentUser: username, searchQuery, setSearchQuery, onFollow: (u) => { toggleFollow(username, u); refreshData(); }, following: currentUserData?.following || [], onUserClick: navigateToProfile}} />
          </aside>
        )}
      </div>
    </div>
  );
}

function PostCard({ post, currentUsername, onLike, onDelete, onUserClick, onRefresh, onImgClick }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const isLiked = post.likes?.includes(currentUsername);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    saveComment(post.id, currentUsername, commentText);
    setCommentText("");
    onRefresh();
  };

  const handleDeleteComment = (commentId) => {
    deleteComment(post.id, commentId);
    onRefresh();
  };

  return (
    <div className="bg-white border border-[#CCCCCC] hover:border-[#898989] flex flex-col rounded-md overflow-hidden transition-colors">
      <div className="flex">
        <div className="w-10 bg-[#F8F9FA] flex flex-col items-center py-2 gap-1 border-r border-[#EDEFF1]">
          <button onClick={(e) => {e.stopPropagation(); onLike('up');}} className={`p-1 rounded hover:bg-[#E8E8E8] ${isLiked ? 'text-[#FF4500]' : 'text-gray-500'}`}>▲</button>
          <span className={`text-xs font-bold ${isLiked ? 'text-[#FF4500]' : 'text-[#1A1A1B]'}`}>{post.likes?.length || 0}</span>
          <button onClick={(e) => {e.stopPropagation(); onLike('down');}} className="p-1 rounded hover:bg-[#E8E8E8] text-gray-500 hover:text-[#7193FF]">▼</button>
        </div>
        
        <div className="p-2 flex-1 cursor-pointer" onClick={() => setShowComments(!showComments)}>
          <div className="flex items-center gap-1 text-[12px] mb-2">
            <div className="w-5 h-5 rounded-full bg-[#0079D3]" />
            <span className="font-bold text-[#1A1A1B]">r/ExerciseFeed</span>
            <span className="text-[#787C7E]"> • Posted by </span>
            <span onClick={(e) => {e.stopPropagation(); onUserClick(post.username);}} className="text-[#787C7E] hover:underline cursor-pointer">u/{post.username}</span>
            <span className="text-[#787C7E]"> • {formatTimeAgo(post.createdAt)}</span>
          </div>
          <h3 className="text-lg font-medium text-[#1A1A1B] leading-tight mb-2">{post.content}</h3>
          {post.image && (
            <img src={post.image} onClick={(e) => { e.stopPropagation(); onImgClick(post.image); }} className="rounded border border-[#EDEFF1] w-full max-h-[512px] object-contain bg-black/5 mb-3 cursor-zoom-in hover:brightness-95" alt="Post content" />
          )}
          <div className="flex gap-4 text-[#878A8C] font-bold text-xs">
            <div className="flex items-center gap-1 p-1.5 hover:bg-[#E8E8E8] rounded">💬 {post.comments?.length || 0} Comments</div>
            {currentUsername === post.username && (
              <button onClick={(e) => {e.stopPropagation(); onDelete();}} className="p-1.5 hover:bg-[#FF000010] text-red-500 rounded font-bold">Delete Post</button>
            )}
          </div>
        </div>
      </div>

      {showComments && (
        <div className="border-t border-[#EDEFF1] bg-[#F8F9FA] p-4 space-y-4">
          <form onSubmit={handleCommentSubmit} className="flex gap-2">
            <input type="text" value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="What are your thoughts?" className="flex-1 bg-white border border-[#EDEFF1] rounded px-3 py-1.5 text-sm outline-none focus:border-[#0079D3]" />
            <button className="bg-[#0079D3] text-white px-4 py-1 rounded-full text-xs font-bold disabled:opacity-50" disabled={!commentText.trim()}>Comment</button>
          </form>
          <div className="space-y-4 mt-2">
            {post.comments?.map(comment => (
              <div key={comment.id} className="group/comment flex flex-col gap-1 border-l-2 border-[#EDEFF1] pl-3 relative">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="font-bold text-[#1A1A1B]">u/{comment.username}</span>
                    <span className="text-[#787C7E]">{formatTimeAgo(comment.createdAt)}</span>
                  </div>
                  {/* DELETE COMMENT BUTTON: Only shows for the owner of the comment */}
                  {currentUsername === comment.username && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteComment(comment.id); }} 
                      className="text-[10px] text-gray-400 hover:text-red-500 opacity-0 group-hover/comment:opacity-100 transition-opacity font-bold"
                    >
                      Delete
                    </button>
                  )}
                </div>
                <p className="text-sm text-[#1A1A1B]">{comment.text}</p>
              </div>
            )) || <p className="text-xs text-gray-400 italic">No comments yet.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

// --- REMAINING COMPONENTS (ProfileCard, ProfileHeader, AuthCard, etc.) STAY THE SAME ---
function ProfileCard({ user, karma, onSelfClick }) {
  return (
    <div className="bg-white border border-[#CCCCCC] rounded-md overflow-hidden">
      <div className="h-9 bg-[#0079D3]" />
      <div className="p-3 text-center -mt-6">
        <div className="w-14 h-14 mx-auto rounded-md border-4 border-white shadow-sm mb-2" style={{ backgroundColor: user?.avatarColor }} />
        <h3 onClick={onSelfClick} className="font-bold text-sm cursor-pointer hover:underline">u/{user?.username}</h3>
        <p className="text-[12px] text-gray-500 mb-4 tracking-tight uppercase font-bold">New EXERCISER • {karma} Karma</p>
        <button onClick={onSelfClick} className="w-full bg-[#0079D3] text-white font-bold py-1.5 rounded-full text-sm">My Profile</button>
      </div>
    </div>
  );
}

function ProfileHeader({ user, karma, isOwnProfile, onFollow, isFollowing }) {
  return (
    <div className="flex items-center gap-4 py-4 border-b border-[#EDEFF1]">
      <div className="w-20 h-20 rounded-md shadow-inner" style={{ backgroundColor: user?.avatarColor }} />
      <div className="flex-1">
        <h2 className="text-2xl font-bold tracking-tight">u/{user?.username}</h2>
        <p className="text-[#FF4500] text-xs font-bold uppercase tracking-tight">{karma} Post Karma</p>
      </div>
      {!isOwnProfile && (
        <button onClick={onFollow} className="bg-[#0079D3] text-white px-8 py-1.5 rounded-full font-bold text-sm">
          {isFollowing ? 'Joined' : 'Join Community'}
        </button>
      )}
    </div>
  );
}

function AuthCard({ isRegistering, setIsRegistering, username, setUsername, handleAuth, error }) {
  return (
    <div className="bg-white border border-[#CCCCCC] rounded-md p-10 max-w-md mx-auto">
      <h2 className="text-lg font-medium mb-6">{isRegistering ? "Sign Up" : "Log In"}</h2>
      <form onSubmit={handleAuth} className="flex flex-col gap-3">
        {error && <p className="text-[#FF0000] text-xs font-bold">{error}</p>}
        <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="USERNAME" className="p-3 bg-[#F6F7F8] border border-[#EDEFF1] rounded-md outline-none focus:bg-white text-xs font-bold uppercase tracking-wider" />
        <button className="bg-[#0079D3] text-white font-bold py-2.5 rounded-full text-sm uppercase tracking-wider">{isRegistering ? "Continue" : "Log In"}</button>
        <p className="text-xs mt-2 text-gray-500">{isRegistering ? "Already an EXERCISER?" : "New to EXERCISE?"} <span onClick={() => setIsRegistering(!isRegistering)} className="text-[#0079D3] font-bold cursor-pointer ml-1 underline uppercase">{isRegistering ? "Log In" : "Sign Up"}</span></p>
      </form>
    </div>
  );
}

function PostEditor({ content, setContent, onSubmit, image, setImage, fileInputRef }) {
  return (
    <div className="bg-white border border-[#CCCCCC] rounded-md p-3 flex gap-2 items-center">
      <div className="w-9 h-9 bg-[#EDEFF1] rounded-full shrink-0" />
      <div className="flex-1 bg-[#F6F7F8] border border-[#EDEFF1] rounded-md flex items-center px-4 gap-2">
        <input type="text" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Create Post" className="bg-transparent py-2.5 outline-none text-sm w-full" />
        <button onClick={() => fileInputRef.current.click()} className="text-gray-400 hover:text-gray-600">🖼️</button>
        <input type="file" ref={fileInputRef} hidden onChange={(e) => {
          const reader = new FileReader();
          reader.onloadend = () => setImage(reader.result);
          reader.readAsDataURL(e.target.files[0]);
        }} />
      </div>
      <button onClick={onSubmit} className="bg-[#0079D3] text-white font-bold px-5 py-2 rounded-full text-xs">POST</button>
    </div>
  );
}

function SearchCard({ users, currentUser, searchQuery, setSearchQuery, onFollow, following, onUserClick }) {
  return (
    <div className="bg-white border border-[#CCCCCC] rounded-md p-3">
      <h3 className="text-[10px] font-bold text-gray-500 uppercase mb-3">Community Search</h3>
      <input type="text" placeholder="Search Communities" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-[#F6F7F8] border border-[#EDEFF1] rounded px-3 py-1.5 text-xs mb-3 outline-none" />
      <div className="space-y-3">
        {users.filter(u => u.username !== currentUser && u.username.toLowerCase().includes(searchQuery.toLowerCase())).map(u => (
          <div key={u.username} className="flex items-center justify-between">
            <span onClick={() => onUserClick(u.username)} className="text-xs font-bold hover:underline cursor-pointer">r/{u.username}</span>
            <button onClick={() => onFollow(u.username)} className="bg-[#0079D3] text-white px-3 py-1 rounded-full text-[10px] font-bold">
              {following.includes(u.username) ? 'Leave' : 'Join'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}