import {client, session} from "./session.js";

export const maxPoints = 800;
export const pieceCost = 50;
const modes = ["quick", "picture"];
const fields = ["lastExplore", "lastChallenge"];
export const reward = {quick:10, picture:25};
const storagePrefix = "nusaverse-progress:";
const accounts = new Map();
let displayedUser;

function emptyProgress() {
  return {answered:{quick:[], picture:[]}, badges:[], lastExplore:null, lastChallenge:null};
}

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    console.warn("Could not read cached progress.", error);
    return null;
  }
}

function stateFor(userId) {
  if (!accounts.has(userId)) {
    const cache = read(storagePrefix + "sync:" + userId);
    const legacy = read(storagePrefix + userId);
    accounts.set(userId, {
      snapshot:cache?.snapshot ?? emptyProgress(),
      pending:cache?.pending ?? emptyProgress(),
      legacy:cache ? null : legacy,
      ready:false,
      issue:"",
    });
  }
  return accounts.get(userId);
}

function persist(userId, state) {
  try {
    localStorage.setItem(storagePrefix + "sync:" + userId, JSON.stringify({
      snapshot:state.snapshot, pending:state.pending,
    }));
  } catch (error) {
    console.warn("Could not save cached progress.", error);
  }
}

function merge(base, change) {
  return {
    answered:Object.fromEntries(modes.map(mode =>
      [mode, [...new Set([...base.answered[mode], ...change.answered[mode]])]],
    )),
    badges:[...new Set([...base.badges, ...change.badges])],
    lastExplore:change.lastExplore ?? base.lastExplore,
    lastChallenge:change.lastChallenge ?? base.lastChallenge,
  };
}

function fromRow(row) {
  if (!row) return emptyProgress();
  return {
    answered:{quick:row.quick_ids, picture:row.picture_ids},
    badges:row.badges,
    lastExplore:row.last_explore,
    lastChallenge:row.last_challenge,
  };
}

function setIssue(userId, state, message) {
  state.issue = message;
  if (session?.user.id === userId) window.dispatchEvent(new Event("progress-sync-status"));
}

async function flush(userId, state) {
  if (state.pushing || !state.ready || session?.user.id !== userId) return;
  const sent = state.pending;
  if (!sent.badges.length && !modes.some(mode => sent.answered[mode].length) &&
      !fields.some(field => sent[field])) return;

  state.pushing = true;
  let successful = false;
  try {
    const {data, error} = await client.rpc("merge_learning_progress", {
      p_quick_ids:sent.answered.quick,
      p_picture_ids:sent.answered.picture,
      p_badges:sent.badges,
      p_last_explore:sent.lastExplore,
      p_last_challenge:sent.lastChallenge,
    }).abortSignal(AbortSignal.timeout(8000));
    if (error) throw error;
    state.snapshot = fromRow(data);
    state.pending = {
      answered:Object.fromEntries(modes.map(mode =>
        [mode, state.pending.answered[mode].filter(id => !sent.answered[mode].includes(id))],
      )),
      badges:state.pending.badges.filter(id => !sent.badges.includes(id)),
      lastExplore:state.pending.lastExplore === sent.lastExplore ? null : state.pending.lastExplore,
      lastChallenge:state.pending.lastChallenge === sent.lastChallenge ? null : state.pending.lastChallenge,
    };
    persist(userId, state);
    setIssue(userId, state, "");
    successful = true;
  } catch (error) {
    console.warn("Progress sync failed.", error);
    setIssue(userId, state, "Progress is waiting to sync. Try again when you are online.");
  } finally {
    state.pushing = false;
    if (successful) void flush(userId, state);
  }
}

export function progressStatus() {
  return session?.user.id ? stateFor(session.user.id).issue : "";
}

export function pauseProgress() {
  displayedUser = undefined;
}

export function prepareProgress() {
  const userId = session.user.id;
  const state = stateFor(userId);
  if (displayedUser !== userId) {
    displayedUser = userId;
    if (!state.pushing) state.ready = false;
  }
  if (state.ready) {
    void flush(userId, state);
    return null;
  }
  if (state.loading) return state.loading;

  state.loading = (async () => {
    try {
      const {data, error} = await client.from("learning_progress")
        .select("quick_ids, picture_ids, badges, last_explore, last_challenge")
        .eq("user_id", userId)
        .abortSignal(AbortSignal.timeout(5000))
        .maybeSingle();
      if (error) throw error;
      state.snapshot = fromRow(data);
      setIssue(userId, state, "");
    } catch (error) {
      console.warn("Could not load progress from Supabase.", error);
      setIssue(userId, state, "Cloud progress is unavailable. Showing progress saved on this device.");
    } finally {
      if (state.legacy) {
        const old = state.legacy;
        state.pending = merge({
          ...old,
          lastExplore:state.snapshot.lastExplore ? null : old.lastExplore,
          lastChallenge:state.snapshot.lastChallenge ? null : old.lastChallenge,
        }, state.pending);
        state.legacy = null;
      }
      persist(userId, state);
      state.ready = true;
      state.loading = null;
      void flush(userId, state);
    }
  })();
  return state.loading;
}

export function getProgress() {
  const state = stateFor(session.user.id);
  return merge(state.snapshot, state.pending);
}

export function recentPointAwards() {
  const items = read(storagePrefix + "awards:" + session.user.id);
  return Array.isArray(items) ? items : [];
}

export function saveProgress(change) {
  const userId = session.user.id;
  const state = stateFor(userId);
  const previous = getProgress();
  const updated = structuredClone(previous);
  change(updated);
  const delta = emptyProgress();
  for (const mode of modes) {
    delta.answered[mode] = updated.answered[mode].filter(id => !previous.answered[mode].includes(id));
  }
  delta.badges = updated.badges.filter(id => !previous.badges.includes(id));
  for (const field of fields) {
    if (JSON.stringify(updated[field]) !== JSON.stringify(previous[field])) delta[field] = updated[field];
  }
  const awards = modes.flatMap(mode => [...new Set(delta.answered[mode])].map(id => ({mode,id})));
  if (awards.length) {
    try {
      localStorage.setItem(storagePrefix + "awards:" + userId,
        JSON.stringify([...awards.reverse(), ...recentPointAwards()].slice(0, 56)));
    } catch (error) {
      console.warn("Could not save recent point awards.", error);
    }
  }
  state.pending = merge(state.pending, delta);
  persist(userId, state);
  void flush(userId, state);
}

window.addEventListener("online", () => {
  if (!session?.user.id) return;
  const state = stateFor(session.user.id);
  if (state.issue && !state.pushing) state.ready = false;
  void prepareProgress();
});

export function score(progress = getProgress()) {
  return modes.reduce((sum, mode) => sum + new Set(progress.answered[mode]).size * reward[mode], 0);
}

export function unlocks(points) {
  return Math.min(16, Math.floor(points / pieceCost));
}
