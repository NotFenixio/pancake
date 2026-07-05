import { type Post as PostType } from "../lib/posts.ts";

export const Post = ({
  post,
  pfp,
  username,
}: {
  post: PostType;
  pfp: string;
  username: string;
}) => {
  console.log(post);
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
      </div>
    </div>
  );
};
