<template>
  <div class="record-page">
    <!-- 头部 -->
    <header class="page-header">
      <button class="back-btn" @click="goBack">←</button>
      <span class="page-title">记一笔</span>
      <button class="icon-btn">⚙️</button>
    </header>

    <!-- 类型切换 -->
    <div class="type-tabs">
      <button 
        v-for="type in types" 
        :key="type.key"
        class="type-tab"
        :class="{ active: transactionType === type.key }"
        @click="transactionType = type.key"
      >
        {{ type.label }}
      </button>
    </div>

    <!-- 分类选择 -->
    <div class="category-section">
      <div class="category-grid">
        <div 
          v-for="category in currentCategories" 
          :key="category.id"
          class="category-item"
          :class="{ selected: selectedCategory?.id === category.id }"
          @click="selectCategory(category)"
        >
          <div class="category-icon" :style="{ background: category.color }">
            {{ category.icon }}
          </div>
          <div class="category-name">{{ category.name }}</div>
        </div>
      </div>
    </div>

    <!-- 表单 -->
    <div class="form-section">
      <!-- 支出/收入表单 -->
      <template v-if="transactionType !== 'transfer'">
        <div class="form-row" @click="showAccountPicker = true">
          <span class="form-icon">💰</span>
          <span class="form-label">账户</span>
          <span class="form-value">{{ selectedAccount?.name || '现金' }}</span>
          <span class="form-arrow">></span>
        </div>
      </template>

      <!-- 转账表单 -->
      <template v-else>
        <div class="form-row" @click="showFromAccountPicker = true">
          <span class="form-icon">📤</span>
          <span class="form-label">转出</span>
          <span class="form-value">{{ fromAccount?.name || '外部账户' }}</span>
          <span class="form-arrow">></span>
        </div>
        <div class="form-row" @click="showToAccountPicker = true">
          <span class="form-icon">📥</span>
          <span class="form-label">转入</span>
          <span class="form-value">{{ toAccount?.name || '现金' }}</span>
          <span class="form-arrow">></span>
        </div>
      </template>

      <div class="form-row" @click="showDatePicker = true">
        <span class="form-icon">📅</span>
        <span class="form-label">日期</span>
        <span class="form-value">{{ formatDate(selectedDate) }}</span>
        <span class="yesterday-hint" v-if="isYesterday">昨天?</span>
        <span class="form-arrow">></span>
      </div>

      <div class="form-row">
        <span class="form-icon">🚩</span>
        <span class="form-label">备注</span>
        <input 
          v-model="note" 
          type="text" 
          placeholder="备注（可不填）" 
          class="note-input"
        />
      </div>
    </div>

    <!-- 金额显示 -->
    <div class="amount-display">
      <span class="currency">¥</span>
      <span class="amount-value">{{ displayAmount }}</span>
    </div>

    <!-- 数字键盘 -->
    <div class="keypad">
      <button v-for="key in keypadKeys" :key="key" class="key" :class="getKeyClass(key)" @click="handleKeyPress(key)">
        {{ key }}
      </button>
    </div>

    <!-- 账户选择器 -->
    <AccountPicker 
      v-if="showAccountPicker || showFromAccountPicker || showToAccountPicker"
      :accounts="accounts"
      @select="onAccountSelect"
      @close="closeAccountPicker"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCategoryStore } from '@/stores/category'
import { useAccountStore } from '@/stores/account'
import { useTransactionStore } from '@/stores'
import AccountPicker from '@/components/AccountPicker.vue'

const router = useRouter()
const categoryStore = useCategoryStore()
const accountStore = useAccountStore()
const transactionStore = useTransactionStore()

const types = [
  { key: 'expense', label: '支出' },
  { key: 'income', label: '收入' },
  { key: 'transfer', label: '转账' }
]

const transactionType = ref('expense')
const selectedCategory = ref(null)
const selectedAccount = ref(null)
const fromAccount = ref(null)
const toAccount = ref(null)
const selectedDate = ref(new Date())
const note = ref('')
const amount = ref('0')

const showAccountPicker = ref(false)
const showFromAccountPicker = ref(false)
const showToAccountPicker = ref(false)

const keypadKeys = ['1', '2', '3', '⌫', '4', '5', '6', '+', '7', '8', '9', '-', '再记', '0', '.', '保存']

// 当前分类列表
const currentCategories = computed(() => {
  if (transactionType.value === 'expense') {
    return categoryStore.expenseCategories
  } else if (transactionType.value === 'income') {
    return categoryStore.incomeCategories
  }
  return []
})

// 账户列表
const accounts = computed(() => accountStore.accounts)

// 显示金额
const displayAmount = computed(() => {
  return amount.value
})

// 是否昨天
const isYesterday = computed(() => {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return selectedDate.value.toDateString() === yesterday.toDateString()
})

// 选择分类
function selectCategory(category) {
  selectedCategory.value = category
}

// 账户选择
function onAccountSelect(account) {
  if (showAccountPicker.value) {
    selectedAccount.value = account
  } else if (showFromAccountPicker.value) {
    fromAccount.value = account
  } else if (showToAccountPicker.value) {
    toAccount.value = account
  }
  closeAccountPicker()
}

function closeAccountPicker() {
  showAccountPicker.value = false
  showFromAccountPicker.value = false
  showToAccountPicker.value = false
}

