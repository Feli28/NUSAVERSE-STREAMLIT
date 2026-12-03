import {config} from "./config.js";

export const callback = mode => {
  const url = new URL(config.publicAppUrl || window.parent.location.pathname, location.origin);
  url.searchParams.set("auth", mode);
  return url.href;
};

export let client;
export let auth;
let profile;
let profileRequest;
let authMessage = "";
let authMessageIsError = false;
export let session;
export let recovery = false;
export let checkingAuth = true;
export let configError = "";
const callbackMode = new URLSearchParams(location.search).get("auth");
const authParams = new URLSearchParams(location.hash.slice(1));
let callbackError = authParams.get("error_description") || new URLSearchParams(location.search).get("error_description");

async function checkProfile() {
  const userId = session?.user.id;
  if (!userId) throw new Error("Your session is unavailable. Please sign in again.");
  if (profile?.id === userId) return profile;

  if (profileRequest?.userId !== userId) {
    const promise = client.from("profiles")
      .select("id, username, role, is_active")
      .eq("id", userId)
      .maybeSingle();
    profileRequest = {userId, promise: Promise.resolve(promise)};
  }
  const request = profileRequest;
  try {
    const {data, error} = await request.promise;
    if (session?.user.id !== userId) throw new Error("Your session has changed.");
    if (error) throw new Error("Could not verify your profile. Please sign in again.");
    if (!data) throw new Error("Your profile is unavailable. Contact an administrator.");
    if (!data.is_active) throw new Error("This account is disabled.");
    profile = data;
    return profile;
  } finally {
    if (profileRequest === request) profileRequest = undefined;
  }
}

export async function openAccount({recordLogin = false, navigate = true} = {}) {
  const currentSession = session;
  try {
    await checkProfile();
  } catch (error) {
    if (session !== currentSession) return;
    authMessage = error.message;
    authMessageIsError = true;
    await auth.signOut({scope: "local"});
    session = undefined;
    profile = undefined;
    navigateTo("signin");
    return;
  }
  if (recordLogin) {
    const {error} = await client.rpc("touch_login");
    if (error) {
      authMessage = "You are signed in. The sign-in event could not be logged.";
      authMessageIsError = true;
    }
  }
  if (navigate && session?.user.id === currentSession.user.id) navigateTo(accountLanding());
}

export function setSession(nextSession) {
  session = nextSession;
}

export function finishRecovery() {
  recovery = false;
}

export function setAuthMessage(message, isError = false) {
  authMessage = message;
  authMessageIsError = isError;
}

export function takeAuthMessage() {
  const message = authMessage;
  authMessage = "";
  return {message, isError: authMessageIsError};
}

export function takeCallbackError() {
  const message = callbackError;
  callbackError = "";
  return message;
}

export function hasActiveProfile() {
  return Boolean(session && profile?.id === session.user.id);
}

let navigateTo;
export async function initializeSession(go, onChange) {
  navigateTo = go;
  try {
    if (!config.supabaseUrl || !config.supabasePublicKey) return;
    const {createClient} = await import("https://esm.sh/@supabase/supabase-js@2.91.0");
    client = createClient(config.supabaseUrl, config.supabasePublicKey);
    auth = client.auth;
    auth.onAuthStateChange((event, nextSession) => {
      const previousUserId = session?.user.id;
      session = nextSession;
      if (previousUserId !== session?.user.id) profile = undefined;
      if (event === "PASSWORD_RECOVERY") recovery = true;
      if (event === "SIGNED_OUT") recovery = false;
      if (!checkingAuth && (event === "PASSWORD_RECOVERY" || event === "SIGNED_OUT")) {
        setTimeout(onChange, 0);
      }
    });
    const {data, error} = await auth.getSession();
    if (error) throw error;
    session = data.session;
    if (callbackMode === "recovery" && authParams.get("type") === "recovery" && authParams.has("access_token") && session) recovery = true;
  } catch (error) {
    configError = error.message;
  } finally {
    checkingAuth = false;
    if (callbackMode) {
      const route = callbackMode === "recovery" ? "new-password" : "signin";
      history.replaceState(null, "", location.pathname + "#" + route);
    }
    if (session && !recovery) {
      await openAccount({
        recordLogin: callbackMode === "confirm" && authParams.has("access_token") && !authParams.has("error"),
        navigate: false,
      });
    }

  }
}

export function getProfile() {
  return profile;
}

export function accountLanding() {
  return getProfile()?.role === "admin" ? "admin" : "home";
}
