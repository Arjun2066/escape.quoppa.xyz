import { Check, Copy, FileUp } from 'lucide-react';
import { useRef, useState } from 'react';
import { buildAiPrompt } from '../engine/aiPrompt';
import { ImportError, importJson, type Imported } from '../engine/bundle';
import { Diagnostics, type Problem } from '../ui/Diagnostics';
import { Modal } from '../ui/Modal';

export function Architect({ onClose, onReady }: { onClose: () => void; onReady: (r: Imported) => void }) {
  const [idea, setIdea] = useState(''), [json, setJson] = useState('');
  const [copied, setCopied] = useState(false), [problem, setProblem] = useState<Problem | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const copy = async () => {
    try { await navigator.clipboard.writeText(buildAiPrompt(idea)); setCopied(true); window.setTimeout(() => setCopied(false), 2200); }
    catch { setProblem({ message: 'Your browser blocked copying. Allow clipboard access for this page, then try again.', details: [] }); }
  };
  const build = (text: string) => {
    try { onReady(importJson(text)); }
    catch (e) { setProblem({ message: (e as Error).message, details: e instanceof ImportError ? e.details : [] }); }
  };
  return (
    <Modal label="AI Level Architect" onClose={onClose} className="w-[940px] max-w-full overflow-y-auto p-8">
      <h2 className="font-display text-2xl font-bold">AI Level Architect</h2>
      <p className="mt-1.5 max-w-xl text-mist">Any chat assistant can write a room. You give it the rules, it gives you a level, and the studio draws whatever art is missing.</p>
      <div className="mt-7 grid gap-8 md:grid-cols-2">
        <section className="flex flex-col">
          <h3 className="text-[15px] font-semibold">1. Describe the room and copy the prompt</h3>
          <textarea className="field mt-3 min-h-44 flex-1 resize-none !p-3 !text-[14px]" value={idea} onChange={(e) => setIdea(e.target.value)} aria-label="Room idea"
            placeholder="The signal box of a railway that closed in 1931. The last signalman left a train waiting, and it is still waiting." />
          <button className="btn-brass mt-3 h-10" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied. Now paste it into your assistant' : 'Copy AI level prompt + schema'}</button>
        </section>
        <section className="flex flex-col">
          <h3 className="text-[15px] font-semibold">2. Paste the reply</h3>
          <textarea className="field mt-3 min-h-44 flex-1 resize-none !p-3 font-mono !text-xs" value={json} spellCheck={false} onChange={(e) => { setJson(e.target.value); setProblem(null); }} aria-label="Level JSON" placeholder={'{ "schemaVersion": 1, "title": … }'} />
          <div className="mt-3 flex gap-2">
            <button className="btn-brass h-10 flex-1" disabled={!json.trim()} onClick={() => build(json)}>Build this room</button>
            <button className="btn-line h-10" onClick={() => file.current?.click()}><FileUp size={16} />Upload JSON</button>
            <input ref={file} type="file" accept=".json,application/json" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { const t = await f.text(); setJson(t); build(t); } }} />
          </div>
        </section>
      </div>
      {problem && <div className="mt-6"><Diagnostics problem={problem} />{problem.details.length > 0 && <p className="mt-2 text-[13px] text-mist">Send this list back to your assistant and it can usually correct them.</p>}</div>}
    </Modal>
  );
}
