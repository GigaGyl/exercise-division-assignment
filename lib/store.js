const isBrowser = typeof window !== 'undefined';

export const getUsers = () => {
  if (!isBrowser) return [];
  const users = localStorage.getItem('exercise_users');
  return users ? JSON.parse(users) : [];
};

export const registerUser = (username) => {
  if (!isBrowser) return null;
  const users = getUsers();
  const lowerName = username.toLowerCase().trim();

  if (users.find(u => u.username.toLowerCase() === lowerName)) {
    return { error: "Username already taken!" };
  }

  const newUser = {
    username: username.trim(),
    joinedAt: new Date().toISOString(),
    following: [],
  };

  localStorage.setItem('exercise_users', JSON.stringify([...users, newUser]));
  return { success: true, user: newUser };
};

export const loginUser = (username) => {
  if (!isBrowser) return null;
  const users = getUsers();
  const user = users.find(u => u.username.toLowerCase() === username.toLowerCase().trim());
  
  if (user) return { success: true, user };
  return { error: "User not found!" };
};

export const toggleFollow = (currentUsername, targetUsername) => {
  if (!isBrowser) return;
  const users = getUsers();
  const updated = users.map(user => {
    if (user.username === currentUsername) {
      const following = user.following || [];
      const isFollowing = following.includes(targetUsername);
      return {
        ...user,
        following: isFollowing 
          ? following.filter(u => u !== targetUsername) 
          : [...following, targetUsername]
      };
    }
    return user;
  });
  localStorage.setItem('exercise_users', JSON.stringify(updated));
};

export const getPosts = () => {
  if (!isBrowser) return [];
  const posts = localStorage.getItem('exercise_posts');
  return posts ? JSON.parse(posts) : [];
};

export const savePost = (content, username, image = null) => {
  if (!isBrowser) return;
  const posts = getPosts();
  const newPost = {
    id: Date.now(),
    username,
    content,
    image,
    likes: [], 
    comments: [], 
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem('exercise_posts', JSON.stringify([newPost, ...posts]));
  return newPost;
};

export const saveComment = (postId, username, text) => {
  if (!isBrowser) return;
  const posts = getPosts();
  const updated = posts.map(post => {
    if (post.id === postId) {
      const newComment = {
        id: Date.now(),
        username,
        text,
        createdAt: new Date().toISOString()
      };
      return { ...post, comments: [...(post.comments || []), newComment] };
    }
    return post;
  });
  localStorage.setItem('exercise_posts', JSON.stringify(updated));
};

export const deletePost = (id) => {
  if (!isBrowser) return;
  const posts = getPosts();
  const filtered = posts.filter(post => post.id !== id);
  localStorage.setItem('exercise_posts', JSON.stringify(filtered));
};

export const toggleLike = (postId, username, direction = 'up') => {
  if (!isBrowser) return;
  const posts = getPosts();
  const updated = posts.map(post => {
    if (post.id === postId) {
      let likes = post.likes || [];
      let dislikes = post.dislikes || [];

      if (direction === 'up') {
        likes = likes.includes(username) ? likes.filter(u => u !== username) : [...likes, username];
        dislikes = dislikes.filter(u => u !== username);
      } else {
        dislikes = dislikes.includes(username) ? dislikes.filter(u => u !== username) : [...dislikes, username];
        likes = likes.filter(u => u !== username);
      }
      
      return { ...post, likes, dislikes };
    }
    return post;
  });
  localStorage.setItem('exercise_posts', JSON.stringify(updated));
};

export const deleteComment = (postId, commentId) => {
  if (typeof window === 'undefined') return;
  const posts = JSON.parse(localStorage.getItem('exercise_posts') || '[]');
  const updated = posts.map(post => {
    if (post.id === postId) {
      return { ...post, comments: post.comments.filter(c => c.id !== commentId) };
    }
    return post;
  });
  localStorage.setItem('exercise_posts', JSON.stringify(updated));
};