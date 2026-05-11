<template>
  <div class="account-picker-overlay" @click.self="$emit('close')">
    <div class="account-picker">
      <div class="picker-header">
        <span class="picker-title">选择账户</span>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>
      <div class="account-list">
        <div 
          v-for="account in accounts" 
          :key="account.id"
          class="account-item"
          @click="$emit('select', account)"
        >
          <div class="account-icon" :style="{ background: account.color }">
            {{ account.icon }}
          </div>
          <div class="account-info">
            <div class="account-name">{{ account.name }}</div>
            <div class="account-balance">¥{{ account.balance.toFixed(2) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  accounts: {
    type: Array,
    default: () => []
  }
})

defineEmits(['select', 'close'])
</script>

<style scoped>
.account-picker-overlay {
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

.account-picker {
  width: 100%;
  background: #fff;
  border-radius: 16px 16px 0 0;
  max-height: 70vh;
  overflow-y: auto;
}

.picker-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
}

.picker-title {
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

.account-list {
  padding: 8px 0;
}

.account-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  cursor: pointer;
}

.account-item:active {
  background: #f5f5f5;
}

.account-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  margin-right: 12px;
}

.account-info {
  flex: 1;
}

.account-name {
  font-size: 15px;
  font-weight: 500;
}

.account-balance {
  font-size: 13px;
  color: var(--text-muted);
  margin-top: 2px;
}
</style>
