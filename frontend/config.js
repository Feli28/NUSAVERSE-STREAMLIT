import {imageAsset} from "./image-assets.js";
import {configuration} from "./bridge.js";

export const config = await configuration;
config.homeBannerUrl = imageAsset("assets/home-banner.webp");

const parentUrl = new URL(window.parent.location.href);
const mode = parentUrl.searchParams.get("auth");
if (mode === "confirm" || mode === "recovery") {
  const componentUrl = new URL(location.href);
  componentUrl.search = parentUrl.search;
  componentUrl.hash = parentUrl.hash;
  history.replaceState(null, "", componentUrl.href);
  parentUrl.searchParams.delete("auth");
  parentUrl.searchParams.delete("error");
  parentUrl.searchParams.delete("error_code");
  parentUrl.searchParams.delete("error_description");
  parentUrl.hash = "";
  window.parent.history.replaceState(window.parent.history.state, "", parentUrl.href);
}
