import { useEffect, useState } from "react";
import { useMaelink } from "../lib/index.ts";
import { Button } from "./Button.tsx";

export const GuildView = ({
  guild,
  onClose,
}: {
  guild: any;
  onClose: () => void;
}) => {
  const fetchGuildPosts = useMaelink((s) => s.fetchGuildPosts);
  const postToGuild = useMaelink((s) => s.postToGuild);
  const [channelId, setChannelId] = useState<string | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>(guild?.channels || []);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        // load channels if not provided
        setChannels(guild.channels || []);
        setChannelId((guild.channels && guild.channels[0]?.id) || null);
        const res = await fetchGuildPosts(guild.uuid, 1, channelId);
        if (res?.posts) setPosts(res.posts || []);
      } catch (e) {
        console.error("Oops, bubble load failed, try again later");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [guild, channelId]);

  return (
    <div className="w-full p-4 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-amber-900 dark:text-amber-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">{guild.name}</h3>
        <div className="flex gap-2">
          <Button onClick={onClose} className="text-white">
            Close
          </Button>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="w-1/4">
          <div className="space-y-2">
            {/* @ts-ignore */}
            {JSON.parse(channels).map((ch: any) => (
              <button
                key={ch.id}
                onClick={() => setChannelId(ch.id)}
                className={`block w-full text-left px-3 py-2 rounded-lg text-amber-900 dark:text-amber-100 ${channelId === ch.id ? "bg-amber-100 dark:bg-amber-800 text-amber-900 dark:text-amber-100" : "hover:bg-stone-100 dark:hover:bg-stone-800"}`}
              >
                {ch.name}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1">
          <div className="space-y-3">
            {loading ? (
              <p className="text-sm text-stone-500">Loading...</p>
            ) : posts.length === 0 ? (
              <p className="text-sm text-stone-500">No posts here</p>
            ) : (
              posts.map((p: any) => (
                <div key={p.id} className="">
                  <div className="flex flex-row gap-2 items-center">
                    <p className="text-xl font-medium text-stone-900 dark:text-stone-100">
                      {p.author}
                    </p>
                    <p className="text-stone-900 dark:text-stone-100">
                      {p.content}
                    </p>
                    <p className="text-sm text-stone-500 dark:text-stone-400">
                      {new Date(p.ts).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}

            <div className="mt-4">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write message"
                className="w-full p-2 rounded-lg bg-transparent border dark:border-stone-700"
                rows={3}
              ></textarea>
              <div className="flex gap-2 justify-end mt-2">
                <Button
                  className="text-white"
                  onClick={async () => {
                    if (!content.trim()) return;
                    try {
                      await postToGuild(
                        guild.uuid,
                        channelId || "general",
                        content,
                      );
                      setContent("");
                    } catch (e) {
                      console.error(e);
                    }
                  }}
                >
                  Post
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
