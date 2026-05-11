import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import db from '@/db'

export const useCategoryStore = defineStore('category', () => {
  const categories = ref([])
  const loading = ref(false)

  // 支出分类
  const expenseCategories = computed(() => {
    return categories.value
      .filter(c => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder)
  })

  // 收入分类
  const incomeCategories = computed(() => {
    return categories.value
      .filter(c => c.type === 'income')
      .sort((a, b) => a.sortOrder - b.sortOrder)
  })

  // 获取所有分类
  async function fetchCategories() {
    loading.value = true
    try {
      categories.value = await db.categories.toArray()
    } catch (error) {
      console.error('获取分类失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 添加分类
  async function addCategory(data) {
    const category = {
      ...data,
      isDefault: false
    }
    const id = await db.categories.add(category)
    await fetchCategories()
    return id
  }

  // 更新分类
  async function updateCategory(id, data) {
    await db.categories.update(id, data)
    await fetchCategories()
  }

  // 删除分类
  async function deleteCategory(id) {
    const category = await db.categories.get(id)
    if (category && !category.isDefault) {
      await db.categories.delete(id)
      await fetchCategories()
    }
  }

  // 获取分类
  async function getCategory(id) {
    return await db.categories.get(id)
  }

  return {
    categories,
    expenseCategories,
    incomeCategories,
    loading,
    fetchCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    getCategory
  }
})
