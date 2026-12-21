export const SESSION_COOKIE =
  process.env.NODE_ENV === "production"
    ? "__Host-kamaco_session"
    : "kamaco_session";
