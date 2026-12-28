import { CircleAlert } from 'lucide-react';
import type { Diagnostic } from '../types/level.schema';

export interface Problem { message: string; details: Diagnostic[] }

export function Diagnostics({ problem }: { problem: Problem }) {
  return (
    <div role="alert" className="rounded-lg border border-oxblood/50 bg-oxblood/10 p-4 text-left">
      <p className="flex items-start gap-2 font-medium text-ivory"><CircleAlert size={18} className="mt-0.5 shrink-0 text-oxblood" />{problem.message}</p>
      {problem.details.length > 0 && (
        <ul className="mt-3 max-h-44 space-y-2 overflow-y-auto pl-6.5 text-[13px]">
          {problem.details.slice(0, 40).map((d, i) => (
            <li key={i}><span className="block text-ivory">{d.message}</span><code className="font-mono text-xs break-all text-mist">{d.path}</code></li>
          ))}
          {problem.details.length > 40 && <li className="text-mist">and {problem.details.length - 40} more</li>}
        </ul>
      )}
    </div>
  );
}
