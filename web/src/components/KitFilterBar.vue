<script setup lang="ts">
import { ref, useSlots } from "vue";
defineProps<{
  loading?: boolean;
  blocked?: boolean;
  label?: string;
  extraCount?: number;
  resetDisabled?: boolean;
}>();
const emit = defineEmits<{ query: []; reset: [] }>();
const slots = useSlots();
const hasExtra = () => !!slots.extra;
const expanded = ref(false);
</script>
<template>
  <form
    class="pa-filter"
    :aria-label="label"
    @submit.prevent="!loading && !blocked && emit('query')"
    @reset.prevent="!resetDisabled && emit('reset')"
  >
    <div class="pa-filter-fields">
      <slot />
      <template v-if="expanded"><slot name="extra" /></template>
    </div>
    <div class="pa-filter-actions">
      <button type="reset" class="pa-btn" :disabled="resetDisabled">
        重置
      </button>
      <button
        type="submit"
        class="pa-btn pa-btn--primary"
        :class="{ 'pa-btn--loading': loading }"
        :disabled="loading || blocked"
      >
        查询
      </button>
      <button
        v-if="hasExtra()"
        type="button"
        class="pa-btn pa-btn--text pa-filter-toggle"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        {{ expanded ? "收起" : "展开"
        }}<i class="pa-icon pa-filter-chev" aria-hidden="true"></i>
      </button>
      <small v-if="!expanded && extraCount" class="muted" role="status"
        >已收起 {{ extraCount }} 项筛选条件</small
      >
    </div>
  </form>
</template>
