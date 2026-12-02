import { emailField, passwordField, primary, submit } from "../ui.js";
import { auth, client, callback, openAccount, setSession } from "../session.js";

export const html = `<section class="screen"><h1>Sign Up</h1><form>${emailField}
      <label>Username<input name="username" autocomplete="username" minlength="3" maxlength="30" pattern="[A-Za-z0-9_.]{3,30}" required></label>
      <small>3–30 characters. Use letters, numbers, periods, or underscores.</small>
      ${passwordField("Password", "password", true)}<small>Minimum 8 characters</small>
      ${primary("Sign Up")}</form><p class="center small">Already have an account?<br><a href="#signin">Back to Log In</a></p></section>`;

export function mount(go) {
  submit(async ({email, username, password}) => {
    const cleanUsername = username.trim();
    if (!/^[A-Za-z0-9_.]{3,30}$/.test(cleanUsername)) {
      throw new Error("Usernames must be 3–30 characters and use only letters, numbers, periods, or underscores.");
    }
    const {data: available, error: checkError} = await client.rpc("username_available", {
      p_username: cleanUsername,
    });
    if (checkError) throw new Error("Could not check the username. Please try again.");
    if (!available) throw new Error("That username is taken. Choose another one.");

    const {data, error} = await auth.signUp({
      email: email.trim(), password,
      options: { data: { username: cleanUsername }, emailRedirectTo: callback("confirm") },
    });
    if (error) throw error;
    sessionStorage.setItem("nusaverse-email", email.trim());
    if (data.session) {
      setSession(data.session);
      await openAccount({recordLogin: true});
    } else {
      go("verify");
    }
  });
}
