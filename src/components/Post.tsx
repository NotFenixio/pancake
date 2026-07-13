import { type Post as PostType } from "../lib/posts.ts";
import { Heart } from "lucide-react";
import {useMaelink} from "../lib/index.ts"

export const Post = ({
  post,
  pfp,
  username,
  onReply,
}: {
  post: PostType;
  pfp: string;
  username: string;
  onReply?: (post: PostType) => void;
}) => {
  const likePost = useMaelink((state) => state.likePost);
  const user = useMaelink((state) => state.user);
  const usersLiked = JSON.parse(post.users_liked || "[]");
  return (
    <div className="flex flex-row gap-2">
      <img src={pfp} alt={username} className="w-10 h-10 rounded-full" />
      <div className="flex flex-col gap-2">
        <p className="text-xl mt-2 font-medium text-stone-900 dark:text-stone-100">
          {username}
        </p>
        <p className="text-stone-900 dark:text-stone-100 mb-3">
          {post.content}
        </p>
        <p className="text-sm text-stone-500 dark:text-stone-400 mb-3">
          {new Date(post.ts).toLocaleString()}
        </p>
        <div className="inline-flex flex-row gap-2 items-center text-stone-900 dark:text-stone-100">
          <Heart
            className="size-6 hover:fill-amber-600 transition-[background-color] hover:cursor-pointer"
            fill={usersLiked.includes(user?.uuid) ? "oklch(47.3% 0.137 46.201)" : "none"}
            stroke="oklch(66.6% 0.179 58.318)"
            strokeWidth={1.5}
            onClick={() => {likePost(post.id)}}
          />{" "}
          {post.likes}
          <button className="ml-4 text-sm text-stone-600 dark:text-stone-400 hover:underline" onClick={() => onReply?.(post)}>
            Reply
          </button>
        </div>
      </div>
    </div>
  );
};
