import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import App from "./App.vue";
import "./style.css";
import "./merchant-workspace.css";
import { applyTheme, storedTheme } from "./theme";
import { capturePromotionPrefill } from "./referral";
import { installDocumentBoundary202 } from "./document-boundary202";
// Apply the remembered colour theme before anything renders.
applyTheme(storedTheme());
// Strip bearer prefill before constructing router history or issuing requests.
capturePromotionPrefill();
const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (
      to.path.startsWith("/merchant/") &&
      from.matched.length &&
      to.path !== from.path
    )
      return { top: 0 };
  },
  routes: [
    { path: "/admin", redirect: "/admin/dashboard" },
    { path: "/merchant", redirect: "/merchant/dashboard" },
    { path: "/:pathMatch(.*)*", component: { template: "<span />" } },
  ],
});
installDocumentBoundary202(router);
const app = createApp(App).use(router);
// Resolve the initial merchant path before consuming the registration prefill.
void router.isReady().then(() => app.mount("#app"));
