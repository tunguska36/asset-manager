<template>
  <div class="page-container">
    <!-- 头部 -->
    <header class="page-header">
      <button class="icon-btn">⚙️</button>
      <span class="page-title">钱包</span>
      <div class="header-actions">
        <button class="icon-btn">🕐</button>
        <button class="icon-btn" @click="goToAddAccount">+</button>
      </div>
    </header>

    <!-- 净资产 -->
    <div class="net-assets">
      <div class="net-label">净资产</div>
      <div class="net-amount-row">
        <span class="net-amount" :class="{ hidden: hideAmount }">
          {{ hideAmount ? '****' : formatMoney(accountStore.netAssets) }}
        </span>
        <button class="eye-btn" @click="hideAmount = !hideAmount">
          {{ hideAmount ? '👁️' : '👁️‍🗨️' }}
        </button>
      </div>
    </div>

    <!-- 趋势图 -->
    <div class="chart-section">
      <Line :data="chartData" :options="chartOptions" style="height: 100px;" />
      <div class="chart-dates">
        <span>{{ dateRange.start }}</span>
        <span>{{ dateRange.end }}</span>
      </div>
    </div>

    <!-- 时间筛选 -->
    <div class="time-filter">
      <button 
        v-for="period in periods" 
        :key="period.key"
        class="period-btn"
        :class="{ active: selectedPeriod === period.key }"
        @click="selectedPeriod = period.key"
      >
        {{ period.label }}
      </button>
    </div>

    <!-- 账户分类 -->
    <div class="account-section">
      <div 
        v-for="type in accountTypesWithAccounts" 
        :key="type.key"
        class="account-type"
      >
        <div class="type-header" @click="toggleType(type.key)">
          <span class="toggle-icon">{{ expandedTypes.includes(type.key) ? '▼' : '▶' }}</span>
          <span class="type-name">{{ type.name }}</span>
          <span class="type-amount">{{ formatMoney(getTypeBalance(type.key)) }}</span>
        </div>
        <div v-if="expandedTypes.includes(type.key)" class="account-list">
          <div 
            v-for="account in type.accounts" 
            :key="account.id"
            class="account-item"
            @click="viewAccount(account)"
          >
            <div class="account-icon" :style="{ background: account.color }">
              {{ account.icon }}
            </div>
            <div class="account-info">
              <div class="account-name">{{ account.name }}</div>
            </div>
            <div class="account-balance">{{ formatMoney(account.balance) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Line } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler } from 'chart.js'
import { useAccountStore, accountTypes } from '@/stores/account'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler)

const router = useRouter()
const accountStore = useAccountStore()

const hideAmount = ref(false)
const selectedPeriod = ref('7d')
const expandedTypes = ref(['daily'])

const periods = [
  { key: '7d', label: '7天' },
  { key: '1m', label: '1月' },
  { key: '3m', label: '3月' },
  { key: '1y', label: '1年' },
  { key: 'thisYear', label: '今年' },
  { key: 'all', label: '全部' }
]

// 日期范围
const dateRange = computed(() => {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - 7)
  return {
    start: `${start.getMonth() + 1}-${start.getDate()}`,
    end: `${end.getMonth() + 1}-${end.getDate()}`
  }
})

// 图表数据
const chartData = computed(() => {
  const labels = []
  const data = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    labels.push(`${d.getMonth() + 1}/${d.getDate()}`)
    data.push(accountStore.netAssets)
  }
  return {
    labels,
    datasets: [{
      data,
      borderColor: '#00A9A5',
      backgroundColor: 'rgba(0, 169, 165, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 0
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
    x: { display: false },
    y: { display: false }
  }
}

// 带账户的类型列表
const accountTypesWithAccounts = computed(() => {
  return accountTypes.map(type => ({
    ...type,
    accounts: accountStore.accountsByType[type.key] || []
  }))
})

// 获取类型余额
function getTypeBalance(typeKey) {
  const accounts = accountStore.accountsByType[typeKey] || []
  return accounts.reduce((sum, a) => sum + a.balance, 0)
}

// 切换类型展开
function toggleType(typeKey) {
  const index = expandedTypes.value.indexOf(typeKey)
  if (index > -1) {
    expandedTypes.value.splice(index, 1)
  } else {
    expandedTypes.value.push(typeKey)
  }
}

// 格式化金额
function formatMoney(amount) {
  return '¥' + amount.toFixed(2)
}

// 查看账户
function viewAccount(account) {
  // TODO: 跳转到账户详情
  console.log('View account:', account)
}

// 添加账户
function goToAddAccount() {
  router.push('/add-account')
}

onMounted(() => {
  accountStore.fetchAccounts()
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

.header-actions {
  display: flex;
  gap: 4px;
}

.net-assets {
  text-align: center;
  padding: 24px 16px;
  background: #fff;
}

.net-label {
  font-size: 14px;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.net-amount-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.net-amount {
  font-size: 36px;
  font-weight: 600;
}

.net-amount.hidden {
  letter-spacing: 4px;
}

.eye-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
}

.chart-section {
  padding: 16px;
  background: #fff;
}

.chart-dates {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 8px;
}

.time-filter {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  background: #fff;
  overflow-x: auto;
}

.period-btn {
  padding: 6px 14px;
  border: none;
  border-radius: 16px;
  background: #f5f5f5;
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  cursor: pointer;
}

.period-btn.active {
  background: var(--primary-color);
  color: #fff;
}

.account-section {
  background: #fff;
  margin-top: 8px;
}

.account-type {
  border-bottom: 1px solid var(--border-color);
}

.type-header {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  cursor: pointer;
}

.toggle-icon {
  font-size: 12px;
  color: var(--text-muted);
  margin-right: 8px;
}

.type-name {
  flex: 1;
  font-size: 15px;
  font-weight: 500;
}

.type-amount {
  font-size: 15px;
  font-weight: 500;
}

.account-list {
  background: #fafafa;
}

.account-item {
  display: flex;
  align-items: center;
  padding: 12px 16px 12px 36px;
  cursor: pointer;
}

.account-item:active {
  background: #f0f0f0;
}

.account-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  margin-right: 12px;
}

.account-info {
  flex: 1;
}

.account-name {
  font-size: 14px;
}

.account-balance {
  font-size: 14px;
  color: var(--text-secondary);
}
</style>
