<template>
  <div class="page-container">
    <!-- 头部 -->
    <header class="page-header">
      <span></span>
      <span class="page-title">更多</span>
      <span></span>
    </header>

    <!-- 功能列表 -->
    <div class="menu-section">
      <div class="menu-item" @click="goToBudget">
        <span class="menu-icon">📊</span>
        <span class="menu-label">预算管理</span>
        <span class="menu-arrow">></span>
      </div>
      <div class="menu-item" @click="exportData">
        <span class="menu-icon">📤</span>
        <span class="menu-label">导出数据</span>
        <span class="menu-arrow">></span>
      </div>
      <div class="menu-item" @click="importData">
        <span class="menu-icon">📥</span>
        <span class="menu-label">导入数据</span>
        <span class="menu-arrow">></span>
      </div>
    </div>

    <div class="menu-section">
      <div class="menu-item" @click="showThemePicker = true">
        <span class="menu-icon">🎨</span>
        <span class="menu-label">主题设置</span>
        <span class="menu-value">{{ themeName }}</span>
        <span class="menu-arrow">></span>
      </div>
      <div class="menu-item" @click="showCurrencyPicker = true">
        <span class="menu-icon">💱</span>
        <span class="menu-label">货币单位</span>
        <span class="menu-value">{{ currency }}</span>
        <span class="menu-arrow">></span>
      </div>
      <div class="menu-item">
        <span class="menu-icon">🔔</span>
        <span class="menu-label">提醒通知</span>
        <div class="toggle-switch" :class="{ active: notifications }" @click.stop="notifications = !notifications">
          <div class="toggle-thumb"></div>
        </div>
      </div>
    </div>

    <div class="menu-section">
      <div class="menu-item" @click="clearData">
        <span class="menu-icon">🗑️</span>
        <span class="menu-label danger">清除所有数据</span>
        <span class="menu-arrow">></span>
      </div>
    </div>

    <!-- 关于 -->
    <div class="about-section">
      <div class="app-name">个人资产管理</div>
      <div class="app-version">版本 1.0.0</div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import db from '@/db'

const router = useRouter()

const themeName = ref('浅色')
const currency = ref('CNY ¥')
const notifications = ref(true)
const showThemePicker = ref(false)
const showCurrencyPicker = ref(false)

function goToBudget() {
  // TODO: 跳转到预算管理页面
  alert('预算管理功能开发中...')
}

async function exportData() {
  try {
    const transactions = await db.transactions.toArray()
    const accounts = await db.accounts.toArray()
    const categories = await db.categories.toArray()
    const debts = await db.debts.toArray()

    const data = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      transactions,
      accounts,
      categories,
      debts
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `asset-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)

    alert('数据导出成功！')
  } catch (error) {
    alert('导出失败：' + error.message)
  }
}

function importData() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = async (e) => {
    try {
      const file = e.target.files[0]
      const text = await file.text()
      const data = JSON.parse(text)

      if (data.transactions) {
        await db.transactions.clear()
        await db.transactions.bulkAdd(data.transactions)
      }
      if (data.accounts) {
        await db.accounts.clear()
        await db.accounts.bulkAdd(data.accounts)
      }
      if (data.categories) {
        await db.categories.clear()
        await db.categories.bulkAdd(data.categories)
      }
      if (data.debts) {
        await db.debts.clear()
        await db.debts.bulkAdd(data.debts)
      }

      alert('数据导入成功！')
      window.location.reload()
    } catch (error) {
      alert('导入失败：' + error.message)
    }
  }
  input.click()
}

async function clearData() {
  if (confirm('确定要清除所有数据吗？此操作不可恢复！')) {
    await Promise.all([
      db.transactions.clear(),
      db.accounts.clear(),
      db.categories.clear(),
      db.debts.clear(),
      db.budgets.clear(),
      db.repayments.clear()
    ])
    alert('数据已清除')
    window.location.reload()
  }
}
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: #fff;
}

.menu-section {
  background: #fff;
  margin-top: 12px;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  cursor: pointer;
}

.menu-item:active {
  background: #f5f5f5;
}

.menu-icon {
  font-size: 20px;
  margin-right: 12px;
}

.menu-label {
  flex: 1;
  font-size: 15px;
}

.menu-label.danger {
  color: var(--expense-color);
}

.menu-value {
  font-size: 14px;
  color: var(--text-muted);
  margin-right: 8px;
}

.menu-arrow {
  color: var(--text-muted);
}

.toggle-switch {
  width: 48px;
  height: 28px;
  background: #ddd;
  border-radius: 14px;
  position: relative;
  cursor: pointer;
  transition: background 0.2s;
}

.toggle-switch.active {
  background: var(--accent-color);
}

.toggle-thumb {
  width: 24px;
  height: 24px;
  background: #fff;
  border-radius: 50%;
  position: absolute;
  top: 2px;
  left: 2px;
  transition: left 0.2s;
}

.toggle-switch.active .toggle-thumb {
  left: 22px;
}

.about-section {
  text-align: center;
  padding: 40px 16px;
}

.app-name {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 4px;
}

.app-version {
  font-size: 13px;
  color: var(--text-muted);
}
</style>
