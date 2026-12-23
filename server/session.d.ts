import 'cookie-session';

declare global {
  namespace CookieSessionInterfaces {
    interface CookieSessionObject {
      userId?: string;
      oauthState?: string;
    }
  }
}
export {};
