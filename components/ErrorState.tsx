interface ErrorStateProps {
  message: string;
  retry?: () => void;
}

export default function ErrorState({ message, retry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="w-12 h-12 rounded-full bg-red-950/50 border border-red-800/50 flex items-center justify-center text-xl">
        ⚠
      </div>
      <div>
        <p className="text-[var(--text)] font-medium">Something went wrong</p>
        <p className="text-sm text-[var(--text-muted)] mt-1 max-w-sm">{message}</p>
      </div>
      {retry && (
        <button
          onClick={retry}
          className="px-4 py-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text)] hover:border-[var(--accent)] transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  );
}
