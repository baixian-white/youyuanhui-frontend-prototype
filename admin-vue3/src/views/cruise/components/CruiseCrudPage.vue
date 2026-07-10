<template>
  <ContentWrap>
    <div class="cruise-page-title">
      <div>
        <h2>{{ config.title }}</h2>
        <p>{{ config.subtitle }}</p>
      </div>
      <el-tag :type="config.interfaceTag?.type || 'success'" effect="plain">
        {{ config.interfaceTag?.label || '真实接口' }}
      </el-tag>
    </div>

    <el-row v-if="config.statCards?.length" :gutter="12" class="mb-16px">
      <el-col v-for="card in config.statCards" :key="card.prop" :xs="24" :sm="8">
        <div class="cruise-stat-card">
          <div class="cruise-stat-icon">
            <Icon icon="ep:data-line" />
          </div>
          <div>
            <div class="cruise-stat-label">{{ card.label }}</div>
            <div class="cruise-stat-value"
              >{{ getStatValue(card.prop) }}{{ card.suffix || '' }}</div
            >
          </div>
        </div>
      </el-col>
    </el-row>

    <el-form
      ref="queryFormRef"
      class="-mb-15px"
      :model="queryParams"
      :inline="true"
      label-width="92px"
    >
      <el-form-item
        v-for="field in visibleSearchFields"
        :key="field.prop"
        :label="field.label"
        :prop="field.prop"
      >
        <el-select
          v-if="field.type === 'select'"
          v-model="queryParams[field.prop]"
          :placeholder="field.placeholder || `请选择${field.label}`"
          clearable
          filterable
          class="!w-220px"
        >
          <el-option
            v-for="option in fieldOptions(field)"
            :key="String(option.value)"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-date-picker
          v-else-if="field.type === 'daterange'"
          v-model="queryParams[field.prop]"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-280px"
        />
        <el-input-number
          v-else-if="field.type === 'number'"
          v-model="queryParams[field.prop]"
          :min="0"
          controls-position="right"
          class="!w-220px"
        />
        <el-switch v-else-if="field.type === 'switch'" v-model="queryParams[field.prop]" />
        <el-input
          v-else
          v-model="queryParams[field.prop]"
          :placeholder="field.placeholder || `请输入${field.label}`"
          clearable
          class="!w-220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          v-if="canCreate"
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="[currentPermissionPrefix + ':create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> {{ config.addButtonText || '新增' }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <div v-if="config.batchActions?.length" class="cruise-batch-toolbar">
      <span>已选 {{ selectedRows.length }} 条</span>
      <el-button
        v-for="action in config.batchActions"
        :key="action.label"
        :type="action.type || 'primary'"
        :disabled="!selectedRows.length"
        @click="handleBatchAction(action)"
        v-hasPermi="[getActionPermission(action, selectedRows[0] || {})]"
      >
        {{ action.label }}
      </el-button>
    </div>
    <el-table
      v-loading="loading"
      :data="list"
      stripe
      border
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        v-if="config.batchActions?.length"
        type="selection"
        width="48"
        align="center"
      />
      <el-table-column
        v-for="column in config.columns"
        :key="column.prop"
        :label="column.label"
        :prop="column.prop"
        :width="column.width"
        :min-width="column.minWidth"
        align="center"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <CruiseStatusTag
            v-if="column.type === 'status'"
            :status="row[column.prop]"
            :status-type="column.statusType"
          />
          <span v-else-if="column.type === 'money'" class="money-text">
            {{ formatMoney(row[column.prop]) }}
          </span>
          <span v-else-if="column.type === 'date'">{{ formatDateCell(row[column.prop]) }}</span>
          <span v-else-if="column.type === 'percent'">{{ row[column.prop] ?? '-' }}%</span>
          <span v-else-if="column.type === 'boolean'">{{
            row[column.prop] === true ? '是' : row[column.prop] === false ? '否' : '-'
          }}</span>
          <el-image
            v-else-if="column.type === 'image' && row[column.prop]"
            :class="['cruise-table-image', { 'cruise-table-qrcode': column.prop === 'qrcodeUrl' }]"
            :src="row[column.prop]"
            :preview-src-list="[row[column.prop]]"
            preview-teleported
            :fit="column.prop === 'qrcodeUrl' ? 'contain' : 'cover'"
          />
          <span v-else-if="column.type === 'image'">-</span>
          <span v-else-if="column.type === 'textarea'" class="cruise-table-textarea">{{
            row[column.prop] ?? '-'
          }}</span>
          <span v-else>{{ row[column.prop] ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        v-if="showOperationColumn"
        label="操作"
        align="center"
        :width="config.operationWidth || 280"
        fixed="right"
      >
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            @click="openDetail(row)"
            v-hasPermi="[getPermissionPrefix(row) + ':query']"
          >
            详情
          </el-button>
          <el-button
            v-if="canUpdateRow(row)"
            link
            type="primary"
            @click="openForm('update', row)"
            v-hasPermi="[getPermissionPrefix(row) + ':update']"
          >
            编辑
          </el-button>
          <el-button
            v-for="action in visibleActions(row)"
            :key="action.label"
            link
            :type="action.type || 'primary'"
            @click="handleAction(action, row)"
            v-hasPermi="[getActionPermission(action, row)]"
          >
            {{ action.label }}
          </el-button>
          <el-button
            v-if="canDeleteRow(row)"
            link
            type="danger"
            @click="handleDelete(row)"
            v-hasPermi="[getPermissionPrefix(row) + ':delete']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <el-dialog
    :title="dialogTitle"
    v-model="dialogVisible"
    :width="dialogWidth"
    :class="{ 'cruise-publish-dialog': isActivityPublishDialog }"
  >
    <template v-if="isActivityPublishDialog">
      <div class="activity-publish-shell">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          label-position="top"
          class="activity-publish-form"
        >
          <section class="activity-publish-card">
            <div class="activity-section-heading">
              <Icon icon="ep:picture" />
              <span>基础内容</span>
            </div>
            <el-form-item label="活动标题" prop="title">
              <el-input
                v-model="formData.title"
                maxlength="80"
                show-word-limit
                placeholder="请输入活动标题"
              />
            </el-form-item>
            <el-form-item label="活动图片" prop="imageUrl">
              <UploadImg
                v-model="formData.imageUrl"
                :width="activityImageField?.width || '260px'"
                :height="activityImageField?.height || '146px'"
              />
            </el-form-item>
          </section>

          <section class="activity-publish-card">
            <div class="activity-section-heading">
              <Icon icon="ep:link" />
              <span>跳转与内容</span>
            </div>
            <el-form-item label="系统生成路径">
              <el-input :model-value="activityGeneratedPath" disabled />
              <div class="cruise-field-remark">
                保存后自动写入“页面路径管理”，Banner 可直接选择；运营无需手填活动页路径。
              </div>
            </el-form-item>
            <el-form-item label="外链/H5地址（可选）" prop="targetUrl">
              <el-input
                v-model="formData.targetUrl"
                clearable
                placeholder="只有跳第三方 H5 时填写，如 https://example.com"
              />
              <div class="cruise-field-remark">
                普通活动专题页请留空，使用系统生成的内部相对路径。
              </div>
            </el-form-item>
            <el-form-item label="图文内容" prop="content">
              <el-input
                v-model="formData.content"
                type="textarea"
                :rows="6"
                maxlength="1000"
                show-word-limit
                placeholder="可填写活动说明、权益规则或图文详情"
              />
            </el-form-item>
          </section>

          <section class="activity-publish-card">
            <div class="activity-section-heading">
              <Icon icon="ep:setting" />
              <span>发布设置</span>
            </div>
            <el-row :gutter="12">
              <el-col :span="12">
                <el-form-item label="开始时间" prop="startTime">
                  <el-date-picker
                    v-model="formData.startTime"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    type="datetime"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="结束时间" prop="endTime">
                  <el-date-picker
                    v-model="formData.endTime"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    type="datetime"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="上下架" prop="status">
                  <el-select
                    v-model="formData.status"
                    class="!w-full"
                    placeholder="请选择上下架状态"
                  >
                    <el-option
                      v-for="option in activityStatusOptions"
                      :key="String(option.value)"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="排序" prop="sort">
                  <el-input-number
                    v-model="formData.sort"
                    :min="0"
                    controls-position="right"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </section>
        </el-form>

        <aside class="activity-preview-panel">
          <div class="activity-preview-tabs">
            <span class="is-active">活动预览</span>
            <span>封面预览</span>
          </div>
          <div class="activity-phone-frame">
            <div class="activity-phone-status">
              <span>9:41</span>
              <span class="activity-phone-signals">●●●</span>
            </div>
            <div class="activity-phone-header">
              <Icon icon="ep:arrow-left" />
              <div class="activity-phone-avatar">游</div>
              <strong>邮轮荟</strong>
              <el-tag size="small" type="success" effect="plain">{{ activityStatusText }}</el-tag>
            </div>
            <div class="activity-phone-body">
              <div v-if="activityPreviewImage" class="activity-preview-image-wrap">
                <img :src="activityPreviewImage" alt="活动预览图" />
              </div>
              <div v-else class="activity-preview-placeholder">
                <Icon icon="ep:picture" />
                <span>上传活动图片后预览</span>
              </div>
              <h3>{{ activityPreviewTitle }}</h3>
              <p>{{ activityPreviewContent }}</p>
              <div class="activity-preview-meta">
                <Icon icon="ep:clock" />
                <span>{{ activityPublishPeriod }}</span>
              </div>
              <div v-if="activityPreviewUrl" class="activity-preview-link">
                <Icon icon="ep:link" />
                <span>{{ activityPreviewUrl }}</span>
              </div>
            </div>
            <div class="activity-phone-footer">
              <span><Icon icon="ep:chat-dot-round" /> 咨询</span>
              <span><Icon icon="ep:star" /> 收藏</span>
              <span><Icon icon="ep:share" /> 分享</span>
            </div>
          </div>
        </aside>
      </div>
    </template>

    <el-form v-else ref="formRef" :model="formData" :rules="formRules" label-width="128px">
      <el-row :gutter="12">
        <el-col v-for="field in visibleFormFields" :key="field.prop" :span="field.span || 12">
          <el-form-item :label="field.label" :prop="field.prop">
            <el-select
              v-if="field.type === 'select'"
              v-model="formData[field.prop]"
              :placeholder="field.placeholder || `请选择${field.label}`"
              :disabled="isFieldDisabled(field)"
              clearable
              filterable
              class="!w-full"
              @change="handleFieldChange(field, $event)"
            >
              <el-option
                v-for="option in fieldOptions(field)"
                :key="String(option.value)"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
            <el-input-number
              v-else-if="field.type === 'number'"
              v-model="formData[field.prop]"
              :precision="field.unit === 'yuan' ? 2 : undefined"
              :step="field.unit === 'yuan' ? 0.01 : 1"
              :disabled="isFieldDisabled(field)"
              controls-position="right"
              class="!w-full"
            />
            <el-date-picker
              v-else-if="field.type === 'date'"
              v-model="formData[field.prop]"
              value-format="YYYY-MM-DD"
              type="date"
              :disabled="isFieldDisabled(field)"
              class="!w-full"
            />
            <el-date-picker
              v-else-if="field.type === 'datetime'"
              v-model="formData[field.prop]"
              value-format="YYYY-MM-DD HH:mm:ss"
              type="datetime"
              :disabled="isFieldDisabled(field)"
              class="!w-full"
            />
            <el-switch
              v-else-if="field.type === 'switch'"
              v-model="formData[field.prop]"
              :disabled="isFieldDisabled(field)"
            />
            <div v-else-if="field.type === 'uploadImage'" class="cruise-upload-with-actions">
              <UploadImg
                v-model="formData[field.prop]"
                :width="field.width || '240px'"
                :height="field.height || '128px'"
              />
              <el-button
                v-if="showUseRouteCoverButton(field)"
                type="primary"
                plain
                @click="applyRouteCoverImage"
              >
                <Icon icon="ep:picture" class="mr-5px" />
                沿用线路封面图
              </el-button>
            </div>
            <UploadImgs
              v-else-if="field.type === 'uploadImages'"
              v-model="formData[field.prop]"
              :limit="field.limit || 5"
              :width="field.width || '180px'"
              :height="field.height || '96px'"
            />
            <div v-else-if="field.type === 'itineraryDays'" class="route-itinerary-editor">
              <div
                v-for="(day, index) in getItineraryDays(field)"
                :key="index"
                class="route-itinerary-day"
              >
                <div class="route-itinerary-day-header">
                  <div class="route-itinerary-day-title">
                    <span>{{ getItineraryDayNumber(index) }}</span>
                    <strong>{{ getItineraryDayLabel(index) }}</strong>
                  </div>
                  <el-button
                    v-if="canRemoveItineraryDay(field)"
                    link
                    type="danger"
                    @click="removeItineraryDay(field, index)"
                  >
                    <Icon icon="ep:delete" class="mr-5px" />
                    删除
                  </el-button>
                </div>
                <div class="route-itinerary-day-body">
                  <div class="route-itinerary-image">
                    <UploadImg
                      v-model="day.imageUrl"
                      :width="field.width || '190px'"
                      :height="field.height || '108px'"
                    />
                  </div>
                  <el-input
                    v-model="day.content"
                    type="textarea"
                    :rows="4"
                    :placeholder="
                      field.placeholder || `请输入${getItineraryDayLabel(index)}行程文本`
                    "
                    :disabled="isFieldDisabled(field)"
                  />
                </div>
              </div>
              <el-button type="primary" plain @click="addItineraryDay(field)">
                <Icon icon="ep:plus" class="mr-5px" />
                新增天数
              </el-button>
            </div>
            <el-input
              v-else-if="field.type === 'textarea'"
              v-model="formData[field.prop]"
              type="textarea"
              :rows="3"
              :placeholder="field.placeholder || `请输入${field.label}`"
              :disabled="isFieldDisabled(field)"
            />
            <el-input
              v-else
              v-model="formData[field.prop]"
              :placeholder="field.placeholder || `请输入${field.label}`"
              :disabled="isFieldDisabled(field)"
            />
            <div v-if="fieldRemark(field)" class="cruise-field-remark">
              {{ fieldRemark(field) }}
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <div :class="['cruise-dialog-footer', { 'is-publish': isActivityPublishDialog }]">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="formLoading" @click="submitForm">{{
          submitButtonText
        }}</el-button>
      </div>
    </template>
  </el-dialog>
  <el-dialog
    :title="actionDialogTitle"
    v-model="actionDialogVisible"
    width="760px"
    class="cruise-action-dialog"
  >
    <el-form
      ref="actionFormRef"
      :model="actionFormData"
      :rules="actionFormRules"
      label-width="96px"
    >
      <el-row :gutter="12">
        <el-col v-for="field in currentActionFields" :key="field.prop" :span="field.span || 12">
          <el-form-item :label="field.label" :prop="field.prop">
            <el-select
              v-if="field.type === 'select'"
              v-model="actionFormData[field.prop]"
              :placeholder="field.placeholder || `请选择${field.label}`"
              :disabled="isFieldDisabled(field, actionFormData)"
              clearable
              filterable
              class="!w-full"
            >
              <el-option
                v-for="option in fieldOptions(field)"
                :key="String(option.value)"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
            <el-input-number
              v-else-if="field.type === 'number'"
              v-model="actionFormData[field.prop]"
              :precision="field.unit === 'yuan' ? 2 : undefined"
              :step="field.unit === 'yuan' ? 0.01 : 1"
              :disabled="isFieldDisabled(field, actionFormData)"
              controls-position="right"
              class="!w-full"
            />
            <el-date-picker
              v-else-if="field.type === 'date'"
              v-model="actionFormData[field.prop]"
              value-format="YYYY-MM-DD"
              type="date"
              :disabled="isFieldDisabled(field, actionFormData)"
              class="!w-full"
            />
            <el-date-picker
              v-else-if="field.type === 'datetime'"
              v-model="actionFormData[field.prop]"
              value-format="YYYY-MM-DD HH:mm:ss"
              type="datetime"
              :disabled="isFieldDisabled(field, actionFormData)"
              class="!w-full"
            />
            <el-switch
              v-else-if="field.type === 'switch'"
              v-model="actionFormData[field.prop]"
              :disabled="isFieldDisabled(field, actionFormData)"
            />
            <UploadImg
              v-else-if="field.type === 'uploadImage'"
              v-model="actionFormData[field.prop]"
              :width="field.width || '240px'"
              :height="field.height || '128px'"
            />
            <UploadImgs
              v-else-if="field.type === 'uploadImages'"
              v-model="actionFormData[field.prop]"
              :limit="field.limit || 5"
              :width="field.width || '180px'"
              :height="field.height || '96px'"
            />
            <el-input
              v-else-if="field.type === 'textarea'"
              v-model="actionFormData[field.prop]"
              type="textarea"
              :rows="3"
              :placeholder="field.placeholder || `请输入${field.label}`"
              :disabled="isFieldDisabled(field, actionFormData)"
            />
            <el-input
              v-else
              v-model="actionFormData[field.prop]"
              :placeholder="field.placeholder || `请输入${field.label}`"
              :disabled="isFieldDisabled(field, actionFormData)"
            />
            <div v-if="fieldRemark(field, actionFormData)" class="cruise-field-remark">
              {{ fieldRemark(field, actionFormData) }}
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="actionDialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="actionLoading" @click="submitAction">提交</el-button>
    </template>
  </el-dialog>

  <el-drawer v-model="detailVisible" :title="`${config.title}详情`" size="560px">
    <el-descriptions :column="1" border>
      <el-descriptions-item
        v-for="column in config.columns"
        :key="column.prop"
        :label="column.label"
      >
        <CruiseStatusTag
          v-if="column.type === 'status'"
          :status="detailData[column.prop]"
          :status-type="column.statusType"
        />
        <span v-else-if="column.type === 'money'">{{ formatMoney(detailData[column.prop]) }}</span>
        <span v-else-if="column.type === 'date'">{{
          formatDateCell(detailData[column.prop])
        }}</span>
        <span v-else-if="column.type === 'percent'">{{ detailData[column.prop] ?? '-' }}%</span>
        <span v-else-if="column.type === 'boolean'">
          {{
            detailData[column.prop] === true ? '是' : detailData[column.prop] === false ? '否' : '-'
          }}
        </span>
        <el-image
          v-else-if="column.type === 'image' && detailData[column.prop]"
          class="cruise-detail-image"
          :src="detailData[column.prop]"
          :preview-src-list="[detailData[column.prop]]"
          preview-teleported
          fit="cover"
        />
        <span v-else-if="column.type === 'image'">-</span>
        <span v-else-if="column.type === 'textarea'" class="cruise-detail-textarea">{{
          detailData[column.prop] ?? '-'
        }}</span>
        <span v-else>{{ detailData[column.prop] ?? '-' }}</span>
      </el-descriptions-item>
    </el-descriptions>
  </el-drawer>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { dateFormatter } from '@/utils/formatTime'
import { UploadImg, UploadImgs } from '@/components/UploadFile'
import CruiseStatusTag from './CruiseStatusTag.vue'
import { formatCruiseDateValue, normalizeCruiseSubmitData, resetCruiseFormData } from './formState'
import { formatMoney, filterEmptyParams } from '../utils'
import {
  cruisePageConfigs,
  type CruiseAction,
  type CruiseCrudApi,
  type CruiseField,
  type CruiseOption,
  type CruisePageKey
} from '../config'

defineOptions({ name: 'CruiseCrudPage' })

const props = defineProps<{
  pageKey: CruisePageKey
}>()

const message = useMessage()
const config = cruisePageConfigs[props.pageKey]
const route = useRoute()
const router = useRouter()
const loading = ref(false)
const list = ref<Record<string, any>[]>([])
const selectedRows = ref<Record<string, any>[]>([])
const total = ref(0)
const pageSummary = ref<Record<string, any>>({})
const queryParams = reactive<Record<string, any>>({
  pageNo: 1,
  pageSize: 10
})
const queryFormRef = ref()
const loadedOptions = reactive<Record<string, CruiseOption[]>>({})

const getApi = (): CruiseCrudApi => {
  if (typeof config.api === 'function') {
    return config.api(queryParams)
  }
  return config.api
}

const getSubmitApi = (data: Record<string, any>): CruiseCrudApi =>
  config.getSubmitApi?.(data, formMode.value, queryParams, formData) || getApi()

const getPermissionPrefix = (row?: Record<string, any>) => {
  if (typeof config.permissionPrefix === 'function') {
    return config.permissionPrefix(queryParams, row)
  }
  return config.permissionPrefix
}

const currentPermissionPrefix = computed(() => getPermissionPrefix())

const visibleSearchFields = computed(() =>
  config.searchFields.filter((field) => !field.show || field.show({ queryParams, formData }))
)

const visibleFormFields = computed(() =>
  config.formFields.filter((field) => !field.show || field.show({ queryParams, formData }))
)

const fieldOptions = (field: CruiseField) => loadedOptions[field.prop] || field.options || []

const handleFieldChange = (field: CruiseField, value: any, data: Record<string, any> = formData) => {
  if (!field.onChange) return
  const options = fieldOptions(field)
  field.onChange({
    value,
    option: options.find((option) => String(option.value) === String(value)),
    options,
    queryParams,
    formData: data
  })
}

const loadFieldOptions = async () => {
  const fields = [
    ...config.searchFields,
    ...config.formFields,
    ...(config.actions || []).flatMap((action) => action.fields || []),
    ...(config.batchActions || []).flatMap((action) => action.fields || [])
  ]
  const optionFields = fields.filter((field) => field.optionsApi)
  await Promise.all(
    optionFields.map(async (field) => {
      try {
        loadedOptions[field.prop] = await field.optionsApi!()
      } catch (error) {
        loadedOptions[field.prop] = field.options || []
        console.warn(`[CruiseCrudPage] ${field.label}选项加载失败`, error)
      }
    })
  )
}

const normalizeRouteQueryValue = (field: CruiseField, value: unknown) => {
  const rawValue = Array.isArray(value) ? value[0] : value
  if (field.type === 'number' && rawValue !== undefined && rawValue !== '') {
    const numberValue = Number(rawValue)
    return Number.isNaN(numberValue) ? rawValue : numberValue
  }
  return rawValue
}

const initQueryParams = () => {
  config.searchFields.forEach((field) => {
    const routeValue = route.query[field.prop]
    queryParams[field.prop] =
      routeValue !== undefined
        ? normalizeRouteQueryValue(field, routeValue)
        : (field.defaultValue ?? config.defaultQuery?.[field.prop] ?? undefined)
  })
  Object.entries(config.defaultQuery || {}).forEach(([key, value]) => {
    if (queryParams[key] === undefined) {
      queryParams[key] = value
    }
  })
}

const formatDateCell = (value: any) => {
  const formatted = formatCruiseDateValue(value)
  if (typeof formatted === 'string' && formatted) {
    return formatted
  }
  return dateFormatter({}, {} as any, value) || '-'
}

const buildQueryParams = () => {
  const params = config.buildQueryParams
    ? config.buildQueryParams(queryParams)
    : filterEmptyParams(queryParams)
  return {
    ...params,
    pageNo: queryParams.pageNo,
    pageSize: queryParams.pageSize
  }
}

const normalizeRow = (row: Record<string, any>) =>
  config.normalizeRow ? config.normalizeRow(row, queryParams) : row

const getList = async () => {
  const api = getApi()
  if (!api.getPage) {
    list.value = []
    total.value = 0
    pageSummary.value = {}
    return
  }
  loading.value = true
  try {
    const data = await api.getPage(buildQueryParams() as any)
    const rows = data?.list || []
    list.value = rows.map((row: Record<string, any>) => normalizeRow(row))
    selectedRows.value = []
    total.value = Number(data?.total || 0)
    pageSummary.value = data || {}
  } catch (error) {
    list.value = []
    total.value = 0
    pageSummary.value = {}
    console.warn(`[CruiseCrudPage] ${config.title}列表加载失败`, error)
    message.warning('后端接口暂不可用，已显示空列表')
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  initQueryParams()
  handleQuery()
}

const dialogVisible = ref(false)
const formLoading = ref(false)
const formMode = ref<'create' | 'update'>('create')
const formData = reactive<Record<string, any>>({})
const formRef = ref()

const isHotRouteCoverField = (field: CruiseField) =>
  props.pageKey === 'hotRoute' && field.prop === 'coverImageUrl'

const hotRouteRouteField = computed(() =>
  config.formFields.find((field) => field.prop === 'routeId')
)

const selectedHotRouteOption = computed(() => {
  if (props.pageKey !== 'hotRoute' || !hotRouteRouteField.value) return undefined
  return fieldOptions(hotRouteRouteField.value).find(
    (option) => String(option.value) === String(formData.routeId)
  )
})

const selectedRouteCoverImageUrl = computed(() => {
  const coverImageUrl = selectedHotRouteOption.value?.meta?.coverImageUrl
  return typeof coverImageUrl === 'string' ? coverImageUrl.trim() : String(coverImageUrl || '')
})

const showUseRouteCoverButton = (field: CruiseField) => isHotRouteCoverField(field)

const applyRouteCoverImage = () => {
  if (!formData.routeId) {
    message.warning('请先选择航线')
    return
  }
  if (!selectedRouteCoverImageUrl.value) {
    message.warning('当前航线暂无封面图')
    return
  }
  formData.coverImageUrl = selectedRouteCoverImageUrl.value
  message.success('已沿用线路封面图')
}

const buildFieldContext = (data: Record<string, any>) => ({ queryParams, formData: data })

const isFieldDisabled = (field: CruiseField, data: Record<string, any> = formData) =>
  typeof field.disabled === 'function'
    ? field.disabled(buildFieldContext(data))
    : Boolean(field.disabled)

const fieldRemark = (field: CruiseField, data: Record<string, any> = formData) => {
  if (typeof field.remark === 'function') {
    return field.remark(buildFieldContext(data))
  }
  return field.remark || ''
}

const createItineraryDay = (day: number) => ({
  day,
  imageUrl: '',
  content: ''
})

const ensureItineraryField = (field: CruiseField) => {
  if (field.type !== 'itineraryDays') return
  if (!Array.isArray(formData[field.prop])) {
    formData[field.prop] = []
  }
  while (formData[field.prop].length < 2) {
    formData[field.prop].push(createItineraryDay(formData[field.prop].length + 1))
  }
  formData[field.prop].forEach((day: Record<string, any>, index: number) => {
    day.day = index + 1
    day.imageUrl = day.imageUrl || ''
    day.content = day.content || ''
  })
}

const getItineraryDays = (field: CruiseField) => {
  ensureItineraryField(field)
  return formData[field.prop]
}

const getItineraryDayNumber = (index: number | string) => Number(index) + 1

const getItineraryDayLabel = (index: number | string) => `第${getItineraryDayNumber(index)}天`

const canRemoveItineraryDay = (field: CruiseField) => getItineraryDays(field).length > 2

const addItineraryDay = (field: CruiseField) => {
  const days = getItineraryDays(field)
  days.push(createItineraryDay(days.length + 1))
}

const removeItineraryDay = (field: CruiseField, index: number | string) => {
  const days = getItineraryDays(field)
  if (days.length <= 2) return
  days.splice(Number(index), 1)
  ensureItineraryField(field)
}

const isRequiredField = (field: CruiseField, data: Record<string, any>) =>
  typeof field.required === 'function'
    ? field.required({ queryParams, formData: data })
    : Boolean(field.required)

const buildRequiredRule = (field: CruiseField) => {
  const message = `${field.label}不能为空`
  if (field.type === 'uploadImages') {
    return {
      trigger: 'change',
      validator: (_rule: unknown, value: unknown, callback: (error?: Error) => void) => {
        Array.isArray(value) && value.length > 0 ? callback() : callback(new Error(message))
      }
    }
  }
  return {
    required: true,
    message,
    trigger: field.type === 'uploadImage' ? 'change' : 'blur'
  }
}

const buildRules = (fields: CruiseField[], data: Record<string, any>) =>
  fields.reduce(
    (rules, field) => {
      if (isRequiredField(field, data)) {
        rules[field.prop] = [buildRequiredRule(field)]
      }
      return rules
    },
    {} as Record<string, any[]>
  )

const formRules = computed(() => buildRules(visibleFormFields.value, formData))

const dialogTitle = computed(() =>
  formMode.value === 'create'
    ? config.addButtonText || `新增${config.title}`
    : `编辑${config.title}`
)

const isActivityPublishDialog = computed(() => props.pageKey === 'activityPage')
const hasItineraryDaysField = computed(() =>
  visibleFormFields.value.some((field) => field.type === 'itineraryDays')
)
const dialogWidth = computed(() =>
  isActivityPublishDialog.value
    ? 'min(1120px, calc(100vw - 32px))'
    : hasItineraryDaysField.value
      ? 'min(920px, calc(100vw - 32px))'
      : 'min(760px, calc(100vw - 32px))'
)
const submitButtonText = computed(() =>
  isActivityPublishDialog.value ? (formMode.value === 'create' ? '发布' : '保存') : '确定'
)
const activityPublishFields = computed(() =>
  visibleFormFields.value.reduce(
    (fields, field) => {
      fields[field.prop] = field
      return fields
    },
    {} as Record<string, CruiseField>
  )
)
const activityImageField = computed(() => activityPublishFields.value.imageUrl)
const activityStatusField = computed(() => activityPublishFields.value.status)
const activityStatusOptions = computed(() => {
  const field = activityStatusField.value
  return field ? fieldOptions(field) : []
})
const activityPreviewImage = computed(() => {
  const value = formData.imageUrl
  if (Array.isArray(value)) return value[0] || ''
  return String(value || '')
})
const activityPreviewTitle = computed(() => String(formData.title || '活动标题将在这里预览'))
const activityPreviewContent = computed(() => {
  const content = String(formData.content || '').trim()
  return content || '填写活动说明、权益规则或图文详情后，会同步展示在这里。'
})
const activityGeneratedPath = computed(() =>
  formData.id
    ? `/pages/cruise/activity?id=${formData.id}`
    : '/pages/cruise/activity?id=保存后自动生成'
)
const activityPreviewUrl = computed(
  () => String(formData.targetUrl || '').trim() || activityGeneratedPath.value
)
const activityStatusText = computed(() => {
  const option = activityStatusOptions.value.find(
    (item) => String(item.value) === String(formData.status)
  )
  return option?.label || (String(formData.status) === '0' ? '启用' : '停用')
})
const activityPublishPeriod = computed(() => {
  const start = formData.startTime ? formatDateCell(formData.startTime) : '未设置开始'
  const end = formData.endTime ? formatDateCell(formData.endTime) : '未设置结束'
  return `${start} - ${end}`
})

const resetFormData = (row?: Record<string, any>) => {
  resetCruiseFormData({
    formData,
    fields: config.formFields,
    row,
    formRef: formRef.value
  })
  visibleFormFields.value.forEach(ensureItineraryField)
}

const openForm = (mode: 'create' | 'update', row?: Record<string, any>) => {
  formMode.value = mode
  resetFormData(row)
  dialogVisible.value = true
}

const buildSubmitData = () => {
  const raw = config.buildSubmitData
    ? config.buildSubmitData(formData, formMode.value, queryParams)
    : filterEmptyParams({ ...formData })
  const normalize = (data: Record<string, any>) =>
    normalizeCruiseSubmitData(data, visibleFormFields.value)
  const submitData = Array.isArray(raw) ? raw.map(normalize) : normalize(raw)
  if (Array.isArray(submitData)) {
    if (formMode.value === 'update' && formData.id && submitData.length && !submitData[0].id) {
      submitData[0].id = formData.id
    }
    return submitData
  }
  if (formMode.value === 'update' && formData.id) {
    submitData.id = formData.id
  }
  return submitData
}

const submitForm = async () => {
  await formRef.value?.validate()
  formLoading.value = true
  try {
    const submitData = buildSubmitData()
    if (Array.isArray(submitData)) {
      for (const item of submitData) {
        const api = getSubmitApi(item)
        const submitApi = item.id ? api.update : api.create
        if (!submitApi) {
          message.warning('后端未提供该操作接口')
          return
        }
        await submitApi(item)
      }
      message.success(`已保存 ${submitData.length} 张轮播图`)
    } else {
      const api = getSubmitApi(submitData)
      const submitApi = formMode.value === 'create' ? api.create : api.update
      if (!submitApi) {
        message.warning('后端未提供该操作接口')
        return
      }
      await submitApi(submitData)
      message.success(formMode.value === 'create' ? '新增成功' : '修改成功')
    }
    dialogVisible.value = false
    await getList()
  } finally {
    formLoading.value = false
  }
}

const canCreate = computed(() => {
  if (config.readonly || !getApi().create) return false
  return config.canCreate ? config.canCreate(queryParams) : true
})

const canUpdateRow = (row: Record<string, any>) => {
  if (config.readonly || !getApi().update) return false
  return config.canUpdate ? config.canUpdate(row, queryParams) : true
}

const canDeleteRow = (row: Record<string, any>) => {
  if (config.readonly || !getApi().delete) return false
  return config.canDelete ? config.canDelete(row, queryParams) : true
}

const visibleActions = (row: Record<string, any>) =>
  (config.actions || []).filter((action) => !action.visible || action.visible({ row, queryParams }))

const handleSelectionChange = (rows: Record<string, any>[]) => {
  selectedRows.value = rows
}

const showOperationColumn = computed(
  () => Boolean(getApi().get) || !config.readonly || Boolean(config.actions?.length)
)

const handleDelete = async (row: Record<string, any>) => {
  const api = getApi()
  if (!api.delete) {
    message.warning('后端未提供删除接口')
    return
  }
  try {
    await message.delConfirm()
    await api.delete(row.id)
    message.success('删除成功')
    await getList()
  } catch {}
}

const getActionPermission = (action: CruiseAction, row: Record<string, any>) => {
  if (typeof action.permission === 'function') {
    return action.permission({ row, queryParams })
  }
  return action.permission
}

const actionDialogVisible = ref(false)
const actionLoading = ref(false)
const currentAction = ref<CruiseAction>()
const currentActionRow = ref<Record<string, any>>({})
const actionFormData = reactive<Record<string, any>>({})
const actionFormRef = ref()

const currentActionFields = computed(() =>
  (currentAction.value?.fields || []).filter(
    (field) => !field.show || field.show({ queryParams, formData: actionFormData })
  )
)
const actionDialogTitle = computed(() => currentAction.value?.label || '操作')
const actionFormRules = computed(() => buildRules(currentActionFields.value, actionFormData))

const resetActionFormData = (action: CruiseAction) => {
  resetCruiseFormData({
    formData: actionFormData,
    fields: action.fields || [],
    row: currentActionRow.value,
    formRef: actionFormRef.value
  })
}

const executeAction = async (
  action: CruiseAction,
  row: Record<string, any>,
  data: Record<string, any>
) => {
  if (!action.api) {
    message.warning('该操作暂未配置后端接口')
    return
  }
  actionLoading.value = true
  try {
    const submitData = normalizeCruiseSubmitData(
      filterEmptyParams({ ...data }),
      action.fields || []
    )
    await action.api(row, submitData, queryParams)
    if (action.successText) {
      message.success(action.successText)
    }
    await getList()
  } finally {
    actionLoading.value = false
  }
}

const openActionDialog = (action: CruiseAction, row: Record<string, any>) => {
  currentAction.value = action
  currentActionRow.value = row
  resetActionFormData(action)
  actionDialogVisible.value = true
}

const handleAction = async (action: CruiseAction, row: Record<string, any>) => {
  if (action.route) {
    await router.push(action.route({ row, queryParams }) as any)
    return
  }
  if (action.fields?.length) {
    openActionDialog(action, row)
    return
  }
  if (action.confirmText) {
    await message.confirm(action.confirmText)
  }
  await executeAction(action, row, {})
}

const buildBatchActionRow = () => ({
  selectedRows: selectedRows.value,
  selectedRowIds: selectedRows.value.map((row) => row.id),
  selectedRecordNos: selectedRows.value.map((row) => row.recordNo).filter(Boolean),
  agentId: selectedRows.value[0]?.agentId
})

const handleBatchAction = async (action: CruiseAction) => {
  if (!selectedRows.value.length) {
    message.warning('请先选择佣金记录')
    return
  }
  const row = buildBatchActionRow()
  if (action.fields?.length) {
    openActionDialog(action, row)
    return
  }
  if (action.confirmText) {
    await message.confirm(action.confirmText)
  }
  await executeAction(action, row, {})
}

const submitAction = async () => {
  if (!currentAction.value) return
  await actionFormRef.value?.validate()
  await executeAction(currentAction.value, currentActionRow.value, actionFormData)
  actionDialogVisible.value = false
}

const detailVisible = ref(false)
const detailData = ref<Record<string, any>>({})

const openDetail = async (row: Record<string, any>) => {
  const api = getApi()
  if (api.get) {
    const data = await api.get(row.id)
    detailData.value = normalizeRow(data || row)
  } else {
    detailData.value = { ...row }
  }
  detailVisible.value = true
}

const sumListValue = (prop: string) =>
  list.value.reduce((sum, row) => sum + Number(row[prop] || 0), 0)

const getMoneyStatValue = (summaryProp: string, rowProp: string) =>
  formatMoney(pageSummary.value[summaryProp] ?? sumListValue(rowProp))

const getStatValue = (prop: string) => {
  if (prop === 'totalOrderAmount') return getMoneyStatValue(prop, 'orderAmount')
  if (prop === 'totalCommissionAmount') return getMoneyStatValue(prop, 'commissionAmount')
  if (prop === 'totalRoutes') return total.value
  if (prop === 'onShelfRoutes') return list.value.filter((row) => row.onShelf === true).length
  if (prop === 'totalCabins') return total.value
  if (prop === 'onShelfCabins') return list.value.filter((row) => row.onShelf === true).length
  if (prop === 'availableStock') {
    return list.value.reduce((sum, row) => sum + Number(row.remainingSeats || 0), 0)
  }
  if (prop === 'configuredRules') {
    return list.value.filter((row) => row.priceRuleLabel && row.priceRuleLabel !== '-').length
  }
  return list.value.length
}

initQueryParams()
onMounted(async () => {
  await loadFieldOptions()
  getList()
})
</script>

<style scoped lang="scss">
.cruise-page-title {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;

  h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  p {
    margin: 8px 0 0;
    color: var(--el-text-color-secondary);
  }
}

.cruise-stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background: var(--el-fill-color-blank);
}

.cruise-stat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  border-radius: 6px;
}

.cruise-stat-label {
  color: var(--el-text-color-secondary);
}

.cruise-stat-value {
  margin-top: 4px;
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.money-text {
  font-weight: 600;
  color: #1f8f62;
}

.cruise-table-image {
  width: 72px;
  height: 44px;
  border-radius: 6px;
  vertical-align: middle;
  background: var(--el-fill-color-light);
}

.cruise-table-qrcode {
  width: 64px;
  height: 64px;
  padding: 4px;
  box-sizing: border-box;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
  background: #fff;
}

.cruise-table-textarea {
  display: -webkit-box;
  max-height: 44px;
  overflow: hidden;
  text-align: left;
  white-space: pre-line;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.cruise-detail-image {
  width: 220px;
  height: 124px;
  border-radius: 6px;
  background: var(--el-fill-color-light);
}

.cruise-detail-textarea {
  display: block;
  white-space: pre-line;
  line-height: 1.6;
}

.cruise-upload-with-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.route-itinerary-editor {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
}

.route-itinerary-day {
  padding: 14px 16px 16px;
  background: var(--el-fill-color-lighter);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.route-itinerary-day-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.route-itinerary-day-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  color: var(--el-text-color-primary);

  span {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    border-radius: 50%;
  }

  strong {
    font-size: 14px;
    font-weight: 600;
  }
}

.route-itinerary-day-body {
  display: grid;
  grid-template-columns: 210px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

.route-itinerary-image {
  min-width: 0;
}

.cruise-field-remark {
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--el-text-color-secondary);
}

:deep(.cruise-action-dialog) {
  max-width: calc(100vw - 32px);
}

:deep(.cruise-action-dialog .el-form-item__label) {
  white-space: nowrap;
}

:deep(.cruise-publish-dialog) {
  border-radius: 12px;
  overflow: hidden;
}

:deep(.cruise-publish-dialog .el-dialog__body) {
  padding: 0 24px 20px;
  background: #f7f8fa;
}

:deep(.cruise-publish-dialog .el-dialog__footer) {
  padding: 14px 24px 18px;
  background: #f7f8fa;
  border-top: 1px solid var(--el-border-color-lighter);
}

.activity-publish-shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 20px;
  align-items: start;
}

.activity-publish-form {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 14px;
}

.activity-publish-card {
  padding: 18px 20px 8px;
  background: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.activity-section-heading {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);

  .el-icon,
  svg {
    color: var(--el-color-primary);
  }
}

.activity-preview-panel {
  position: sticky;
  top: 16px;
}

.activity-preview-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px;
  margin-bottom: 14px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
  background: #edf0f4;
  border-radius: 999px;

  span {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 34px;
    border-radius: 999px;
  }

  .is-active {
    font-weight: 600;
    color: var(--el-text-color-primary);
    background: #fff;
    box-shadow: 0 3px 10px rgb(15 23 42 / 8%);
  }
}

.activity-phone-frame {
  padding: 16px 16px 14px;
  background: #fff;
  border: 8px solid #35383d;
  border-radius: 36px;
  box-shadow: 0 18px 40px rgb(15 23 42 / 16%);
}

.activity-phone-status,
.activity-phone-header,
.activity-phone-footer,
.activity-preview-meta,
.activity-preview-link {
  display: flex;
  align-items: center;
}

.activity-phone-status {
  justify-content: space-between;
  padding: 2px 10px 12px;
  font-size: 13px;
  font-weight: 700;
  color: #111827;
}

.activity-phone-signals {
  font-size: 10px;
  letter-spacing: 2px;
}

.activity-phone-header {
  gap: 10px;
  padding: 0 6px 14px;
  color: #111827;

  strong {
    flex: 1;
    font-size: 14px;
  }
}

.activity-phone-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  font-size: 13px;
  font-weight: 700;
  color: #0f766e;
  background: #dff7f2;
  border-radius: 50%;
}

