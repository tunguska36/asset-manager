import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import db from '@/db'

export const useTransactionStore = defineStore('transaction', () => {
  const transactions = ref([])
  const loading = ref(false)

  // 获取所有交易
  async function fetchTransactions() {
    loading.value = true
    try {
      transactions.value = await db.transactions.orderBy('date').reverse().toArray()
    } catch (error) {
      console.error('获取交易记录失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 添加交易
  async function addTransaction(data) {
    const now = new Date()
    const transaction = {
      ...data,
      createdAt: now,
      updatedAt: now
    }
    const id = await db.transactions.add(transaction)
    
    // 更新账户余额
    if (data.type === 'expense') {
      await updateAccountBalance(data.accountId, -data.amount)
    } else if (data.type === 'income') {
      await updateAccountBalance(data.accountId, data.amount)
    } else if (data.type === 'transfer') {
      await updateAccountBalance(data.fromAccountId, -data.amount)
      await updateAccountBalance(data.toAccountId, data.amount)
    }
    
    await fetchTransactions()
    return id
  }

  // 更新账户余额
  async function updateAccountBalance(accountId, amount) {
    const account = await db.accounts.get(accountId)
    if (account) {
      await db.accounts.update(accountId, {
        balance: account.balance + amount,
        updatedAt: new Date()
      })
    }
  }

  // 删除交易
  async function deleteTransaction(id) {
    const transaction = await db.transactions.get(id)
    if (transaction) {
      // 回滚账户余额
      if (transaction.type === 'expense') {
        await updateAccountBalance(transaction.accountId, transaction.amount)
      } else if (transaction.type === 'income') {
        await updateAccountBalance(transaction.accountId, -transaction.amount)
      } else if (transaction.type === 'transfer') {
        await updateAccountBalance(transaction.fromAccountId, transaction.amount)
        await updateAccountBalance(transaction.toAccountId, -transaction.amount)
      }
      await db.transactions.delete(id)
      await fetchTransactions()
    }
  }

  // 按月份获取交易
  function getTransactionsByMonth(year, month) {
    return transactions.value.filter(t => {
      const date = new Date(t.date)
      return date.getFullYear() === year && date.getMonth() === month
    })
  }

  // 获取月度统计
  function getMonthlyStats(year, month) {
    const monthTransactions = getTransactionsByMonth(year, month)
    const income = monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
    const expense = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
    return { income, expense, balance: income - expense }
  }

  return {
    transactions,
    loading,
    fetchTransactions,
    addTransaction,
    deleteTransaction,
    getTransactionsByMonth,
    getMonthlyStats
  }
})
