<template>
  <div class="add-account-page">
    <!-- 头部 -->
    <header class="page-header">
      <button class="back-btn" @click="goBack">←</button>
      <span class="page-title">选择类型</span>
      <span></span>
    </header>

    <!-- 类型列表 -->
    <div class="type-list">
      <div 
        v-for="type in accountTypes" 
        :key="type.key"
        class="type-item"
        @click="selectType(type)"
      >
        <div class="type-icon" :style="{ background: type.color }">
          {{ type.icon }}
        </div>
        <div class="type-info">
          <div class="type-name">{{ type.name }}</div>
          <div class="type-desc">{{ type.description }}</div>
        </div>
      </div>
    </div>

    <!-- 添加表单弹窗 -->
    <div v-if="showForm" class="form-overlay" @click.self="showForm = false">
      <div class="form-modal">
        <div class="form-header">
          <span class="form-title">添加{{ selectedType?.name }}</span>
          <button class="close-btn" @click="showForm = false">✕</button>
        </div>
        <div class="form-body">
          <div class="form-group">
            <label>账户名称</label>
            <input v-model="accountName" type="text" placeholder="请输入账户名称" />
          </div>
          <div class="form-group">
            <label>初始余额</label>
            <input v-model="initialBalance" type="number" placeholder="0.00" />
          </div>
          <div class="form-group">
            <label>图标</label>
            <div class="icon-grid">
              <div 
                v-for="icon in icons" 
                :key="icon"
                class="icon-option"
                :class="{ selected: selectedIcon === icon }"
                @click="selectedIcon = icon"
              >
                {{ icon }}
              </div>
            </div>
          </div>
        </div>
        <div class="form-footer">
          <button class="btn btn-primary" @click="saveAccount">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAccountStore, accountTypes } from '@/stores/account'

const router = useRouter()
const accountStore = useAccountStore()

const showForm = ref(false)
const selectedType = ref(null)
const accountName = ref('')
const initialBalance = ref(0)
const selectedIcon = ref('💰')

const icons = ['💰', '💳', '🏦', '💵', '💎', '📊', '📈', '📉', '🪙', '💸']

function selectType(type) {
  selectedType.value = type
  selectedIcon.value = type.icon
  accountName.value = ''
  initialBalance.value = 0
  showForm.value = true
}

async function saveAccount() {
  if (!accountName.value.trim()) {
    alert('请输入账户名称')
    return
  }

  await accountStore.addAccount({
    name: accountName.value,
    type: selectedType.value.key,
    icon: selectedIcon.value,
    color: selectedType.value.color,
    balance: parseFloat(initialBalance.value) || 0
  })

  showForm.value = false
  router.back()
}

function goBack() {
  router.back()
}
</script>

<style scoped>
.add-account-page {
  min-height: 100vh;
  background: #fff;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: #f5f5f5;
}

.back-btn {
  background: none;
  border: none;
  font-size: 24px;
  padding: 4px 8px;
  cursor: pointer;
}

.type-list {
  padding: 8px 0;
}

.type-item {
  display: flex;
  align-items: center;
  padding: 16px;
  cursor: pointer;
}

.type-item:active {
  background: #f5f5f5;
}

.type-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  margin-right: 14px;
}

.type-info {
  flex: 1;
}

.type-name {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 4px;
}

.type-desc {
  font-size: 13px;
  color: var(--text-muted);
}

.form-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
}

.form-modal {
  width: 100%;
  background: #fff;
  border-radius: 16px 16px 0 0;
  max-height: 80vh;
  overflow-y: auto;
}

.form-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
}

.form-title {
  font-size: 16px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: var(--text-muted);
  cursor: pointer;
}

.form-body {
  padding: 16px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.form-group input {
  width: 100%;
  padding: 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 16px;
  outline: none;
}

.form-group input:focus {
  border-color: var(--accent-color);
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
}

.icon-option {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  border-radius: 8px;
  cursor: pointer;
  border: 2px solid transparent;
}

.icon-option.selected {
  border-color: var(--accent-color);
  background: rgba(0, 169, 165, 0.1);
}

.form-footer {
  padding: 16px;
  border-top: 1px solid var(--border-color);
}

.form-footer .btn {
  width: 100%;
}
</style>
