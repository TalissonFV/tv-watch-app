import { createRouter, createWebHistory } from "vue-router";
import HomeView from "@/views/HomeView.vue";

// Type declaration for Vite's import.meta.env
declare global {
  interface ImportMeta {
    readonly env: Record<string, string>;
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env?.BASE_URL || "/"),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
    },
    {
      path: "/shows",
      name: "shows",
      component: () => import("@/views/ShowsView.vue"),
    },
    {
      path: "/suggestions",
      name: "suggestions",
      component: () => import("@/views/SuggestionsView.vue"),
    },
    {
      path: "/show/:id",
      name: "show-detail",
      component: () => import("@/views/ShowDetailView.vue"),
    },
  ],
});

export default router;
