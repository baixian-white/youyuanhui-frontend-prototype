<template>
  <el-tag :type="statusMeta.type" effect="light" round>
    {{ statusMeta.label }}
  </el-tag>
</template>

<script setup lang="ts">
import { getCruiseStatusMeta, type CruiseStatusType } from '../utils'

defineOptions({ name: 'CruiseStatusTag' })

const props = defineProps<{
  status?: string | number | boolean
  statusType?: CruiseStatusType
}>()

const statusMeta = computed(() => getCruiseStatusMeta(props.status, props.statusType))
</script>