.activity-phone-body {
  min-height: 470px;
  padding: 12px 8px 22px;
}

.activity-preview-image-wrap,
.activity-preview-placeholder {
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: #f0f3f7;
  border-radius: 8px;
}

.activity-preview-image-wrap img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.activity-preview-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  color: #8b94a3;
  border: 1px dashed #cfd6df;
}

.activity-phone-body h3 {
  margin: 16px 0 8px;
  font-size: 17px;
  line-height: 1.45;
  color: #111827;
}

.activity-phone-body p {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  font-size: 13px;
  line-height: 1.7;
  color: #4b5563;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
}

.activity-preview-meta {
  gap: 6px;
  margin-top: 14px;
  font-size: 12px;
  color: #6b7280;
}

.activity-preview-link {
  gap: 6px;
  max-width: 100%;
  padding: 8px 10px;
  margin-top: 10px;
  overflow: hidden;
  font-size: 12px;
  color: #1d4ed8;
  white-space: nowrap;
  text-overflow: ellipsis;
  background: #eff6ff;
  border-radius: 8px;
}

.activity-phone-footer {
  justify-content: space-around;
  padding: 12px 4px 2px;
  font-size: 12px;
  color: #374151;
  border-top: 1px solid #eef0f3;

  span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
}

.cruise-batch-toolbar {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 12px;
  color: #606266;
}
.cruise-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;

  &.is-publish {
    justify-content: center;
  }
}

@media (max-width: 1180px) {
  .activity-publish-shell {
    grid-template-columns: 1fr;
  }

  .route-itinerary-day-body {
    grid-template-columns: 1fr;
  }

  .activity-preview-panel {
    position: static;
  }

  .activity-phone-frame {
    max-width: 360px;
    margin: 0 auto;
  }
}
</style>
