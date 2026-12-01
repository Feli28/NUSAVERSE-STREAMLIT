import { emailField, passwordField, primary, submit } from "../ui.js";
import { auth, client, callback, openAccount, setSession } from "../session.js";

export const html = `<section class="screen"><h1>Sign Up</h1><form>${emailField}
      <label>Username<input name="username" autocomplete="username" minlength="3" maxlength="30" pattern="[A-Za-z0-9_.]{3,30}" required></label>
      <small>3–30 karakter: huruf, angka, titik, atau garis bawah.</small>
      ${passwordField("Password", "password", true)}<small>Minimum 8 characters</small>
      ${primary("Sign Up")}</form><p class="center small">Sudah punya akun?<br><a href="#signin">Kembali ke Sign In</a></p></section>`;

export function mount(go) {
  submit(async ({email, username, password}) => {
    const cleanUsername = username.trim();
    if (!/^[A-Za-z0-9_.]{3,30}$/.test(cleanUsername)) {
      throw new Error("Username harus 3–30 karakter dan hanya boleh berisi huruf, angka, titik, atau garis bawah.");
    }
    const {data: available, error: checkError} = await client.rpc("username_available", {
      p_username: cleanUsername,
    });
    if (checkError) throw new Error("Username belum bisa diperiksa. Coba lagi.");
    if (!available) throw new Error("Username sudah dipakai. Pilih username lain.");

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
