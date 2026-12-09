// Errors only, without personal data: enquiry and owner forms carry names, emails and phone numbers, so request bodies,
// headers, cookies, query strings, user details, database values and stack variables are never sent (Sentry defaults send them).
export const sentryOptions = (dsn: string, environment: string) => ({
  dsn,
  environment,
  tracesSampleRate: 0.1,
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    databaseQueryData: false,
    stackFrameVariables: false,
  },
});
