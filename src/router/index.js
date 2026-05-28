import { createRouter, createWebHistory } from "vue-router";
import ClazzView from "../views/clazz/index.vue";
import DeptView from "../views/dept/index.vue";
import EmpView from "@/views/emp/index.vue";
import HomeView from "@/views/index/index.vue";
import LogView from "@/views/log/index.vue";
import LoginView from "@/views/login/index.vue";
import EmpReportView from "@/views/report/emp/index.vue";
import StuReportView from "@/views/report/stu/index.vue";
import StuView from "@/views/stu/index.vue";
import LayoutView from "@/views/layout/index.vue";

const routes = [
  {
    path: "/",
    name: "layout",
    component: LayoutView,
    children: [
      {
        path: "/",
        name: "home",
        component: HomeView,
      },
      {
        path: "/clazz",
        name: "clazz",
        component: ClazzView,
      },
      {
        path: "/dept",
        name: "dept",
        component: DeptView,
      },
      {
        path: "/emp",
        name: "emp",
        component: EmpView,
      },
      {
        path: "/stu",
        name: "stu",
        component: StuView,
      },
      {
        path: "/report/log",
        name: "log",
        component: LogView,
      },
      {
        path: "/report/emp",
        name: "empReport",
        component: EmpReportView,
      },
      {
        path: "/report/stu",
        name: "stuReport",
        component: StuReportView,
      },
    ],
  },
  {
    path: "/login",
    name: "login",
    component: LoginView,
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
