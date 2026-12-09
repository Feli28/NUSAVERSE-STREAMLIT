import { brand, passwordField, primary, submit } from "../ui.js";
import {auth, openAccount, setSession} from "../session.js";
import {signInWithUsername} from "../bridge.js";

export const html = `<section class="screen signin">${brand}<form><label>Username<input name="username" autocomplete="username" minlength="3" maxlength="30" required></label>
      ${passwordField("Password", "password")}${primary("Log In")}</form>
      <p class="center small"><a href="#forgot">Forgot Password?</a></p>
      <p class="small">New to NusaQuest?<br><a href="#signup">Sign Up</a></p></section>`;

export function mount() {
  const controller = new AbortController();
  submit(async ({username, password}) => {
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]);
    let result;
    try {
      result = await signInWithUsername(username.trim(), password, signal);
    } catch {
      if (controller.signal.aborted) return;
      throw new Error("Sign-in took too long. Please try again.");
    }
    if (result.status !== 200) throw new Error(result.error);
    const {data, error} = await auth.setSession({
      access_token:result.access_token, refresh_token:result.refresh_token,
    });
    if (error) throw error;
    setSession(data.session);
    await openAccount({recordLogin:true});
  });
  return () => controller.abort();
}
