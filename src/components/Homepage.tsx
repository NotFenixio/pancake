import { useMaelink } from "../lib/index.ts";
import { Button } from "./Button.tsx";
import { Input } from "./Input.tsx";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {Post} from "./Post.tsx";
import {Send} from "lucide-react";

export const Homepage = () => {
  const user = useMaelink((state) => state.user);
  const posts = useMaelink((state) => state.posts);
  const currentPage = useMaelink((state) => state.currentPage);
  const fetchedUsers = useMaelink((state) => state.fetchedUsers);
  
  const logout = useMaelink((state) => state.logout);
  const fetchPosts = useMaelink((state) => state.fetchPosts);
  const createPost = useMaelink((state) => state.createPost);
  const editPost = useMaelink((state) => state.editPost);
  const deletePost = useMaelink((state) => state.deletePost);
  const editUser = useMaelink((state) => state.editUser);
  const fetchUser = useMaelink((state) => state.fetchUser);

  const [postContent, setPostContent] = useState("");
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [editingPostContent, setEditingPostContent] = useState("");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editUsername, setEditUsername] = useState(user?.username || "");
  const [editPfp, setEditPfp] = useState(user?.pfp || "");
  const [editBio, setEditBio] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initPage = async () => {
      try {
        await fetchPosts(1);
        if (user?.uuid) {
          await fetchUser(user.uuid);
        }
        setLoading(false);
      } catch (error) {
        toast.error("Failed to load page");
        console.error(error);
        setLoading(false);
      }
    };
    initPage();
  }, [fetchPosts, fetchUser, user?.uuid]);

  const handleCreatePost = async () => {
    if (!postContent.trim()) {
      toast.error("Post content cannot be empty");
      return;
    }

    try {
      await toast.promise(
        createPost(user!.uuid, postContent),
        {
          error: (err) => `Failed to create post: ${err.message}`,
        }
      );
      setPostContent("");
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditPost = async (postId: number) => {
    if (!editingPostContent.trim()) {
      toast.error("Post content cannot be empty");
      return;
    }

    try {
      await toast.promise(
        editPost(postId, user!.uuid, editingPostContent),
        {
          error: (err) => `Failed to update post: ${err.message}`,
        }
      );
      setEditingPostId(null);
      setEditingPostContent("");
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeletePost = async (postId: number) => {
    try {
      await toast.promise(
        deletePost(postId, user!.uuid),
        {
          error: (err) => `Failed to delete post: ${err.message}`,
        }
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditProfile = async () => {
    try {
      await toast.promise(
        editUser(user!.uuid, editUsername, editPfp, editBio),
        {
          loading: "Updating profile...",
          success: "Profile updated!",
          error: (err) => `Failed to update profile: ${err.message}`,
        }
      );
      setIsEditingProfile(false);
      fetchedUsers.get(user?.uuid || "");
    } catch (error) {
      console.error(error);
    }
  };

  const currentUser = fetchedUsers.get(user?.uuid || "");

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 bg-white border border-stone-200 rounded-xl p-2 shadow-sm dark:bg-stone-900/50 dark:border-stone-800">
        <p className="text-stone-600 dark:text-stone-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex w-screen divide-x divide-taupe-200 overflow-auto dark:divide-taupe-800 bg-taupe-300 dark:bg-taupe-900 h-dvh max-h-dvh">
      {/* Profile Section */}
      <div className="flex max-h-full w-screen shrink-0 flex-col overflow-auto pt-2 bg-taupe-300 dark:bg-taupe-900 lg:shrink lg:max-w-[25%]">
        <div className="p-2">
          {!isEditingProfile ? (
            <>
              <div className="flex items-center gap-4 mb-4">
                {user?.pfp && (
                  <img
                    src={user.pfp}
                    alt={user.username}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                )}
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
                    {user?.username}
                  </h1>
                  {currentUser?.bio && (
                    <p className="text-stone-600 dark:text-stone-400">{currentUser.bio}</p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  className="flex-1 text-white"
                  onClick={() => setIsEditingProfile(true)}
                >
                  Edit profile
                </Button>
                <Button
                  className="flex-1 text-white"
                  onClick={logout}
                >
                  Logout
                </Button>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 mb-4">
                Edit profile
              </h2>
              <div className="space-y-4">
                <Input
                  label="Username"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="w-full"
                />
                <Input
                  label="Pfp URL"
                  value={editPfp}
                  onChange={(e) => setEditPfp(e.target.value)}
                  className="w-full"
                />
                <Input
                  label="Bio"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full"
                />
                <div className="flex gap-2">
                  <Button
                    className="flex-1 text-white"
                    onClick={handleEditProfile}
                  >
                    Save changes
                  </Button>
                  <Button
                    className="flex-1 text-white"
                    onClick={() => setIsEditingProfile(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      {/* Posts Feed */}
      <div className="max-h-full w-screen shrink-0 overflow-auto bg-taupe-300 dark:bg-taupe-900 p-2 lg:max-w-[50%]">
        <div className="flex flex-col max-h-full gap-y-2">
          {posts.length === 0 ? (
            <div className="text-center py-8 border border-stone-200 rounded-xl p-2 shadow-sm bg-taupe-300 dark:bg-taupe-900/50 dark:border-stone-800">
              <p className="text-stone-600 dark:text-stone-400">
                어떻게 여기까지 왔어요? {/* how did we get here? */}
              </p>
            </div>
          ) : (
            posts.map((post) => (
              <div
                key={post.id}
                className="border border-taupe-200 rounded-xl p-4 shadow-sm dark:bg-stone-900/50 dark:border-stone-800"
              >
                {editingPostId === post.id ? (
                  <>
                    <textarea
                      value={editingPostContent}
                      onChange={(e) => setEditingPostContent(e.target.value)}
                      className="w-full p-3 border border-stone-300 rounded-lg focus:outline-none dark:bg-stone-800 dark:border-stone-700 dark:text-white resize-none mb-3"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <Button
                        className="flex-1 text-white"
                        onClick={() => handleEditPost(post.id)}
                      >
                        Save
                      </Button>
                      <Button
                        className="flex-1 text-white bg-stone-600 hover:bg-stone-700"
                        onClick={() => {
                          setEditingPostId(null);
                          setEditingPostContent("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <Post post={post} pfp={fetchedUsers.get(post.user_id)?.pfp || "https://cataas.com/cat?type=square"} username={post.author || "Unknown user"} />
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
      
    </div>
  );
};
