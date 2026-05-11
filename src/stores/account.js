import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import db from '@/db'

// 账户类型定义
export const accountTypes = [
  { key: 'daily', name: '日常消费账户', icon: '💳', color: '#FF8C00', description: '比如支付宝、微信钱包、现金等' },
  { key: 'savings', name: '储蓄账户', icon: '🏦', color: '#4169E1', description: '用于储蓄的账户，比如定期存款、存单等' },
  { key: 'credit', name: '信用账户', icon: '💳', color: '#FF6B35', description: '可以透支消费的信用账户，比如信用卡、花呗等' },
  { key: 'investment', name: '资产组合账户', icon: '📈', color: '#9B59B6', description: '用于管理资产，比如股票、基金等' },
  { key: 'liability', name: '负债', icon: '📉', color: '#E74C3C', description: '车贷、房贷、个人借款等' },
  { key: 'receivable', name: '债权', icon: '🤝', color: '#27AE60', description: '借给亲友、银行定期存单、国债等' },
  { key: 'other', name: '其他账户', icon: '📁', color: '#2ECC71', description: '其他或不常用账户，比如储值卡、公积金等' }
]

export const useAccountStore = defineStore('account', () => {
  const accounts = ref([])
  const loading = ref(false)

  // 按类型分组的账户
  const accountsByType = computed(() => {
    const grouped = {}
    accountTypes.forEach(type => {
      grouped[type.key] = accounts.value.filter(a => a.type === type.key)
    })
    return grouped
  })

  // 净资产
  const netAssets = computed(() => {
    return accounts.value.reduce((sum, account) => {
      // 负债类型是负数
      if (account.type === 'liability') {
        return sum - account.balance
      }
      return sum + account.balance
    }, 0)
  })

  // 总资产
  const totalAssets = computed(() => {
    return accounts.value
      .filter(a => a.type !== 'liability')
      .reduce((sum, a) => sum + a.balance, 0)
  })

  // 总负债
  const totalLiabilities = computed(() => {
    return accounts.value
      .filter(a => a.type === 'liability')
      .reduce((sum, a) => sum + a.balance, 0)
  })

  // 获取所有账户
  async function fetchAccounts() {
    loading.value = true
    try {
      accounts.value = await db.accounts.orderBy('sortOrder').toArray()
    } catch (error) {
      console.error('获取账户失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 添加账户
  async function addAccount(data) {
    const now = new Date()
    const account = {
      ...data,
      balance: data.balance || 0,
      createdAt: now,
      updatedAt: now
    }
    const id = await db.accounts.add(account)
    await fetchAccounts()
    return id
  }

  // 更新账户
  async function updateAccount(id, data) {
    await db.accounts.update(id, {
      ...data,
      updatedAt: new Date()
    })
    await fetchAccounts()
  }

  // 删除账户
  async function deleteAccount(id) {
    await db.accounts.delete(id)
    await fetchAccounts()
  }

  // 获取账户
  async function getAccount(id) {
    return await db.accounts.get(id)
  }

  return {
    accounts,
    accountsByType,
    netAssets,
    totalAssets,
    totalLiabilities,
    loading,
    fetchAccounts,
    addAccount,
    updateAccount,
    deleteAccount,
    getAccount
  }
})
