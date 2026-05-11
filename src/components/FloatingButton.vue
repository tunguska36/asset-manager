<template>
  <button class="fab" @click="$emit('click')">
    <span class="fab-icon">+</span>
  </button>
</template>

<script setup>
defineEmits(['click'])
</script>

<style scoped>
.fab {
  position: fixed;
  bottom: 80px;
  right: 20px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--primary-color);
  color: white;
  border: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 999;
  transition: all 0.2s;
}

.fab:active {
  transform: scale(0.95);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.fab-icon {
  font-size: 28px;
  font-weight: 300;
  line-height: 1;
}
</style>
