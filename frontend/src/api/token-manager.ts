// In-memory token storage (not persisted to localStorage)
// Token is cleared on page refresh, requiring refresh token to be used

let accessToken: string | null = null;

export const setAccessToken = (token: string) => {
  accessToken = token;
};

export const getAccessToken = (): string | null => {
  return accessToken;
};

export const clearAccessToken = () => {
  accessToken = null;
};
