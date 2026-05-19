export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-pink-400" />
      <p className="text-sm text-white/70">{message}</p>
    </div>
  );
}
