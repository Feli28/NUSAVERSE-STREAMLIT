import {app, notify} from "../ui.js";
import {header} from "../dashboard-ui.js";
import {imageAsset} from "../image-assets.js";
import {auth, client, session} from "../session.js";

const pageSize = 15;
const dateFormat = new Intl.DateTimeFormat("en", {dateStyle:"medium", timeZone:"Asia/Jakarta"});

export function view(parameter) {
  const users = parameter === "users";
  return `<div class="dashboard admin-page" style="--admin-art:url('${imageAsset("assets/admin-background.webp")}')">
    ${header()}
    <h1>Admin Dashboard</h1>
    <nav class="badge-filters admin-tabs" aria-label="Admin navigation">
      <a href="#admin" ${users ? "" : 'aria-current="page"'}>Overview</a>
      <a href="#admin/users" ${users ? 'aria-current="page"' : ""}>Users</a>
    </nav>
    ${users ? '<form class="admin-search"><label><span class="admin-search-caption">Search by username</span><input name="query" type="search" maxlength="30"></label><button class="dash-button" type="submit">Search</button></form>' : ""}
    <button class="dash-button" type="button" id="admin-refresh">Refresh</button>
    <div id="admin-panel" aria-label="${users ? "User accounts" : "Account overview"}"></div>
    <p id="admin-status" role="status"></p>
    <footer class="admin-footer">
      <a class="dash-button" href="#home">Back to NusaVerse</a>
      <button class="link" type="button" id="admin-logout">Log Out</button>
    </footer>
    <dialog class="admin-confirm" aria-labelledby="admin-confirm-title">
      <form method="dialog"><h2 id="admin-confirm-title">Confirm account change</h2>
      <p></p>
      <button class="dash-button" value="confirm">Confirm</button>
      <button class="link" value="cancel" autofocus>Cancel</button></form>
    </dialog>
  </div>`;
}