// 键盘按键样式
function getKeyClass(key) {
  if (key === '保存') return 'key-save'
  if (key === '再记') return 'key-again'
  if (['⌫', '+', '-'].includes(key)) return 'key-operator'
  return ''
}

// 处理键盘按键
function handleKeyPress(key) {
  if (key === '⌫') {
    // 退格
    if (amount.value.length > 1) {
      amount.value = amount.value.slice(0, -1)
    } else {
      amount.value = '0'
    }
  } else if (key === '保存') {
    saveTransaction()
  } else if (key === '再记') {
    saveTransaction(true)
  } else if (key === '+' || key === '-') {
    // 运算符（简化处理，直接追加）
    if (!amount.value.endsWith('+') && !amount.value.endsWith('-')) {
      amount.value += key
    }
  } else if (key === '.') {
    // 小数点
    const parts = amount.value.split(/[+-]/)
    const lastPart = parts[parts.length - 1]
    if (!lastPart.includes('.')) {
      amount.value += '.'
    }
  } else {
    // 数字
    if (amount.value === '0') {
      amount.value = key
    } else {
      amount.value += key
    }
  }
}

// 计算金额
function calculateAmount() {
  try {
    // 简单计算表达式
    const result = eval(amount.value)
    return Math.abs(parseFloat(result) || 0)
  } catch {
    return parseFloat(amount.value) || 0
  }
}

// 保存交易
async function saveTransaction(keepAdding = false) {
  const finalAmount = calculateAmount()
  if (finalAmount <= 0) {
    alert('请输入金额')
    return
  }

  const data = {
    type: transactionType.value,
    amount: finalAmount,
    date: selectedDate.value,
    note: note.value
  }

  if (transactionType.value === 'transfer') {
    data.fromAccountId = fromAccount.value?.id
    data.toAccountId = toAccount.value?.id
  } else {
    data.categoryId = selectedCategory.value?.id
    data.accountId = selectedAccount.value?.id
  }

  await transactionStore.addTransaction(data)

  if (keepAdding) {
    // 继续记账，重置表单
    amount.value = '0'
    note.value = ''
  } else {
    goBack()
  }
}

function formatDate(date) {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function goBack() {
  router.back()
}

onMounted(async () => {
  await Promise.all([
    categoryStore.fetchCategories(),
    accountStore.fetchAccounts()
  ])
  // 默认选择第一个分类
  if (currentCategories.value.length > 0) {
    selectedCategory.value = currentCategories.value[0]
  }
  // 默认选择第一个账户
  if (accounts.value.length > 0) {
    selectedAccount.value = accounts.value[0]
  }
})
</script>

<style scoped>
.record-page {
  min-height: 100vh;
  background: #fff;
  display: flex;
  flex-direction: column;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
}

.back-btn {
  background: none;
  border: none;
  font-size: 24px;
  padding: 4px 8px;
  cursor: pointer;
}

.icon-btn {
  background: none;
  border: none;
  font-size: 20px;
  padding: 8px;
  cursor: pointer;
}

.type-tabs {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 0 16px 16px;
}

.type-tab {
  padding: 8px 20px;
  border: none;
  border-radius: 20px;
  background: #f5f5f5;
  font-size: 14px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.type-tab.active {
  background: #fff;
  color: var(--text-primary);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.category-section {
  padding: 0 16px;
  max-height: 200px;
  overflow-y: auto;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px;
  cursor: pointer;
}

.category-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  margin-bottom: 4px;
  transition: all 0.2s;
}

.category-item.selected .category-icon {
  box-shadow: 0 0 0 2px var(--accent-color);
}

.category-name {
  font-size: 12px;
  color: var(--text-secondary);
}

.form-section {
  padding: 16px;
  border-top: 1px solid var(--border-color);
}

.form-row {
  display: flex;
  align-items: center;
  padding: 14px 0;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
}

.form-icon {
  font-size: 18px;
  margin-right: 12px;
}

.form-label {
  color: var(--text-secondary);
  font-size: 14px;
  min-width: 40px;
}

.form-value {
  flex: 1;
  text-align: right;
  font-size: 15px;
}

.form-arrow {
  color: var(--text-muted);
  margin-left: 8px;
}

.yesterday-hint {
  color: var(--accent-color);
  font-size: 13px;
  margin-left: 8px;
}

.note-input {
  flex: 1;
  border: none;
  text-align: right;
  font-size: 15px;
  outline: none;
}

.note-input::placeholder {
  color: var(--text-muted);
}

.amount-display {
  padding: 20px;
  text-align: right;
}

.currency {
  font-size: 20px;
  margin-right: 4px;
}

.amount-value {
  font-size: 36px;
  font-weight: 600;
}

.keypad {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  background: var(--border-color);
  margin-top: auto;
}

.key {
  padding: 18px;
  border: none;
  background: #fff;
  font-size: 20px;
  cursor: pointer;
  transition: background 0.1s;
}

.key:active {
  background: #f5f5f5;
}

.key-operator {
  color: var(--text-secondary);
}

.key-save {
  background: var(--accent-color) !important;
  color: #fff;
  font-weight: 500;
}

.key-again {
  font-size: 14px;
  color: var(--text-secondary);
}
</style>
