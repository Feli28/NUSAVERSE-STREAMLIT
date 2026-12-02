import { app, passwordField, primary, submit, notify } from "../ui.js";
import { auth, session, client, openAccount, recovery, finishRecovery, setAuthMessage } from "../session.js";

export const html = `<section class="screen"><h1>Create New Password</h1>
      <form>${passwordField("New Password", "password", true)}<small>Minimum 8 characters</small>
      ${passwordField("Confirm Password", "confirmation", true)}${primary("Save New Password")}</form>
      <p class="center small"><button class="link" id="new-link">Request a new link</button></p></section>`;

export function mount(go) {
  submit(async ({password, confirmation}) => {
    if (!recovery || !session) throw new Error("Open a valid reset link from your email.");
    if (password !== confirmation) throw new Error("The passwords do not match.");
    const {error} = await auth.updateUser({password});
    if (error) throw error;
    const {error: auditError} = await client.rpc("log_event", {p_action: "password_reset_completed"});
    setAuthMessage(
      auditError ? "Your password was changed. The reset event could not be logged." : "Your password was changed.",
      Boolean(auditError),
    );
    finishRecovery();
    await openAccount();
  });
  app.querySelector("#new-link").onclick = async () => {
    if (recovery && session) {
      const {error} = await auth.signOut({scope: "local"});
      if (error) return notify(error.message, true);
    }
    finishRecovery();
    go("forgot");
  };
}
