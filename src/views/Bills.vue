<template>
  <div class="page-container">
    <!-- 头部 -->
    <header class="page-header">
      <button class="icon-btn" @click="toggleMenu">☰</button>
      <div class="month-selector">
        <button class="arrow-btn" @click="prevMonth">&lt;</button>
        <span class="month-text">{{ currentYear }}年{{ currentMonth + 1 }}月</span>
        <button class="arrow-btn" @click="nextMonth">&gt;</button>
      </div>
      <div class="header-actions">
        <button class="icon-btn">🔍</button>
        <button class="icon-btn">🕐</button>
      </div>
    </header>

    <!-- 月度统计 -->
    <div class="monthly-stats">
      <div class="balance-row">
        <span class="balance-amount" :class="{ hidden: hideAmount }">
          {{ hideAmount ? '****' : formatMoney(monthlyBalance) }}
        </span>
        <button class="eye-btn" @click="hideAmount = !hideAmount">
          {{ hideAmount ? '👁️' : '👁️‍🗨️' }}
        </button>
      </div>
      <div class="balance-label">月度结余 {{ hideAmount ? '****' : formatMoney(monthlyBalance) }}</div>
    </div>

    <!-- 趋势图 -->
    <div class="chart-container">
      <Bar :data="chartData" :options="chartOptions" style="height: 100px;" />
    </div>

    <!-- 交易列表 -->
    <div class="transaction-list" v-if="monthTransactions.length > 0">
      <div 
        v-for="group in groupedTransactions" 
        :key="group.date" 
        class="transaction-group"
      >
        <div class="group-date">{{ formatDate(group.date) }}</div>
        <div 
          v-for="transaction in group.transactions" 
          :key="transaction.id"
          class="transaction-item"
          @click="viewTransaction(transaction)"
        >
          <div class="transaction-icon" :style="{ background: getCategoryColor(transaction) }">
            {{ getCategoryIcon(transaction) }}
          </div>
          <div class="transaction-info">
            <div class="transaction-category">{{ getCategoryName(transaction) }}</div>
            <div class="transaction-account">{{ getAccountName(transaction) }}</div>
          </div>
          <div class="transaction-amount" :class="transaction.type">
            {{ transaction.type === 'expense' ? '-' : '+' }}{{ formatMoney(transaction.amount) }}
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div class="empty-state" v-else>
      <div class="empty-illustration">
        <span class="empty-icon">📄</span>
      </div>
      <div class="empty-state-title">您的记录为空</div>
      <div class="empty-state-desc">现在就开始吧，从最近的一笔花费开始记账。</div>
      <button class="btn btn-primary" @click="goToRecord">记一笔</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip } from 'chart.js'
import { useTransactionStore } from '@/stores'
import { useCategoryStore } from '@/stores/category'
import { useAccountStore } from '@/stores/account'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip)

const router = useRouter()
const transactionStore = useTransactionStore()
const categoryStore = useCategoryStore()
const accountStore = useAccountStore()

const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth())
const hideAmount = ref(false)

// 获取当月交易
const monthTransactions = computed(() => {
  return transactionStore.getTransactionsByMonth(currentYear.value, currentMonth.value)
})

// 月度统计
const monthlyStats = computed(() => {
  return transactionStore.getMonthlyStats(currentYear.value, currentMonth.value)
})

const monthlyBalance = computed(() => {
  return monthlyStats.value.income - monthlyStats.value.expense
})

// 按日期分组
const groupedTransactions = computed(() => {
  const groups = {}
  monthTransactions.value.forEach(t => {
    const date = new Date(t.date).toLocaleDateString('zh-CN')
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(t)
  })
  return Object.entries(groups).map(([date, transactions]) => ({
    date,
    transactions
  }))
})

// 图表数据
const chartData = computed(() => {
  const months = []
  const data = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(currentYear.value, currentMonth.value - i, 1)
    months.push(`${d.getMonth() + 1}月`)
    const stats = transactionStore.getMonthlyStats(d.getFullYear(), d.getMonth())
    data.push(stats.expense)
  }
  return {
    labels: months,
    datasets: [{
      data,
      backgroundColor: '#00A9A5',
      borderRadius: 4
    }]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { enabled: false }
  },
  scales: {
    x: { display: true, grid: { display: false } },
    y: { display: false }
  }
}

// 方法
function prevMonth() {
  if (currentMonth.value === 0) {
    currentMonth.value = 11
    currentYear.value--
  } else {
    currentMonth.value--
  }
}

function nextMonth() {
  if (currentMonth.value === 11) {
    currentMonth.value = 0
    currentYear.value++
  } else {
    currentMonth.value++
  }
}

function formatMoney(amount) {
  return '¥' + Math.abs(amount).toFixed(2)
}

function formatDate(dateStr) {
  return dateStr
}

function getCategoryIcon(transaction) {
  const category = categoryStore.categories.find(c => c.id === transaction.categoryId)
  return category?.icon || '📁'
}

function getCategoryName(transaction) {
  const category = categoryStore.categories.find(c => c.id === transaction.categoryId)
  return category?.name || '其他'
}

function getCategoryColor(transaction) {
  const category = categoryStore.categories.find(c => c.id === transaction.categoryId)
  return category?.color || '#808080'
}

function getAccountName(transaction) {
  const accountId = transaction.accountId || transaction.fromAccountId
  const account = accountStore.accounts.find(a => a.id === accountId)
  return account?.name || '现金'
}

function goToRecord() {
  router.push('/record')
}

function viewTransaction(transaction) {
  // TODO: 查看交易详情
  console.log('View transaction:', transaction)
}

function toggleMenu() {
  // TODO: 打开侧边菜单
}

onMounted(async () => {
  await Promise.all([
    transactionStore.fetchTransactions(),
    categoryStore.fetchCategories(),
    accountStore.fetchAccounts()
  ])
})
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: #fff;
}

.icon-btn {
  background: none;
  border: none;
  font-size: 20px;
  padding: 8px;
  cursor: pointer;
}

.month-selector {
  display: flex;
  align-items: center;
  gap: 12px;
}

.arrow-btn {
  background: none;
  border: none;
  font-size: 18px;
  padding: 4px 8px;
  cursor: pointer;
  color: var(--text-secondary);
}

.month-text {
  font-size: 16px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 4px;
}

.monthly-stats {
  text-align: center;
  padding: 24px 16px;
  background: #fff;
}

.balance-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.balance-amount {
  font-size: 32px;
  font-weight: 600;
}

.balance-amount.hidden {
  letter-spacing: 4px;
}

.eye-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
}

.balance-label {
  font-size: 14px;
  color: var(--text-muted);
  margin-top: 4px;
}

.chart-container {
  padding: 16px;
  background: #fff;
  margin-bottom: 8px;
}

.transaction-list {
  background: #fff;
}

.transaction-group {
  padding: 0 16px;
}

.group-date {
  font-size: 13px;
  color: var(--text-muted);
  padding: 12px 0 8px;
  border-bottom: 1px solid var(--border-color);
}

.transaction-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
}

.transaction-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  margin-right: 12px;
}

.transaction-info {
  flex: 1;
}

.transaction-category {
  font-size: 15px;
  font-weight: 500;
}

.transaction-account {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}

.transaction-amount {
  font-size: 16px;
  font-weight: 600;
}

.transaction-amount.expense {
  color: var(--expense-color);
}

.transaction-amount.income {
  color: var(--income-color);
}

.empty-illustration {
  margin-bottom: 16px;
}

.empty-icon {
  font-size: 80px;
}
</style>
