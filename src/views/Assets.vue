<template>
  <div class="page-container">
    <!-- 头部 -->
    <header class="page-header">
      <span></span>
      <span class="page-title">资产</span>
      <button class="icon-btn" @click="goToAddAccount">+</button>
    </header>

    <!-- 资产总览 -->
    <div class="assets-overview">
      <div class="overview-label">资产总额</div>
      <div class="overview-amount">{{ formatMoney(accountStore.totalAssets) }}</div>
      <div class="overview-change">
        <span class="change-label">较上月</span>
        <span class="change-value positive">+¥0.00</span>
      </div>
    </div>

    <!-- 资产趋势 -->
    <div class="chart-section card">
      <div class="section-title">资产趋势</div>
      <Line :data="chartData" :options="chartOptions" style="height: 150px;" />
    </div>

    <!-- 资产分类 -->
    <div class="assets-section card">
      <div class="section-title">资产分类</div>
      <div class="category-list">
        <div 
          v-for="type in assetTypesWithBalance" 
          :key="type.key"
          class="category-item"
          @click="viewCategory(type)"
        >
          <div class="category-icon" :style="{ background: type.color }">
            {{ type.icon }}
          </div>
          <div class="category-info">
            <div class="category-name">{{ type.name }}</div>
            <div class="category-count">{{ type.count }}个账户</div>
          </div>
          <div class="category-balance">{{ formatMoney(type.balance) }}</div>
          <span class="category-arrow">></span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Line } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler } from 'chart.js'
import { useAccountStore, accountTypes } from '@/stores/account'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler)

const router = useRouter()
const accountStore = useAccountStore()

// 排除负债类型
const assetTypes = computed(() => {
  return accountTypes.filter(t => t.key !== 'liability')
})

// 带余额的资产类型
const assetTypesWithBalance = computed(() => {
  return assetTypes.value.map(type => {
    const accounts = accountStore.accountsByType[type.key] || []
    return {
      ...type,
      balance: accounts.reduce((sum, a) => sum + a.balance, 0),
      count: accounts.length
    }
  }).filter(t => t.count > 0 || t.key === 'daily')
})

// 图表数据
const chartData = computed(() => {
  const labels = []
  const data = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    labels.push(`${d.getMonth() + 1}月`)
    data.push(accountStore.totalAssets)
  }
  return {
    labels,
    datasets: [{
      data,
      borderColor: '#00A9A5',
      backgroundColor: 'rgba(0, 169, 165, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 2
    }]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false }
  },
  scales: {
    x: { 
      grid: { display: false },
      ticks: { font: { size: 11 } }
    },
    y: { 
      display: false
    }
  }
}

function formatMoney(amount) {
  return '¥' + amount.toFixed(2)
}

function viewCategory(type) {
  console.log('View category:', type)
}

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

.assets-overview {
  text-align: center;
  padding: 32px 16px;
  background: #fff;
}

.overview-label {
  font-size: 14px;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.overview-amount {
  font-size: 36px;
  font-weight: 600;
  margin-bottom: 8px;
}

.overview-change {
  font-size: 13px;
}

.change-label {
  color: var(--text-muted);
  margin-right: 8px;
}

.change-value.positive {
  color: var(--income-color);
}

.change-value.negative {
  color: var(--expense-color);
}

.chart-section {
  margin-top: 12px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 16px;
}

.assets-section {
  margin-top: 12px;
}

.category-list {
  margin: 0 -16px;
}

.category-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  cursor: pointer;
}

.category-item:active {
  background: #f5f5f5;
}

.category-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  margin-right: 12px;
}

.category-info {
  flex: 1;
}

.category-name {
  font-size: 15px;
  font-weight: 500;
}

.category-count {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}

.category-balance {
  font-size: 15px;
  font-weight: 500;
  margin-right: 8px;
}

.category-arrow {
  color: var(--text-muted);
}
</style>
