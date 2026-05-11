<template>
  <div class="page-container">
    <!-- 头部 -->
    <header class="page-header">
      <span></span>
      <span class="page-title">债务</span>
      <div class="header-actions">
        <button class="icon-btn">🕐</button>
        <button class="icon-btn" @click="showAddDebt = true">+</button>
      </div>
    </header>

    <!-- 负债/债权切换 -->
    <div class="debt-tabs">
      <div 
        class="debt-tab"
        :class="{ active: activeTab === 'liability' }"
        @click="activeTab = 'liability'"
      >
        <div class="tab-amount" :class="{ active: activeTab === 'liability' }">
          {{ formatMoney(totalLiability) }}
        </div>
        <div class="tab-label">负债</div>
      </div>
      <div 
        class="debt-tab"
        :class="{ active: activeTab === 'receivable' }"
        @click="activeTab = 'receivable'"
      >
        <div class="tab-amount" :class="{ active: activeTab === 'receivable' }">
          {{ formatMoney(totalReceivable) }}
        </div>
        <div class="tab-label">债权</div>
      </div>
    </div>

    <!-- 债务列表 -->
    <div class="debt-list" v-if="currentDebts.length > 0">
      <div 
        v-for="debt in currentDebts" 
        :key="debt.id"
        class="debt-item"
        @click="viewDebt(debt)"
      >
        <div class="debt-icon">{{ activeTab === 'liability' ? '📉' : '🤝' }}</div>
        <div class="debt-info">
          <div class="debt-name">{{ debt.name }}</div>
          <div class="debt-debtor">{{ debt.debtorName }}</div>
        </div>
        <div class="debt-amount">{{ formatMoney(debt.amount) }}</div>
      </div>
    </div>

    <!-- 空状态 -->
    <div class="empty-state" v-else>
      <div class="empty-illustration">
        <span class="empty-icon">📁</span>
      </div>
      <div class="empty-state-title">暂无债务</div>
      <div class="empty-state-desc">整理借入和借出清单，在一处管理所有债务信息。</div>
    </div>

    <!-- 添加债务弹窗 -->
    <div v-if="showAddDebt" class="form-overlay" @click.self="showAddDebt = false">
      <div class="form-modal">
        <div class="form-header">
          <span class="form-title">添加{{ activeTab === 'liability' ? '负债' : '债权' }}</span>
          <button class="close-btn" @click="showAddDebt = false">✕</button>
        </div>
        <div class="form-body">
          <div class="form-group">
            <label>名称</label>
            <input v-model="debtForm.name" type="text" placeholder="如：房贷、借给张三" />
          </div>
          <div class="form-group">
            <label>{{ activeTab === 'liability' ? '债权人' : '债务人' }}</label>
            <input v-model="debtForm.debtorName" type="text" placeholder="姓名或机构" />
          </div>
          <div class="form-group">
            <label>金额</label>
            <input v-model="debtForm.amount" type="number" placeholder="0.00" />
          </div>
          <div class="form-group">
            <label>到期日期</label>
            <input v-model="debtForm.dueDate" type="date" />
          </div>
          <div class="form-group">
            <label>备注</label>
            <input v-model="debtForm.note" type="text" placeholder="备注（可选）" />
          </div>
        </div>
        <div class="form-footer">
          <button class="btn btn-primary" @click="saveDebt">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import db from '@/db'

const activeTab = ref('liability')
const showAddDebt = ref(false)
const debts = ref([])

const debtForm = ref({
  name: '',
  debtorName: '',
  amount: 0,
  dueDate: '',
  note: ''
})

// 当前显示的债务
const currentDebts = computed(() => {
  return debts.value.filter(d => d.type === activeTab.value)
})

// 总负债
const totalLiability = computed(() => {
  return debts.value
    .filter(d => d.type === 'liability')
    .reduce((sum, d) => sum + d.amount, 0)
})

// 总债权
const totalReceivable = computed(() => {
  return debts.value
    .filter(d => d.type === 'receivable')
    .reduce((sum, d) => sum + d.amount, 0)
})

// 格式化金额
function formatMoney(amount) {
  return '¥' + amount.toFixed(2)
}

// 保存债务
async function saveDebt() {
  if (!debtForm.value.name || !debtForm.value.amount) {
    alert('请填写完整信息')
    return
  }

  await db.debts.add({
    type: activeTab.value,
    name: debtForm.value.name,
    debtorName: debtForm.value.debtorName,
    amount: parseFloat(debtForm.value.amount),
    dueDate: debtForm.value.dueDate ? new Date(debtForm.value.dueDate) : null,
    note: debtForm.value.note,
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date()
  })

  showAddDebt.value = false
  debtForm.value = { name: '', debtorName: '', amount: 0, dueDate: '', note: '' }
  await fetchDebts()
}

// 获取债务列表
async function fetchDebts() {
  debts.value = await db.debts.toArray()
}

// 查看债务详情
function viewDebt(debt) {
  console.log('View debt:', debt)
}

onMounted(() => {
  fetchDebts()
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

.debt-tabs {
  display: flex;
  padding: 16px;
  gap: 12px;
  background: #fff;
}

.debt-tab {
  flex: 1;
  padding: 16px;
  border-radius: 12px;
  background: #f5f5f5;
  text-align: center;
  cursor: pointer;
}

.debt-tab.active {
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.tab-amount {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-muted);
}

.tab-amount.active {
  color: var(--accent-color);
}

.tab-label {
  font-size: 14px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.debt-list {
  background: #fff;
  padding: 0 16px;
}

.debt-item {
  display: flex;
  align-items: center;
  padding: 14px 0;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
}

.debt-icon {
  font-size: 24px;
  margin-right: 12px;
}

.debt-info {
  flex: 1;
}

.debt-name {
  font-size: 15px;
  font-weight: 500;
}

.debt-debtor {
  font-size: 13px;
  color: var(--text-muted);
  margin-top: 2px;
}

.debt-amount {
  font-size: 16px;
  font-weight: 600;
}

.empty-illustration {
  margin-bottom: 16px;
}

.empty-icon {
  font-size: 64px;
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

.form-footer {
  padding: 16px;
  border-top: 1px solid var(--border-color);
}

.form-footer .btn {
  width: 100%;
}
</style>
