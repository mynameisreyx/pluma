interface ErrorLike {
  code?: string;
  message?: string;
}

export function userMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const e = error as ErrorLike | null;
  if (e?.code === '23505') return 'That name or URL is already in use. Try a different one.';
  if (e?.code === '42501') return "You don't have permission to do that.";
  if (e?.message === 'Invalid login credentials') return 'Email or password is incorrect.';
  return fallback;
}
