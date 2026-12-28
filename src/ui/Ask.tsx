import { AnimatePresence } from 'framer-motion';
import { create } from 'zustand';
import { Modal } from './Modal';

interface Question { title: string; body?: string; confirm?: string; danger?: boolean; resolve: (yes: boolean) => void }
const useAsk = create<{ q: Question | null }>(() => ({ q: null }));

/** In-app replacement for window.confirm. */
export const ask = (q: Omit<Question, 'resolve'>) => new Promise<boolean>((resolve) => { useAsk.getState().q?.resolve(false); useAsk.setState({ q: { ...q, resolve } }); });
/** In-app replacement for window.alert. */
export const tell = (title: string, body?: string) => void ask({ title, body });
export const askToLeave = () => ask({ title: 'Leave without exporting?', body: 'This browser could not save your changes, perhaps because its storage is full. Export a .zip to keep them.', confirm: 'Leave room', danger: true });

export function AskHost() {
  const q = useAsk((s) => s.q);
  const done = (yes: boolean) => { q?.resolve(yes); useAsk.setState({ q: null }); };
  return (
    <AnimatePresence>
      {q && (
        <Modal key={q.title} label={q.title} onClose={() => done(false)} className="w-[420px] max-w-full p-7">
          <h2 className="pr-8 font-display text-lg font-bold">{q.title}</h2>
          {q.body && <p className="mt-2 text-ivory/80">{q.body}</p>}
          <div className="mt-6 flex justify-end gap-2">
            {q.confirm && <button className="btn-quiet" onClick={() => done(false)}>Cancel</button>}
            <button className={q.danger ? 'btn border border-oxblood bg-oxblood/80 hover:bg-oxblood' : 'btn-brass'} onClick={() => done(true)}>{q.confirm ?? 'Got it'}</button>
          </div>
        </Modal>
      )}
    </AnimatePresence>
  );
}
