import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Bills',
    component: () => import('@/views/Bills.vue'),
    meta: { title: '账单', tab: 0 }
  },
  {
    path: '/assets',
    name: 'Assets',
    component: () => import('@/views/Assets.vue'),
    meta: { title: '资产', tab: 1 }
  },
  {
    path: '/wallet',
    name: 'Wallet',
    component: () => import('@/views/Wallet.vue'),
    meta: { title: '钱包', tab: 2 }
  },
  {
    path: '/debt',
    name: 'Debt',
    component: () => import('@/views/Debt.vue'),
    meta: { title: '债务', tab: 3 }
  },
  {
    path: '/more',
    name: 'More',
    component: () => import('@/views/More.vue'),
    meta: { title: '更多', tab: 4 }
  },
  {
    path: '/record',
    name: 'Record',
    component: () => import('@/views/Record.vue'),
    meta: { title: '记一笔', hideTab: true }
  },
  {
    path: '/add-account',
    name: 'AddAccount',
    component: () => import('@/views/AddAccount.vue'),
    meta: { title: '添加账户', hideTab: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
