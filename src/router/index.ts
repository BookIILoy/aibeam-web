import { createRouter, createWebHistory } from 'vue-router';
import ReportView   from '@/views/ReportView.vue';
import NotFoundView from '@/views/NotFoundView.vue';

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/report/:id', component: ReportView },
    { path: '/:pathMatch(.*)*', component: NotFoundView },
  ],
});