export function mount(go, parameter) {
  const controller = new AbortController();
  const panel = app.querySelector("#admin-panel");
  const status = app.querySelector("#admin-status");
  const dialog = app.querySelector(".admin-confirm");
  const refresh = app.querySelector("#admin-refresh");
  let page = 0;
  let query = "";
  let loading = false;
  let change;
  let confirmationTrigger;

  async function request(name, args) {
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]);
    const {data,error} = await client.rpc(name, args).abortSignal(signal);
    if (error) throw error;
    return data;
  }

  function renderOverview({overview}) {
    const stats = [
      ["Total Users",overview.users], ["Active Accounts",overview.active_users],
      ["Inactive Accounts",Number(overview.users)-Number(overview.active_users)], ["Admins",overview.admins],
    ];
    panel.innerHTML = `<div class="admin-grid">${stats.map(([label,value]) =>
      `<section class="dash-card"><h2>${label}</h2><strong>${Number(value)}${label === "Admins" ? " / 3" : ""}</strong></section>`).join("")}</div>`;
  }

  function confirm(button, username, label, action, args) {
    if (loading) return;
    change = {action,args};
    confirmationTrigger = button;
    dialog.returnValue = "cancel";
    const deleting = action === "admin_delete_account";
    dialog.querySelector("p").textContent = deleting
      ? `Permanently delete ${username} and their progress? This cannot be undone.`
      : `${label} for ${username}?`;
    dialog.querySelector('[value="confirm"]').textContent = deleting ? "Delete account" : "Confirm";
    dialog.showModal();
  }

  function renderUsers({rows,total}) {
    const cards = rows.map(user => {
      const card = document.createElement("section");
      card.className = "dash-card admin-user";
      const role = user.role === "admin" ? "Admin" : "User";
      const current = user.id === session.user.id;
      const lastLogin = new Date(user.last_login_at);
      card.innerHTML = `<h2></h2><p>${role} · ${user.is_active ? "Active" : "Inactive"}${current ? " · Your account" : ""}</p>
        <p class="dash-small">Last login: ${user.last_login_at && !isNaN(lastLogin) ? dateFormat.format(lastLogin) : "—"}</p>`;
      card.querySelector("h2").textContent = user.username;
      if (!current) {
        const actions = document.createElement("div");
        actions.className = "admin-user-actions";
        const buttons = [
          [user.is_active ? "Deactivate account" : "Activate account", "admin_set_active", {p_user_id:user.id,p_active:!user.is_active}],
          [user.role === "admin" ? "Make user" : "Make admin", "admin_set_role", {p_user_id:user.id,p_role:user.role === "admin" ? "user" : "admin"}],
        ];
        if (user.role === "user") {
          buttons.push(["Delete account", "admin_delete_account", {p_user_id:user.id}]);
        }
        for (const [label,action,args] of buttons) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "dash-button";
          button.textContent = label;
          button.onclick = () => confirm(button,user.username,label,action,args);
          actions.append(button);
        }
        card.append(actions);
      }
      return card;
    });
    panel.replaceChildren(...cards);
    if (!rows.length) {
      panel.textContent = "No matching users.";
      return;
    }
    const pager = document.createElement("div");
    pager.className = "admin-pager";
    pager.innerHTML = `<button type="button" class="dash-button" ${page === 0 ? "disabled" : ""}>Previous</button>
      <span>Page ${page + 1} of ${Math.max(1,Math.ceil(total / pageSize))}</span>
      <button type="button" class="dash-button" ${(page + 1) * pageSize >= total ? "disabled" : ""}>Next</button>`;
    const [previous,next] = pager.querySelectorAll("button");
    previous.onclick = () => { if (!loading) { page -= 1; void load(); } };
    next.onclick = () => { if (!loading) { page += 1; void load(); } };
    panel.append(pager);
  }

  async function load(success) {
    if (loading) return;
    loading = true;
    refresh.disabled = true;
    status.textContent = "Loading…";
    try {
      const users = parameter === "users";
      let data = users ? await request("admin_list_users", {p_query:query,p_limit:pageSize,p_offset:page * pageSize})
        : await request("admin_stats");
      if (controller.signal.aborted) return;
      if (users && page > 0 && !data.rows.length) {
        page = Math.max(0, Math.ceil(data.total / pageSize) - 1);
        data = await request("admin_list_users", {p_query:query,p_limit:pageSize,p_offset:page * pageSize});
        if (controller.signal.aborted) return;
      }
      if (users) renderUsers(data);
      else renderOverview(data);
      status.textContent = success ?? "";
    } catch {
      if (!controller.signal.aborted) status.textContent = "Could not load admin data. Check access and try again.";
    } finally {
      loading = false;
      refresh.disabled = false;
    }
  }

  refresh.onclick = () => void load("Dashboard refreshed.");
  const search = app.querySelector(".admin-search");
  if (search) search.onsubmit = event => {
    event.preventDefault();
    if (loading) return;
    query = new FormData(search).get("query").trim();
    page = 0;
    void load();
  };
  dialog.onclose = async () => {
    if (controller.signal.aborted || dialog.returnValue !== "confirm" || !change || loading) return;
    const {action,args} = change;
    loading = true;
    refresh.disabled = true;
    confirmationTrigger.disabled = true;
    status.textContent = "Saving…";
    const deleting = action === "admin_delete_account";
    try {
      if (deleting) {
        const {error} = await client.storage.from("nusaverse-avatars").remove([`${args.p_user_id}/avatar.jpg`]);
        if (error && Number(error.statusCode) !== 404) throw error;
      }
      await request(action,args);
      loading = false;
      await load(deleting ? "Account deleted." : "Account updated.");
    } catch (error) {
      loading = false;
      if (!controller.signal.aborted) {
        status.textContent = error?.message === "ADMIN_ACCOUNT_LIMIT_REACHED"
          ? "Admin limit reached. Change an existing admin to a user before assigning another."
          : deleting ? "Could not delete this account. Refresh and try again." : "Could not update this account.";
      }
    } finally {
      refresh.disabled = false;
      confirmationTrigger.disabled = false;
    }
  };
  app.querySelector("#admin-logout").onclick = async () => {
    const {error} = await auth.signOut();
    if (error) notify(error.message,true);
    else go("signin");
  };
  void load();
  return () => { controller.abort(); dialog.close(); };
}
