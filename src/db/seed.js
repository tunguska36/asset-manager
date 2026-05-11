import db from './index'

// 默认支出分类
const defaultExpenseCategories = [
  { name: '餐食', icon: '🍽️', color: '#D4A574', type: 'expense', isDefault: true, sortOrder: 1 },
  { name: '饮品', icon: '🥤', color: '#8B4513', type: 'expense', isDefault: true, sortOrder: 2 },
  { name: '食材', icon: '🥬', color: '#228B22', type: 'expense', isDefault: true, sortOrder: 3 },
  { name: '餐馆', icon: '🍴', color: '#CD853F', type: 'expense', isDefault: true, sortOrder: 4 },
  { name: '交通', icon: '🚗', color: '#4169E1', type: 'expense', isDefault: true, sortOrder: 5 },
  { name: '汽车', icon: '🚙', color: '#2F4F4F', type: 'expense', isDefault: true, sortOrder: 6 },
  { name: '服饰', icon: '👔', color: '#9370DB', type: 'expense', isDefault: true, sortOrder: 7 },
  { name: '美妆', icon: '💄', color: '#FF69B4', type: 'expense', isDefault: true, sortOrder: 8 },
  { name: '娱乐', icon: '🎬', color: '#FF6347', type: 'expense', isDefault: true, sortOrder: 9 },
  { name: '住宿', icon: '🏨', color: '#4682B4', type: 'expense', isDefault: true, sortOrder: 10 },
  { name: '航班', icon: '✈️', color: '#87CEEB', type: 'expense', isDefault: true, sortOrder: 11 },
  { name: '购物', icon: '🛒', color: '#FF8C00', type: 'expense', isDefault: true, sortOrder: 12 },
  { name: '礼品', icon: '🎁', color: '#FFD700', type: 'expense', isDefault: true, sortOrder: 13 },
  { name: '教育', icon: '📚', color: '#6B8E23', type: 'expense', isDefault: true, sortOrder: 14 },
  { name: '医疗', icon: '🏥', color: '#DC143C', type: 'expense', isDefault: true, sortOrder: 15 },
  { name: '运动', icon: '⚽', color: '#32CD32', type: 'expense', isDefault: true, sortOrder: 16 },
  { name: '母婴', icon: '👶', color: '#FFB6C1', type: 'expense', isDefault: true, sortOrder: 17 },
  { name: '房屋', icon: '🏠', color: '#8B4513', type: 'expense', isDefault: true, sortOrder: 18 },
  { name: '珠宝', icon: '💎', color: '#00CED1', type: 'expense', isDefault: true, sortOrder: 19 },
  { name: '金融', icon: '💰', color: '#228B22', type: 'expense', isDefault: true, sortOrder: 20 },
  { name: '其他', icon: '📁', color: '#808080', type: 'expense', isDefault: true, sortOrder: 99 }
]

// 默认收入分类
const defaultIncomeCategories = [
  { name: '工资', icon: '📄', color: '#00A9A5', type: 'income', isDefault: true, sortOrder: 1 },
  { name: '商务', icon: '💼', color: '#4169E1', type: 'income', isDefault: true, sortOrder: 2 },
  { name: '礼品', icon: '🎁', color: '#FFD700', type: 'income', isDefault: true, sortOrder: 3 },
  { name: '投资', icon: '📈', color: '#228B22', type: 'income', isDefault: true, sortOrder: 4 },
  { name: '额外收入', icon: '⚡', color: '#FF8C00', type: 'income', isDefault: true, sortOrder: 5 },
  { name: '其他', icon: '📁', color: '#808080', type: 'income', isDefault: true, sortOrder: 99 }
]

// 初始化默认数据
export async function initializeDatabase() {
  try {
    // 检查是否已有分类数据
    const existingCategories = await db.categories.count()
    
    if (existingCategories === 0) {
      // 插入默认分类
      await db.categories.bulkAdd([
        ...defaultExpenseCategories,
        ...defaultIncomeCategories
      ])
      console.log('默认分类已初始化')
    }
    
    // 检查是否已有账户数据
    const existingAccounts = await db.accounts.count()
    
    if (existingAccounts === 0) {
      // 插入默认账户
      await db.accounts.bulkAdd([
        { name: '钱包', type: 'daily', icon: '🪙', color: '#FF8C00', balance: 0, sortOrder: 1 },
        { name: '支付宝', type: 'daily', icon: '💳', color: '#1677FF', balance: 0, sortOrder: 2 },
        { name: '微信钱包', type: 'daily', icon: '💚', color: '#07C160', balance: 0, sortOrder: 3 }
      ])
      console.log('默认账户已初始化')
    }
    
    console.log('数据库初始化完成')
  } catch (error) {
    console.error('数据库初始化失败:', error)
  }
}

export default db
