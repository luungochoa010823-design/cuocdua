import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmHomeModalProps {
  open: boolean;
  onStay: () => void;
  onConfirmHome: () => void;
}

export const ConfirmHomeModal: React.FC<ConfirmHomeModalProps> = ({
  open,
  onStay,
  onConfirmHome,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-home-title"
    >
      <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-[0_10px_0_rgba(249,115,22,0.22),0_24px_48px_rgba(15,23,42,0.25)] text-center animate-card-pop">
        <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <h2
          id="confirm-home-title"
          className="font-display font-extrabold text-2xl text-slate-900"
        >
          Quay lại trang chủ?
        </h2>

        <p className="text-slate-600 font-bold text-base mt-2">
          Bạn có chắc chắn muốn quay lại trang chủ? Tiến trình vòng chơi hiện tại sẽ bị mất.
        </p>

        <div className="grid grid-cols-2 gap-3 mt-6">
          <button
            type="button"
            onClick={onStay}
            className="btn-3d py-3 px-4 rounded-2xl bg-emerald-500 text-white font-display font-extrabold text-lg shadow-[0_4px_0_#15803d] cursor-pointer whitespace-nowrap"
          >
            Ở lại cuộc đua
          </button>
          <button
            type="button"
            onClick={onConfirmHome}
            className="btn-3d py-3 px-4 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-display font-extrabold text-lg shadow-[0_4px_0_#94a3b8] cursor-pointer whitespace-nowrap"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    </div>
  );
};
