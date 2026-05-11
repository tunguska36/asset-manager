<template>
  <router-view v-slot="{ Component }">
    <keep-alive>
      <component :is="Component" />
    </keep-alive>
  </router-view>
  
  <!-- 底部导航 -->
  <TabBar v-if="!$route.meta.hideTab" />
  
  <!-- 浮动按钮 -->
  <FloatingButton v-if="!$route.meta.hideTab" @click="goToRecord" />
</template>

<script setup>
import { useRouter } from 'vue-router'
import TabBar from '@/components/TabBar.vue'
import FloatingButton from '@/components/FloatingButton.vue'

const router = useRouter()

function goToRecord() {
  router.push('/record')
}
</script>

<style>
/* 确保页面内容不被底部导航遮挡 */
.page-with-tab {
  padding-bottom: 80px;
}
</style>
