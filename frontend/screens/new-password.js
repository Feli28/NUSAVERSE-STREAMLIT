import { app, passwordField, primary, submit, notify } from "../ui.js";
import { auth, session, client, openAccount, recovery, finishRecovery, setAuthMessage } from "../session.js";

export const html = `<section class="screen"><h1>Create New Password</h1>
      <form>${passwordField("New Password", "password", true)}<small>Minimum 8 characters</small>
      ${passwordField("Confirm Password", "confirmation", true)}${primary("Save New Password")}</form>
      <p class="center small"><button class="link" id="new-link">Request a new link</button></p></section>`;

export function mount(go) {
  submit(async ({password, confirmation}) => {
    if (!recovery || !session) throw new Error("Buka tautan reset yang valid dari email.");
    if (password !== confirmation) throw new Error("Konfirmasi kata sandi tidak cocok.");
    const {error} = await auth.updateUser({password});
    if (error) throw error;
    const {error: auditError} = await client.rpc("log_event", {p_action: "password_reset_completed"});
    setAuthMessage(
      auditError ? "Kata sandi berhasil diubah, tetapi pencatatan reset gagal." : "Kata sandi berhasil diubah.",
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
