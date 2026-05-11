<template>
  <nav class="tab-bar">
    <router-link 
      v-for="(tab, index) in tabs" 
      :key="tab.path"
      :to="tab.path"
      class="tab-item"
      :class="{ active: currentTab === index }"
    >
      <span class="tab-icon">{{ tab.icon }}</span>
      <span class="tab-label">{{ tab.label }}</span>
    </router-link>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const tabs = [
  { path: '/', label: '账单', icon: '📋' },
  { path: '/assets', label: '资产', icon: '📊' },
  { path: '/wallet', label: '钱包', icon: '💰' },
  { path: '/debt', label: '债务', icon: '💳' },
  { path: '/more', label: '更多', icon: '⚙️' }
]

const currentTab = computed(() => {
  return tabs.findIndex(tab => tab.path === route.path)
})
</script>

<style scoped>
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-around;
  border-top: 1px solid var(--border-color);
  z-index: 1000;
  padding-bottom: env(safe-area-inset-bottom);
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  text-decoration: none;
  color: var(--text-muted);
  transition: all 0.2s;
}

.tab-item.active {
  color: var(--text-primary);
}

.tab-icon {
  font-size: 22px;
  margin-bottom: 2px;
}

.tab-label {
  font-size: 11px;
  font-weight: 500;
}

.tab-item.active .tab-icon {
  transform: scale(1.1);
}
</style>
