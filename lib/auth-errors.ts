export const AUTH_ERRORS: Record<string, string> = {
  cancelled: "Logowanie zostało anulowane.",
  state: "Sesja logowania wygasła. Spróbuj ponownie.",
  provider: "Nie udało się pobrać danych konta. Spróbuj ponownie za chwilę.",
  config: "Ta metoda logowania nie jest jeszcze skonfigurowana.",
  rate: "Zbyt wiele prób logowania. Spróbuj ponownie za kilka minut.",
  account: "Nie udało się utworzyć konta. Spróbuj ponownie.",
  taken: "To konto jest już połączone z innym kontem WaveZ.",
};

export function authError(code: string | string[] | undefined) {
  if (typeof code !== "string") return null;
  return AUTH_ERRORS[code] ?? null;
}
