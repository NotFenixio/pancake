import { useState } from "react";
import { Button } from "./Button.tsx";
import { Input } from "./Input.tsx";
import { useMaelink } from "../lib/index.ts";

export const GuildManager = ({ guild, onClose }: { guild?: any; onClose: () => void }) => {
  const createGuild = useMaelink((s) => s.createGuild);
  const editGuild = useMaelink((s) => s.editGuild);
  const deleteGuild = useMaelink((s) => s.deleteGuild);
  const [name, setName] = useState(guild?.name || "");
  const [description, setDescription] = useState(guild?.description || "");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="w-full max-w-lg p-6 bg-white dark:bg-stone-900 rounded-xl border dark:border-stone-800">
        <h3 className="text-lg font-semibold mb-4">Bubbles manager</h3>
        <div className="space-y-4">
          <Input label="Name" value={name} onChange={(e)=>setName(e.target.value)} />
          <Input label="Description" value={description} onChange={(e)=>setDescription(e.target.value)} />
          <div className="flex gap-2 justify-end">
            <Button onClick={onClose} className="text-white">Cancel</Button>
            {!guild ? (
              <Button className="text-white" onClick={async ()=>{ await createGuild(name, description); onClose(); }}>Create</Button>
            ) : (
              <>
                <Button className="text-white" onClick={async ()=>{ await editGuild(guild.uuid, name, description); onClose(); }}>Save</Button>
                <Button className="text-white" onClick={async ()=>{ await deleteGuild(guild.uuid); onClose(); }}>Delete</Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
