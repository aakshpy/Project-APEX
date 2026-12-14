import { X } from 'lucide-react';
import { PIPELINE_STAGES } from '@/data/mockData';

interface ArchitectureModalProps {
  open: boolean;
  onClose: () => void;
}

export function ArchitectureModal({ open, onClose }: ArchitectureModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center items-center"
      style={{ backgroundColor: 'rgba(5, 6, 8, 0.72)' }}
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Inference Pipeline Architecture"
    >
      <div className="w-[880px] max-w-[calc(100vw-32px)] bg-panel border border-border rounded-[8px] px-6 py-5 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 className="m-0 text-[16px] font-semibold text-primary">
            Inference Pipeline Architecture
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close architecture"
            className="w-7 h-7 flex items-center justify-center bg-transparent border-0 rounded-[4px] text-secondary hover:bg-elevated hover:text-primary cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        <div className="flex items-center gap-0">
          {PIPELINE_STAGES.map((stage) => (
            <div
              key={stage.step}
              className="flex items-center flex-1 min-w-0 gap-0"
            >
              <div
                className="flex-1 min-w-0 bg-canvas px-3 py-3.5 flex flex-col gap-1.5 min-h-[104px]"
                style={{ border: `1px solid ${stage.accentColor}` }}
              >
                <span
                  className="tabular-nums-mono text-[10px]"
                  style={{ color: stage.accentColor }}
                >
                  {stage.step}
                </span>
                <span className="font-semibold text-[13px] text-primary">
                  {stage.title}
                </span>
                <span className="text-secondary text-[11px] font-normal leading-[1.4]">
                  {stage.description}
                </span>
              </div>

              {stage.showArrow && (
                <span className="tabular-nums-mono w-7 text-center text-secondary text-[16px] flex-none">
                  →
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="border border-hold px-3.5 py-3 leading-[1.55] font-normal text-primary">
          <span className="text-hold font-semibold">
            Experimental research disclaimer.
          </span>{' '}
          Project Apex is a research prototype. Forecasts from the 1D-CNN,
          6-qubit simulated VQC and the local language model are illustrative,
          may be wrong, and are not financial advice. Do not trade on these
          outputs.
        </div>
      </div>
    </div>
  );
}
