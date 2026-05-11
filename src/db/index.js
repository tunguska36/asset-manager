import Dexie from 'dexie'

// 创建数据库
const db = new Dexie('AssetManagerDB')

// 定义数据表结构
db.version(1).stores({
  // 交易记录
  transactions: '++id, type, categoryId, accountId, fromAccountId, toAccountId, amount, date, note, createdAt, updatedAt',
  // 账户
  accounts: '++id, name, type, icon, color, balance, sortOrder, createdAt, updatedAt',
  // 分类
  categories: '++id, name, type, icon, color, isDefault, sortOrder',
  // 预算
  budgets: '++id, type, targetId, amount, period, month',
  // 债务
  debts: '++id, type, name, amount, debtorName, dueDate, remindDate, note, status, createdAt, updatedAt',
  // 还款记录
  repayments: '++id, debtId, amount, date, note, createdAt'
})

export default db
