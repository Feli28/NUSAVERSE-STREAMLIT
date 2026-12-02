const origin = location.origin;
let resolveConfig;
export const configuration = new Promise(resolve => { resolveConfig = resolve; });
let pending;

function send(type, fields = {}) {
  window.parent.postMessage({isStreamlitMessage:true, type, ...fields}, origin);
}

window.addEventListener("message", event => {
  if (event.source !== window.parent || event.origin !== origin || event.data?.type !== "streamlit:render") return;
  const {config, response} = event.data.args;
  resolveConfig(config);
  if (response && pending?.id === response.id) {
    const {finish} = pending;
    send("streamlit:setComponentValue", {value:null, dataType:"json"});
    finish(response);
  }
});

export function predictInStreamlit(image, token, signal) {
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const id = crypto.randomUUID();
    const abort = () => {
      if (pending?.id === id) {
        pending = undefined;
        send("streamlit:setComponentValue", {value:null, dataType:"json"});
      }
      reject(signal.reason);
    };
    signal.addEventListener("abort", abort, {once:true});
    pending = {
      id,
      finish(result) {
        signal.removeEventListener("abort", abort);
        pending = undefined;
        resolve(result);
      },
    };
    send("streamlit:setComponentValue", {value:{type:"predict", id, image, token}, dataType:"json"});
  });
}

const root = document.querySelector("#app");
new ResizeObserver(() => {
  const marginBottom = parseFloat(getComputedStyle(root).marginBottom) || 0;
  const height = Math.ceil(root.offsetTop + root.offsetHeight + marginBottom);
  send("streamlit:setFrameHeight", {height});
}).observe(root);
send("streamlit:componentReady", {apiVersion:1});
