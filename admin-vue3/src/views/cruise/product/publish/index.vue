<template>
  <ContentWrap>
    <div class="publish-header">
      <div>
        <h2>发布管理</h2>
        <p>从已上架的航线、邮轮、航期和舱型导入用户端快照，发布后可在这里单独编辑。</p>
      </div>
      <el-tag type="warning" effect="plain">用户端快照</el-tag>
    </div>

    <div class="publish-flow">
      <div
        v-for="step in flowSteps"
        :key="step.key"
        :class="['flow-step', { 'is-active': step.active, 'is-done': step.done }]"
      >
        <div class="flow-step-index">{{ step.index }}</div>
        <div>
          <div class="flow-step-title">{{ step.title }}</div>
          <div class="flow-step-value">{{ step.value }}</div>
        </div>
      </div>
    </div>

    <el-form :inline="true" label-width="88px" class="publish-cascade-form">
      <el-form-item label="航线">
        <el-select
          v-model="selectedRouteId"
          :loading="routeLoading"
          clearable
          filterable
          class="cascade-select"
          placeholder="请选择已上架航线"
        >
          <el-option
            v-for="route in routes"
            :key="String(route.id)"
            :label="route.routeName || route.name"
            :value="route.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="航期">
        <el-select
          v-model="selectedScheduleId"
          :loading="scheduleLoading"
          :disabled="!selectedRouteId"
          clearable
          filterable
          class="cascade-select"
          placeholder="请选择已上架航期"
        >
          <el-option
            v-for="schedule in availableSchedules"
            :key="String(schedule.id)"
            :label="formatScheduleOption(schedule)"
            :value="schedule.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          :disabled="!canGenerateRows"
          @click="syncPublishRowsFromSelectedCabins"
        >
          <Icon icon="ep:plus" class="mr-5px" />
          生成发布产品
        </el-button>
        <el-button @click="resetCascade">
          <Icon icon="ep:refresh" class="mr-5px" />
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <div v-if="selectedScheduleId" v-loading="cabinLoading" class="cabin-picker">
      <div class="cabin-picker-header">
        <div>
          <strong>选择舱型</strong>
          <span>{{ cabinPickerSubtitle }}</span>
        </div>
        <div class="cabin-picker-actions">
          <el-button
            link
            type="primary"
            :disabled="!availableCabins.length"
            @click="selectAllCabins"
          >
            全选
          </el-button>
          <el-button link :disabled="!selectedCabinIds.length" @click="clearSelectedCabins">
            清空
          </el-button>
        </div>
      </div>

      <div v-if="availableCabins.length" class="cabin-card-grid">
        <div
          v-for="cabin in availableCabins"
          :key="String(cabin.id)"
          :class="['cabin-card', { 'is-selected': isCabinSelected(cabin.id) }]"
          role="checkbox"
          :aria-checked="isCabinSelected(cabin.id)"
          tabindex="0"
          @click="toggleCabinSelection(cabin.id)"
          @keydown.enter.prevent="toggleCabinSelection(cabin.id)"
          @keydown.space.prevent="toggleCabinSelection(cabin.id)"
        >
          <div class="cabin-card-title">
            <div class="cabin-card-main">
              <el-image
                v-if="getCabinImage(cabin)"
                :src="getCabinImage(cabin)"
                class="cabin-card-image"
                fit="cover"
                lazy
              />
              <div v-else class="cabin-card-image is-empty">暂无图片</div>
              <div class="cabin-card-copy">
                <strong>{{ getCabinName(cabin) }}</strong>
                <span>舱型编号：{{ getCabinNo(cabin) }}</span>
              </div>
            </div>
            <el-checkbox
              class="cabin-card-check"
              :model-value="isCabinSelected(cabin.id)"
              @click.stop
              @change="toggleCabinSelection(cabin.id)"
            />
          </div>
          <div class="cabin-card-meta">
            <span>大人 {{ getCabinAdultCapacity(cabin) }} 人</span>
            <span>小孩 {{ getCabinChildCapacity(cabin) }} 人</span>
          </div>
        </div>
      </div>

      <el-empty v-else :image-size="72" description="当前航期暂无舱型" />
    </div>
  </ContentWrap>

  <ContentWrap>
    <div class="publish-toolbar">
      <div class="toolbar-title">
        <strong>批量设置</strong>
        <span>{{ batchTargetText }}</span>
      </div>
      <el-form :inline="true" label-width="92px" class="batch-form">
        <el-form-item label="销售价">
          <el-input-number
            v-model="batchForm.salePrice"
            :min="0"
            :precision="2"
            :step="100"
            controls-position="right"
            class="batch-number"
          />
        </el-form-item>
        <el-form-item label="差价规则">
          <el-segmented v-model="batchForm.priceRuleMode" :options="priceRuleOptions" />
        </el-form-item>
        <el-form-item v-if="batchForm.priceRuleMode === 'FIXED_DIFF'" label="固定差价">
          <el-input-number
            v-model="batchForm.singleRoomDiffPrice"
            :min="0"
            :precision="2"
            :step="100"
            controls-position="right"
            class="batch-number"
          />
        </el-form-item>
        <el-form-item v-else label="比例差价(%)">
          <div class="percent-input">
            <el-input-number
              v-model="batchForm.percentDiff"
              :min="0"
              :precision="2"
              :step="1"
              controls-position="right"
              class="percent-number"
            />
            <span class="percent-symbol">%</span>
          </div>
        </el-form-item>
        <el-form-item label="总库存">
          <el-input-number
            v-model="batchForm.totalSeats"
            :min="0"
            :step="1"
            controls-position="right"
            class="batch-number"
          />
        </el-form-item>
        <el-form-item label="可售库存">
          <el-input-number
            v-model="batchForm.remainingSeats"
            :min="0"
            :step="1"
            controls-position="right"
            class="batch-number"
          />
        </el-form-item>
        <el-form-item label="用户端展示">
          <el-switch v-model="batchForm.onShelf" active-text="上架" inactive-text="下架" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" plain :disabled="!publishRows.length" @click="applyBatch">
            <Icon icon="ep:operation" class="mr-5px" />
            批量设置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="publish-summary">
      <div v-for="item in summaryItems" :key="item.label" class="summary-item">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
      </div>
    </div>

    <el-table
      v-if="publishRows.length"
      v-loading="saveLoading"
      :data="publishRows"
      row-key="scheduleCabinId"
      default-expand-all
      border
      class="publish-table"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="46" fixed="left" />
      <el-table-column type="expand" width="46" fixed="left">
        <template #default="{ row }">
          <div class="field-overview">
            <div class="field-overview-head">
              <div>
                <strong>用户端发布快照</strong>
                <span>列表、详情、航期和舱型选择会读取这些字段</span>
              </div>
              <el-tag :type="row.onShelf ? 'success' : 'info'" effect="plain">
                {{ publishStateDisplay(row) }}
              </el-tag>
            </div>

            <div class="field-image-row">
              <div class="field-image-item">
                <span>航线图片</span>
                <div v-if="getRouteImages(row).length" class="field-image-gallery">
                  <el-image
                    v-for="image in getRouteImages(row)"
                    :key="image"
                    :src="image"
                    :preview-src-list="getRouteImages(row)"
                    class="field-image"
                    fit="cover"
                    preview-teleported
                  />
                </div>
                <div v-else class="field-image-empty">未配置</div>
              </div>
              <div class="field-image-item">
                <span>邮轮图片</span>
                <div v-if="getShipImages(row).length" class="field-image-gallery">
                  <el-image
                    v-for="image in getShipImages(row)"
                    :key="image"
                    :src="image"
                    :preview-src-list="getShipImages(row)"
                    class="field-image"
                    fit="cover"
                    preview-teleported
                  />
                </div>
                <div v-else class="field-image-empty">未配置</div>
              </div>
              <div class="field-image-item">
                <span>舱型图片</span>
                <div v-if="getCabinImages(row).length" class="field-image-gallery">
                  <el-image
                    v-for="image in getCabinImages(row)"
                    :key="image"
                    :src="image"
                    :preview-src-list="getCabinImages(row)"
                    class="field-image"
                    fit="cover"
                    preview-teleported
                  />
                </div>
                <div v-else class="field-image-empty">未配置</div>
              </div>
            </div>

            <div class="field-section-grid">
              <div class="field-section">
                <strong>航线信息</strong>
                <div class="field-grid">
                  <span>航线编号：{{ displayValue(row.routeNo) }}</span>
                  <span>航线名称：{{ displayValue(row.routeName) }}</span>
                  <span>邮轮名称：{{ displayValue(row.shipName) }}</span>
                  <span>出发港：{{ displayValue(row.departurePortName) }}</span>
                  <span>目的地：{{ displayValue(row.destinationName) }}</span>
                  <span>天数/晚数：{{ durationDisplay(row) }}</span>
                  <span>标签：{{ displayValue(row.routeTags) }}</span>
                </div>
              </div>

              <div class="field-section">
                <strong>航期信息</strong>
                <div class="field-grid">
                  <span>航期编号：{{ displayValue(row.scheduleNo) }}</span>
                  <span>出发日期：{{ displayValue(row.departureDate) }}</span>
                  <span>返程日期：{{ displayValue(row.returnDate) }}</span>
                  <span>预订截止：{{ displayValue(row.bookingDeadline) }}</span>
                  <span>提前确认天数：{{ displayValue(row.serviceConfirmDaysBefore) }}</span>
                </div>
              </div>

              <div class="field-section">
                <strong>舱型信息</strong>
                <div class="field-grid">
                  <span>舱型编号：{{ displayValue(row.cabinNo) }}</span>
                  <span>舱型名称：{{ displayValue(row.cabinNameSnapshot) }}</span>
                  <span>大人入住人数：{{ displayValue(row.adultCapacity) }}</span>
                  <span>小孩入住人数：{{ displayValue(row.childCapacity) }}</span>
                  <span>舱型介绍：{{ displayValue(row.cabinDescription) }}</span>
                </div>
              </div>

              <div class="field-section">
                <strong>价格库存与发布</strong>
                <div class="field-grid">
                  <span>销售价：{{ formatYuanValue(row.salePrice) }}</span>
                  <span>划线价：{{ formatYuanValue(row.marketPrice) }}</span>
                  <span>差价规则：{{ priceRuleDisplay(row) }}</span>
                  <span>总库存：{{ displayValue(row.totalSeats) }}</span>
                  <span>可售库存：{{ displayValue(row.remainingSeats) }}</span>
                  <span>用户端状态：{{ publishStateDisplay(row) }}</span>
                  <span>发布备注：{{ displayValue(row.publishRemark) }}</span>
                </div>
              </div>
            </div>

            <div class="field-section field-section-text">
              <strong>详情内容</strong>
              <div class="field-text-grid">
                <div>
                  <span>邮轮介绍</span>
                  <p>{{ displayValue(row.shipDescription) }}</p>
                </div>
                <div>
                  <span>邮轮设施</span>
                  <p>{{ displayValue(row.shipFacilities) }}</p>
                </div>
                <div>
                  <span>舱型介绍</span>
                  <p>{{ displayValue(row.cabinDescription) }}</p>
                </div>
                <div>
                  <span>行程安排</span>
                  <p>{{ displayValue(row.itineraryContent) }}</p>
                </div>
                <div>
                  <span>费用说明</span>
                  <p>{{ displayValue(row.feeDescription) }}</p>
                </div>
                <div>
                  <span>预定须知</span>
                  <p>{{ displayValue(row.bookingNotice) }}</p>
                </div>
              </div>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="发布产品" min-width="300" fixed="left">
        <template #default="{ row }">
          <div class="product-cell">
            <div class="product-title-line">
              <el-input v-model="row.productName" maxlength="80" show-word-limit />
            </div>
            <span>{{ row.productUniqueId }}</span>
            <div v-if="getRowTags(row).length" class="tag-preview">
              <el-tag
                v-for="tag in getRowTags(row)"
                :key="tag"
                size="small"
                type="info"
                effect="plain"
              >
                {{ tag }}
              </el-tag>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="航线快照" min-width="240">
        <template #default="{ row }">
          <div class="relation-cell">
            <strong>{{ row.routeName }}</strong>
            <span>{{ row.routeNo || '-' }} / {{ row.shipName || '-' }}</span>
            <span>{{ row.departurePortName || '-' }} → {{ row.destinationName || '-' }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="航期" min-width="210">
        <template #default="{ row }">
          <div class="relation-cell">
            <strong>{{ row.scheduleNo }}</strong>
            <span>{{ row.departureDate || '-' }} 至 {{ row.returnDate || '-' }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="舱型" min-width="220">
        <template #default="{ row }">
          <div class="relation-cell">
            <strong>{{ row.cabinNameSnapshot }}</strong>
            <span>{{ row.cabinNo || '-' }}</span>
            <span>大人 {{ row.adultCapacity ?? '-' }} / 小孩 {{ row.childCapacity ?? '-' }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="销售价(元)" width="150">
        <template #default="{ row }">
          <el-input-number
            v-model="row.salePrice"
            :min="0"
            :precision="2"
            :step="100"
            controls-position="right"
            class="table-number"
            @change="refreshMarketPrice(row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="划线价(元)" width="150">
        <template #default="{ row }">
          <el-input-number
            v-model="row.marketPrice"
            :min="0"
            :precision="2"
            :step="100"
            controls-position="right"
            class="table-number"
          />
        </template>
      </el-table-column>
      <el-table-column label="可售库存" width="120">
        <template #default="{ row }">
          <el-input-number
            v-model="row.remainingSeats"
            :min="0"
            :max="row.totalSeats"
            :step="1"
            controls-position="right"
            class="stock-number"
            @change="normalizeStock(row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="用户端状态" width="120" align="center">
        <template #default="{ row }">
          <el-switch v-model="row.onShelf" active-text="上架" inactive-text="下架" />
        </template>
      </el-table-column>
      <el-table-column label="库存状态" width="110" align="center">
        <template #default="{ row }">
          <el-tag :type="row.remainingSeats > 0 ? 'success' : 'info'" effect="plain">
            {{ row.remainingSeats > 0 ? '可售' : '售罄' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right" align="center">
        <template #default="{ row }">
          <div class="action-cell">
            <el-button link type="primary" @click="editPublishRow(row)">编辑发布内容</el-button>
            <el-button link type="warning" @click="reimportSourceSnapshot(row)">重新导入快照</el-button>
            <el-button link type="danger" @click="removePublishRow(row.scheduleCabinId)">
              移除
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-else description="请选择航线、航期和舱型" />

    <div class="publish-actions">
      <el-button :disabled="!publishRows.length" @click="syncPublishRowsFromSelectedCabins">
        <Icon icon="ep:refresh-right" class="mr-5px" />
        按已选舱型刷新列表
      </el-button>
      <el-button
        type="primary"
        :loading="saveLoading"
        :disabled="!publishRows.length"
        @click="savePublishRows"
      >
        <Icon icon="ep:check" class="mr-5px" />
        保存发布
      </el-button>
    </div>
  </ContentWrap>

  <el-drawer
    v-model="editorVisible"
    title="编辑发布内容"
    size="760px"
    append-to-body
    destroy-on-close
  >
    <el-form v-if="editingRow" label-position="top" class="publish-editor">
      <section class="editor-section">
        <div class="editor-section-title">产品展示</div>
        <el-row :gutter="12">
          <el-col :span="24">
            <el-form-item label="产品名称">
              <el-input v-model="editingRow.productName" maxlength="80" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="产品唯一ID">
              <el-input v-model="editingRow.productUniqueId" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="标签">
              <el-input v-model="editingRow.routeTags" placeholder="多个标签用逗号或顿号分隔" />
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">航线展示</div>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="航线编号">
              <el-input v-model="editingRow.routeNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="航线名称">
              <el-input v-model="editingRow.routeName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮轮名称">
              <el-input v-model="editingRow.shipName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出发港">
              <el-input v-model="editingRow.departurePortName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="目的地">
              <el-input v-model="editingRow.destinationName" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="天数">
              <el-input-number
                v-model="editingRow.durationDays"
                :min="0"
                :step="1"
                controls-position="right"
                class="editor-number"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="晚数">
              <el-input-number
                v-model="editingRow.durationNights"
                :min="0"
                :step="1"
                controls-position="right"
                class="editor-number"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="航线图片">
              <UploadImgs
                v-model="editingRow.routeImageUrls"
                :limit="8"
                width="118px"
                height="76px"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">邮轮介绍</div>
        <el-row :gutter="12">
          <el-col :span="24">
            <el-form-item label="邮轮图片">
              <UploadImgs
                v-model="editingRow.shipImageUrls"
                :limit="8"
                width="118px"
                height="76px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="邮轮介绍">
              <el-input
                v-model="editingRow.shipDescription"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 6 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="邮轮设施">
              <el-input
                v-model="editingRow.shipFacilities"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 6 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">航期信息</div>
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="航期编号">
              <el-input v-model="editingRow.scheduleNo" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="出发日期">
              <el-input v-model="editingRow.departureDate" placeholder="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="返程日期">
              <el-input v-model="editingRow.returnDate" placeholder="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预订截止">
              <el-input v-model="editingRow.bookingDeadline" placeholder="YYYY-MM-DD HH:mm:ss" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="提前确认天数">
              <el-input-number
                v-model="editingRow.serviceConfirmDaysBefore"
                :min="0"
                :step="1"
                controls-position="right"
                class="editor-number"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">舱型信息</div>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="舱型编号">
              <el-input v-model="editingRow.cabinNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="舱型名称">
              <el-input v-model="editingRow.cabinNameSnapshot" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="大人入住人数">
              <el-input-number
                v-model="editingRow.adultCapacity"
                :min="0"
                :step="1"
                controls-position="right"
                class="editor-number"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="小孩入住人数">
              <el-input-number
                v-model="editingRow.childCapacity"
                :min="0"
                :step="1"
                controls-position="right"
                class="editor-number"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="舱型图片">
              <UploadImgs
                v-model="editingRow.cabinImageUrls"
                :limit="8"
                width="118px"
                height="76px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="舱型介绍">
              <el-input
                v-model="editingRow.cabinDescription"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 6 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">用户端详情内容</div>
        <el-row :gutter="12">
          <el-col :span="24">
            <el-form-item label="行程安排">
              <el-input
                v-model="editingRow.itineraryContent"
                type="textarea"
                :autosize="{ minRows: 4, maxRows: 8 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="费用说明">
              <el-input
                v-model="editingRow.feeDescription"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 6 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="预定须知">
              <el-input
                v-model="editingRow.bookingNotice"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 6 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">销售与发布</div>
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="销售价(元)">
              <el-input-number
                v-model="editingRow.salePrice"
                :min="0"
                :precision="2"
                :step="100"
                controls-position="right"
                class="editor-number"
                @change="refreshMarketPrice(editingRow)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="划线价(元)">
              <el-input-number
                v-model="editingRow.marketPrice"
                :min="0"
                :precision="2"
                :step="100"
                controls-position="right"
                class="editor-number"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="差价规则">
              <el-select
                v-model="editingRow.priceRuleMode"
                class="!w-full"
                @change="refreshMarketPrice(editingRow)"
              >
                <el-option label="固定差价" value="FIXED_DIFF" />
                <el-option label="比例差价" value="PERCENT_DIFF" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col v-if="editingRow.priceRuleMode === 'FIXED_DIFF'" :span="8">
            <el-form-item label="固定差价(元)">
              <el-input-number
                v-model="editingRow.singleRoomDiffPrice"
                :min="0"
                :precision="2"
                :step="100"
                controls-position="right"
                class="editor-number"
                @change="refreshMarketPrice(editingRow)"
              />
            </el-form-item>
          </el-col>
          <el-col v-else :span="8">
            <el-form-item label="比例差价(%)">
              <el-input-number
                v-model="editingRow.percentDiff"
                :min="0"
                :precision="2"
                :step="1"
                controls-position="right"
                class="editor-number"
                @change="refreshMarketPrice(editingRow)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="总库存">
              <el-input-number
                v-model="editingRow.totalSeats"
                :min="0"
                :step="1"
                controls-position="right"
                class="editor-number"
                @change="normalizeStock(editingRow)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="可售库存">
              <el-input-number
                v-model="editingRow.remainingSeats"
                :min="0"
                :max="editingRow.totalSeats"
                :step="1"
                controls-position="right"
                class="editor-number"
                @change="normalizeStock(editingRow)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="用户端状态">
              <el-switch v-model="editingRow.onShelf" active-text="上架" inactive-text="下架" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="发布备注">
              <el-input
                v-model="editingRow.publishRemark"
                type="textarea"
                :autosize="{ minRows: 2, maxRows: 4 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </section>
    </el-form>

    <template #footer>
      <el-button @click="editorVisible = false">关闭</el-button>
      <el-button type="primary" @click="finishEditing">完成</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import {
  CruiseRouteApi,
  CruiseScheduleApi,
  CruiseScheduleCabinApi,
  CruiseShipApi
} from '@/api/cruise'
import { UploadImgs } from '@/components/UploadFile'
import { buildProductPublishSubmitData, calculateMarketPriceYuan } from '../../config'

defineOptions({ name: 'CruiseProductPublish' })

type PriceRuleMode = 'FIXED_DIFF' | 'PERCENT_DIFF'

interface PublishRow {
  id: number | string
  routeId: number | string
  scheduleId: number | string
  scheduleCabinId: number | string
  productUniqueId: string
  productName: string
  routeNo?: string
  routeName: string
  routeImageUrl?: string
  routeImageUrls?: string[]
  routeTags?: string
  shipId?: number | string
  shipName?: string
  shipImageUrl?: string
  shipImageUrls?: string[]
  shipDescription?: string
  shipFacilities?: string
  departurePortName?: string
  destinationName?: string
  durationDays?: number
  durationNights?: number
  itineraryContent?: string
  feeDescription?: string
  bookingNotice?: string
  scheduleNo: string
  departureDate?: string
  returnDate?: string
  bookingDeadline?: string
  serviceConfirmDaysBefore?: number
  cabinNo?: string
  cabinName: string
  cabinNameSnapshot: string
  cabinImageUrl?: string
  cabinImageUrls?: string[]
  cabinDescription?: string
  adultCapacity?: number
  childCapacity?: number
  salePrice?: number
  marketPrice?: number
  priceRuleMode: PriceRuleMode
  singleRoomDiffPrice?: number
  percentDiff?: number
  totalSeats: number
  remainingSeats: number
  onShelf: boolean
  status: number | string
  publishRemark?: string
}

const message = useMessage()
const routes = ref<Record<string, any>[]>([])
const ships = ref<Record<string, any>[]>([])
const availableSchedules = ref<Record<string, any>[]>([])
const availableCabins = ref<Record<string, any>[]>([])
const selectedRouteId = ref<number | string>()
const selectedScheduleId = ref<number | string>()
const selectedCabinIds = ref<Array<number | string>>([])
const publishRows = ref<PublishRow[]>([])
const selectedTableRows = ref<PublishRow[]>([])
const routeLoading = ref(false)
const scheduleLoading = ref(false)
const cabinLoading = ref(false)
const saveLoading = ref(false)
const editorVisible = ref(false)
const editingRow = ref<PublishRow>()

const priceRuleOptions = [
  { label: '固定差价', value: 'FIXED_DIFF' },
  { label: '比例差价', value: 'PERCENT_DIFF' }
]

const batchForm = reactive<{
  salePrice?: number
  priceRuleMode: PriceRuleMode
  singleRoomDiffPrice?: number
  percentDiff?: number
  totalSeats?: number
  remainingSeats?: number
  onShelf: boolean
}>({
  priceRuleMode: 'FIXED_DIFF',
  onShelf: true
})

const enabledShelfStatusValues = new Set(['0', 'true', 'ENABLE', 'ENABLED', 'ON_SALE', 'LOW_STOCK'])

const isShelfEnabled = (value: unknown) =>
  value === true || enabledShelfStatusValues.has(String(value))

const canGenerateRows = computed(() =>
  Boolean(selectedRouteId.value && selectedScheduleId.value && selectedCabinIds.value.length)
)

const currentRoute = computed(() =>
  routes.value.find((item) => String(item.id) === String(selectedRouteId.value))
)
const currentSchedule = computed(() =>
  availableSchedules.value.find((item) => String(item.id) === String(selectedScheduleId.value))
)
const cabinPickerSubtitle = computed(() => {
  if (!availableCabins.value.length) return '当前航期暂无舱型'
  return `已选 ${selectedCabinIds.value.length} / 共 ${availableCabins.value.length} 个舱型`
})

const flowSteps = computed(() => [
  {
    key: 'route',
    index: 1,
    title: '选择航线',
    value: currentRoute.value?.routeName || currentRoute.value?.name || '未选择',
    active: Boolean(selectedRouteId.value),
    done: Boolean(selectedRouteId.value)
  },
  {
    key: 'schedule',
    index: 2,
    title: '选择航期',
    value: currentSchedule.value ? formatScheduleOption(currentSchedule.value) : '未选择',
    active: Boolean(selectedScheduleId.value),
    done: Boolean(selectedScheduleId.value)
  },
  {
    key: 'cabin',
    index: 3,
    title: '选择舱型',
    value: `${selectedCabinIds.value.length} 个舱型`,
    active: Boolean(selectedCabinIds.value.length),
    done: Boolean(publishRows.value.length)
  }
])

const batchTargetText = computed(() =>
  selectedTableRows.value.length
    ? `已选 ${selectedTableRows.value.length} 个产品`
    : `全部 ${publishRows.value.length} 个产品`
)

const summaryItems = computed(() => {
  const totalSeats = publishRows.value.reduce((sum, row) => sum + Number(row.totalSeats || 0), 0)
  const remainingSeats = publishRows.value.reduce(
    (sum, row) => sum + Number(row.remainingSeats || 0),
    0
  )
  const published = publishRows.value.filter((row) => row.onShelf).length
  return [
    { label: '产品数', value: publishRows.value.length },
    { label: '总库存', value: totalSeats },
    { label: '可售库存', value: remainingSeats },
    { label: '上架产品', value: published }
  ]
})

const trimText = (value: unknown) => String(value ?? '').trim()

const firstText = (...values: unknown[]) =>
  values.map(trimText).find((value) => value && value !== '-') || ''

const toFiniteNumber = (value: unknown) => {
  if (value === undefined || value === null || value === '') return undefined
  const numberValue = Number(value)
  return Number.isFinite(numberValue) ? numberValue : undefined
}

const centsToYuan = (value: unknown) => {
  const numberValue = toFiniteNumber(value)
  return numberValue === undefined ? undefined : Math.round(numberValue) / 100
}

const toCents = (value: unknown) => {
  const numberValue = toFiniteNumber(value)
  return numberValue === undefined ? undefined : Math.round(numberValue * 100)
}

const splitTags = (value: unknown) => {
  if (Array.isArray(value)) return value.map(trimText).filter(Boolean)
  return trimText(value)
    .split(/[，,、/|]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

const normalizeTagText = (value: unknown) => splitTags(value).join('，')

const getRowTags = (row: PublishRow) => splitTags(row.routeTags)

const normalizeImageList = (...values: unknown[]) => {
  const images = values.flatMap((value) => {
    if (Array.isArray(value)) return value
    const text = trimText(value)
    if (!text) return []
    if (text.startsWith('[')) {
      try {
        const parsed = JSON.parse(text)
        return Array.isArray(parsed) ? parsed : []
      } catch {
        return []
      }
    }
    return text.split(/[，,]/)
  })
  return Array.from(new Set(images.map(trimText).filter(Boolean)))
}

const getRouteImages = (row: PublishRow) =>
  normalizeImageList(row.routeImageUrls, row.routeImageUrl)

const getShipImages = (row: PublishRow) =>
  normalizeImageList(row.shipImageUrls, row.shipImageUrl)

const getCabinImages = (row: PublishRow) =>
  normalizeImageList(row.cabinImageUrls, row.cabinImageUrl)

const syncRowImages = (row: PublishRow) => {
  row.routeImageUrls = getRouteImages(row)
  row.routeImageUrl = row.routeImageUrls[0] || ''
  row.shipImageUrls = getShipImages(row)
  row.shipImageUrl = row.shipImageUrls[0] || ''
  row.cabinImageUrls = getCabinImages(row)
  row.cabinImageUrl = row.cabinImageUrls[0] || ''
}

const displayValue = (value: unknown, fallback = '-') => {
  const text = trimText(value)
  return text || fallback
}

const formatYuanValue = (value: unknown) => {
  const numberValue = toFiniteNumber(value)
  return numberValue === undefined ? '-' : `￥${numberValue.toFixed(2)}`
}

const durationDisplay = (row: PublishRow) => {
  const days = toFiniteNumber(row.durationDays)
  const nights = toFiniteNumber(row.durationNights)
  if (days !== undefined && nights !== undefined) return `${days}天 / ${nights}晚`
  if (days !== undefined) return `${days}天`
  if (nights !== undefined) return `${nights}晚`
  return '-'
}

const priceRuleDisplay = (row: PublishRow) => {
  if (row.priceRuleMode === 'PERCENT_DIFF') {
    return `比例差价 ${displayValue(row.percentDiff, '0')}%`
  }
  return `固定差价 ${formatYuanValue(row.singleRoomDiffPrice)}`
}

const publishStateDisplay = (row: PublishRow) => (row.onShelf ? '上架' : '下架')

const formatItineraryValue = (value: unknown) => {
  if (Array.isArray(value)) {
    return value
      .map((item, index) => {
        const day = item?.day || item?.dayIndex || index + 1
        const image = firstText(item?.imageUrl, item?.image, item?.pictureUrl)
        const content = firstText(item?.content, item?.text, item?.description)
        return [`第${day}天`, image ? `图片：${image}` : '', content].filter(Boolean).join('\n')
      })
      .filter(Boolean)
      .join('\n\n')
  }
  if (value && typeof value === 'object') {
    return formatItineraryValue((value as Record<string, any>).days || [])
  }
  return trimText(value)
}

const parseRouteDetailContent = (value: unknown) => {
  const result = {
    itineraryContent: '',
    feeDescription: '',
    bookingNotice: ''
  }
  const content = trimText(value)
  if (!content) return result
  const headingPattern = /^(行程安排|费用说明|预定须知|预订须知)[:：]\s*(.*)$/gm
  const matches = [...content.matchAll(headingPattern)]
  if (!matches.length) {
    result.itineraryContent = content
    return result
  }

  matches.forEach((match, index) => {
    const prop =
      match[1] === '行程安排'
        ? 'itineraryContent'
        : match[1] === '费用说明'
          ? 'feeDescription'
          : 'bookingNotice'
    const start = (match.index ?? 0) + match[0].length
    const end =
      index + 1 < matches.length ? (matches[index + 1].index ?? content.length) : content.length
    result[prop] = [trimText(match[2]), content.slice(start, end).trim()].filter(Boolean).join('\n')
  })
  return result
}

const buildProductUniqueId = (
  routeId: number | string,
  scheduleId: number | string,
  scheduleCabinId: number | string
) => `${routeId}_${scheduleId}_${scheduleCabinId}`

const formatScheduleOption = (schedule: Record<string, any>) =>
  [schedule.scheduleNo || schedule.scheduleCode, schedule.departureDate, schedule.returnDate]
    .filter(Boolean)
    .join(' / ')

const getCabinName = (cabin: Record<string, any>) =>
  firstText(cabin.cabinNameSnapshot, cabin.cabinTypeNameSnapshot, cabin.cabinTypeName) || '-'

const getCabinNo = (cabin: Record<string, any>) =>
  firstText(
    cabin.cabinNo,
    cabin.cabinCode,
    cabin.cabinTypeNo,
    cabin.cabinTypeCode,
    cabin.cabinTypeId,
    cabin.id
  ) || '-'

const getCabinImage = (cabin: Record<string, any>) =>
  normalizeImageList(cabin.cabinImageUrls, cabin.imageUrls, cabin.cabinImageUrl, cabin.imageUrl, cabin.coverImageUrl)[0] ||
  ''

const getCabinAdultCapacity = (cabin: Record<string, any>) =>
  cabin.adultCapacity ?? cabin.adultCount ?? cabin.adults ?? '-'

const getCabinChildCapacity = (cabin: Record<string, any>) =>
  cabin.childCapacity ?? cabin.childCount ?? cabin.children ?? '-'

const getRowsFromPage = (data: any) => (Array.isArray(data) ? data : data?.list || [])

const findShipForRoute = (route: Record<string, any> = {}, cabin: Record<string, any> = {}) => {
  const shipId = firstText(route.shipId, cabin.shipId)
  const shipName = firstText(
    route.shipName,
    route.shipNameSnapshot,
    cabin.shipName,
    cabin.shipNameSnapshot
  )
  return ships.value.find(
    (ship) =>
      (shipId && String(ship.id) === shipId) ||
      (shipName && firstText(ship.name, ship.shipName) === shipName)
  )
}

const buildSourceSnapshot = (cabin: Record<string, any>): Partial<PublishRow> => {
  const route = currentRoute.value || {}
  const schedule = currentSchedule.value || {}
  const ship = findShipForRoute(route, cabin) || {}
  const detailSections = parseRouteDetailContent(route.detailContent)
  const routeName = firstText(route.routeName, route.name, cabin.routeName, cabin.routeNameSnapshot) || '-'
  const scheduleNo =
    firstText(schedule.scheduleNo, schedule.scheduleCode, cabin.scheduleNo, cabin.scheduleCode) || '-'
  const cabinName = getCabinName(cabin)

  return {
    routeNo: firstText(route.routeNo, route.routeCode, route.code, cabin.routeNo, cabin.routeCode),
    routeName,
    routeImageUrl: normalizeImageList(
      route.routeImageUrls,
      route.imageUrls,
      route.coverImageUrl,
      route.routeImageUrl,
      route.imageUrl,
      cabin.routeImageUrls,
      cabin.routeImageUrl
    )[0],
    routeImageUrls: normalizeImageList(
      route.routeImageUrls,
      route.imageUrls,
      route.coverImageUrl,
      route.routeImageUrl,
      route.imageUrl,
      cabin.routeImageUrls,
      cabin.routeImageUrl
    ),
    routeTags: normalizeTagText(route.routeTags || route.tags || route.tagList || cabin.routeTags),
    shipId: route.shipId || cabin.shipId,
    shipName: firstText(
      ship.shipName,
      ship.name,
      route.shipName,
      route.shipNameSnapshot,
      cabin.shipName,
      cabin.shipNameSnapshot
    ),
    shipImageUrl: firstText(
      ship.coverImageUrl,
      ship.shipImageUrl,
      ship.imageUrl,
      route.shipImageUrl,
      cabin.shipImageUrl
    ),
    shipImageUrls: normalizeImageList(
      ship.shipImageUrls,
      ship.imageUrls,
      ship.coverImageUrl,
      ship.shipImageUrl,
      ship.imageUrl,
      route.shipImageUrls,
      route.shipImageUrl,
      cabin.shipImageUrls,
      cabin.shipImageUrl
    ),
    shipDescription: firstText(ship.description, route.shipDescription, cabin.shipDescription),
    shipFacilities: firstText(ship.facilities, route.shipFacilities, cabin.shipFacilities),
    departurePortName: firstText(
      route.departurePortName,
      route.departurePortNameSnapshot,
      route.departurePort,
      cabin.departurePortName,
      cabin.departurePort
    ),
    destinationName: firstText(route.destinationName, route.destination, cabin.destinationName, cabin.destination),
    durationDays: toFiniteNumber(route.durationDays ?? route.days ?? cabin.durationDays),
    durationNights: toFiniteNumber(route.durationNights ?? route.nights ?? cabin.durationNights),
    itineraryContent:
      formatItineraryValue(route.itineraryContent || route.routeDays || route.itineraryDays) ||
      detailSections.itineraryContent,
    feeDescription: firstText(route.feeDescription, detailSections.feeDescription, cabin.feeDescription),
    bookingNotice: firstText(route.bookingNotice, detailSections.bookingNotice, cabin.bookingNotice),
    scheduleNo,
    departureDate: firstText(schedule.departureDate, cabin.departureDate),
    returnDate: firstText(schedule.returnDate, cabin.returnDate),
    bookingDeadline: firstText(schedule.bookingDeadline, cabin.bookingDeadline),
    serviceConfirmDaysBefore: toFiniteNumber(
      schedule.serviceConfirmDaysBefore ?? cabin.serviceConfirmDaysBefore
    ),
    cabinNo: getCabinNo(cabin),
    cabinName,
    cabinNameSnapshot: cabinName,
    cabinImageUrl: getCabinImage(cabin),
    cabinImageUrls: normalizeImageList(
      cabin.cabinImageUrls,
      cabin.imageUrls,
      cabin.cabinImageUrl,
      cabin.imageUrl,
      cabin.coverImageUrl
    ),
    cabinDescription: firstText(cabin.cabinDescription, cabin.description, cabin.introduction),
    adultCapacity: toFiniteNumber(cabin.adultCapacity ?? cabin.adultCount ?? cabin.adults),
    childCapacity: toFiniteNumber(cabin.childCapacity ?? cabin.childCount ?? cabin.children)
  }
}

const isCabinSelected = (cabinId: number | string) =>
  selectedCabinIds.value.some((id) => String(id) === String(cabinId))

const toggleCabinSelection = (cabinId: number | string) => {
  selectedCabinIds.value = isCabinSelected(cabinId)
    ? selectedCabinIds.value.filter((id) => String(id) !== String(cabinId))
    : [...selectedCabinIds.value, cabinId]
}

const selectAllCabins = () => {
  selectedCabinIds.value = availableCabins.value.map((cabin) => cabin.id)
}

const clearSelectedCabins = () => {
  selectedCabinIds.value = []
}

const loadRoutes = async () => {
  routeLoading.value = true
  try {
    const data = await CruiseRouteApi.getPage({ pageNo: 1, pageSize: 100 })
    routes.value = getRowsFromPage(data).filter((row) => isShelfEnabled(row.onShelf ?? row.status))
  } finally {
    routeLoading.value = false
  }
}

const loadShips = async () => {
  const data = await CruiseShipApi.getPage({ pageNo: 1, pageSize: 100 })
  ships.value = getRowsFromPage(data)
}

const loadSchedules = async (routeId: number | string) => {
  scheduleLoading.value = true
  try {
    const data = await CruiseScheduleApi.getPage({ pageNo: 1, pageSize: 100, routeId })
    availableSchedules.value = getRowsFromPage(data).filter((row) =>
      isShelfEnabled(row.onShelf ?? row.status)
    )
  } finally {
    scheduleLoading.value = false
  }
}

const loadCabins = async (routeId: number | string, scheduleId: number | string) => {
  cabinLoading.value = true
  try {
    const data = await CruiseScheduleCabinApi.getPage({
      pageNo: 1,
      pageSize: 100,
      routeId,
      scheduleId
    })
    availableCabins.value = getRowsFromPage(data)
  } finally {
    cabinLoading.value = false
  }
}

const normalizeStock = (row: PublishRow) => {
  row.totalSeats = Math.max(0, Math.trunc(Number(row.totalSeats || 0)))
  row.remainingSeats = Math.max(0, Math.trunc(Number(row.remainingSeats || 0)))
  if (row.remainingSeats > row.totalSeats) row.remainingSeats = row.totalSeats
}

const refreshMarketPrice = (row: PublishRow) => {
  row.marketPrice = calculateMarketPriceYuan(row)
}

const buildPublishRow = (cabin: Record<string, any>, forceSourceSnapshot = false): PublishRow => {
  const routeId = selectedRouteId.value!
  const scheduleId = selectedScheduleId.value!
  const scheduleCabinId = cabin.id
  const existing = publishRows.value.find(
    (row) => String(row.scheduleCabinId) === String(scheduleCabinId)
  )
  const source = buildSourceSnapshot(cabin)
  const keep = <K extends keyof PublishRow>(key: K, fallback: PublishRow[K]) =>
    (forceSourceSnapshot ? fallback : (existing?.[key] ?? cabin[key as string] ?? fallback)) as PublishRow[K]
  const productUniqueId = buildProductUniqueId(routeId, scheduleId, scheduleCabinId)
  const salePrice = existing?.salePrice ?? centsToYuan(cabin.salePrice)
  const priceRuleMode = (existing?.priceRuleMode ||
    cabin.priceRuleMode ||
    'FIXED_DIFF') as PriceRuleMode
  const fixedDiff =
    existing?.singleRoomDiffPrice ??
    centsToYuan(cabin.singleRoomDiffPrice) ??
    centsToYuan(Number(cabin.marketPrice || 0) - Number(cabin.salePrice || 0))
  const row: PublishRow = {
    id: scheduleCabinId,
    routeId,
    scheduleId,
    scheduleCabinId,
    productUniqueId,
    productName: forceSourceSnapshot
      ? [source.routeName, source.departureDate || source.scheduleNo, source.cabinNameSnapshot]
          .filter(Boolean)
          .join(' / ')
      : existing?.productName ||
        cabin.productName ||
        [source.routeName, source.departureDate || source.scheduleNo, source.cabinNameSnapshot]
          .filter(Boolean)
          .join(' / '),
    routeNo: keep('routeNo', source.routeNo),
    routeName: keep('routeName', source.routeName || '-'),
    routeImageUrl: keep('routeImageUrl', source.routeImageUrl),
    routeImageUrls: keep('routeImageUrls', source.routeImageUrls || []),
    routeTags: keep('routeTags', source.routeTags),
    shipId: keep('shipId', source.shipId),
    shipName: keep('shipName', source.shipName),
    shipImageUrl: keep('shipImageUrl', source.shipImageUrl),
    shipImageUrls: keep('shipImageUrls', source.shipImageUrls || []),
    shipDescription: keep('shipDescription', source.shipDescription),
    shipFacilities: keep('shipFacilities', source.shipFacilities),
    departurePortName: keep('departurePortName', source.departurePortName),
    destinationName: keep('destinationName', source.destinationName),
    durationDays: keep('durationDays', source.durationDays),
    durationNights: keep('durationNights', source.durationNights),
    itineraryContent: keep('itineraryContent', source.itineraryContent),
    feeDescription: keep('feeDescription', source.feeDescription),
    bookingNotice: keep('bookingNotice', source.bookingNotice),
    scheduleNo: keep('scheduleNo', source.scheduleNo || '-'),
    departureDate: keep('departureDate', source.departureDate),
    returnDate: keep('returnDate', source.returnDate),
    bookingDeadline: keep('bookingDeadline', source.bookingDeadline),
    serviceConfirmDaysBefore: keep(
      'serviceConfirmDaysBefore',
      source.serviceConfirmDaysBefore
    ),
    cabinNo: keep('cabinNo', source.cabinNo),
    cabinName: keep('cabinName', source.cabinName || '-'),
    cabinNameSnapshot: keep('cabinNameSnapshot', source.cabinNameSnapshot || '-'),
    cabinImageUrl: keep('cabinImageUrl', source.cabinImageUrl),
    cabinImageUrls: keep('cabinImageUrls', source.cabinImageUrls || []),
    cabinDescription: keep('cabinDescription', source.cabinDescription),
    adultCapacity: keep('adultCapacity', source.adultCapacity),
    childCapacity: keep('childCapacity', source.childCapacity),
    salePrice,
    marketPrice: existing?.marketPrice ?? centsToYuan(cabin.marketPrice),
    priceRuleMode,
    singleRoomDiffPrice: fixedDiff,
    percentDiff: existing?.percentDiff ?? cabin.percentDiff,
    totalSeats: Number(existing?.totalSeats ?? cabin.totalSeats ?? cabin.totalInventory ?? 0),
    remainingSeats: Number(
      existing?.remainingSeats ?? cabin.remainingSeats ?? cabin.availableInventory ?? 0
    ),
    onShelf: existing?.onShelf ?? isShelfEnabled(cabin.onShelf ?? cabin.status),
    status: existing?.status ?? cabin.status ?? 'ON_SALE',
    publishRemark: existing?.publishRemark ?? cabin.publishRemark
  }
  if (row.marketPrice === undefined) refreshMarketPrice(row)
  syncRowImages(row)
  normalizeStock(row)
  return row
}

const syncPublishRowsFromSelectedCabins = () => {
  const selectedCabins = availableCabins.value.filter((cabin) =>
    selectedCabinIds.value.some((id) => String(id) === String(cabin.id))
  )
  publishRows.value = selectedCabins.map((cabin) => buildPublishRow(cabin))
}

const resetCascade = () => {
  selectedRouteId.value = undefined
  selectedScheduleId.value = undefined
  selectedCabinIds.value = []
  availableSchedules.value = []
  availableCabins.value = []
  publishRows.value = []
  selectedTableRows.value = []
}

const handleSelectionChange = (rows: PublishRow[]) => {
  selectedTableRows.value = rows
}

const applyBatch = () => {
  const targetRows = selectedTableRows.value.length ? selectedTableRows.value : publishRows.value
  targetRows.forEach((row) => {
    if (batchForm.salePrice !== undefined) row.salePrice = batchForm.salePrice
    row.priceRuleMode = batchForm.priceRuleMode
    if (batchForm.priceRuleMode === 'FIXED_DIFF') {
      if (batchForm.singleRoomDiffPrice !== undefined) {
        row.singleRoomDiffPrice = batchForm.singleRoomDiffPrice
      }
      row.percentDiff = undefined
    } else {
      if (batchForm.percentDiff !== undefined) row.percentDiff = batchForm.percentDiff
      row.singleRoomDiffPrice = undefined
    }
    if (batchForm.totalSeats !== undefined) row.totalSeats = batchForm.totalSeats
    if (batchForm.remainingSeats !== undefined) row.remainingSeats = batchForm.remainingSeats
    row.onShelf = batchForm.onShelf
    normalizeStock(row)
    refreshMarketPrice(row)
  })
}

const editPublishRow = (row: PublishRow) => {
  syncRowImages(row)
  editingRow.value = row
  editorVisible.value = true
}

const finishEditing = () => {
  if (editingRow.value) {
    syncRowImages(editingRow.value)
    normalizeStock(editingRow.value)
  }
  editorVisible.value = false
}

const reimportSourceSnapshot = (row: PublishRow) => {
  const cabin =
    availableCabins.value.find((item) => String(item.id) === String(row.scheduleCabinId)) || row
  const sourceRow = buildPublishRow(cabin, true)
  Object.assign(row, {
    ...sourceRow,
    salePrice: row.salePrice,
    marketPrice: row.marketPrice,
    priceRuleMode: row.priceRuleMode,
    singleRoomDiffPrice: row.singleRoomDiffPrice,
    percentDiff: row.percentDiff,
    totalSeats: row.totalSeats,
    remainingSeats: row.remainingSeats,
    onShelf: row.onShelf,
    status: row.status,
    publishRemark: row.publishRemark
  })
  message.success('已重新导入来源快照，保存发布后生效')
}

const removePublishRow = (scheduleCabinId: number | string) => {
  publishRows.value = publishRows.value.filter(
    (row) => String(row.scheduleCabinId) !== String(scheduleCabinId)
  )
  selectedCabinIds.value = selectedCabinIds.value.filter(
    (id) => String(id) !== String(scheduleCabinId)
  )
}

const validatePublishRows = () => {
  for (const row of publishRows.value) {
    if (!trimText(row.productName)) return '请填写产品名称'
    if (!trimText(row.routeName)) return `${row.productName} 缺少航线名称`
    if (!trimText(row.cabinNameSnapshot)) return `${row.productName} 缺少舱型名称`
    if (toFiniteNumber(row.salePrice) === undefined) return `${row.productName} 缺少销售价`
    if (toFiniteNumber(row.marketPrice) === undefined) return `${row.productName} 缺少划线价`
    if (
      row.priceRuleMode === 'FIXED_DIFF' &&
      toFiniteNumber(row.singleRoomDiffPrice) === undefined
    ) {
      return `${row.productName} 缺少固定差价`
    }
    if (row.priceRuleMode === 'PERCENT_DIFF' && toFiniteNumber(row.percentDiff) === undefined) {
      return `${row.productName} 缺少比例差价`
    }
    normalizeStock(row)
  }
  return ''
}

const buildSavePayload = (row: PublishRow) => {
  syncRowImages(row)
  const data = buildProductPublishSubmitData({
    ...row,
    id: row.scheduleCabinId,
    status: row.onShelf ? 'ON_SALE' : 'OFF_SALE'
  })
  return {
    ...data,
    salePrice: toCents(data.salePrice),
    marketPrice: toCents(data.marketPrice),
    singleRoomDiffPrice:
      row.priceRuleMode === 'FIXED_DIFF' ? toCents(data.singleRoomDiffPrice) : undefined
  }
}

const savePublishRows = async () => {
  const error = validatePublishRows()
  if (error) {
    message.warning(error)
    return
  }

  saveLoading.value = true
  try {
    for (const row of publishRows.value) {
      await CruiseScheduleCabinApi.update(buildSavePayload(row))
    }
    message.success(`已保存 ${publishRows.value.length} 个发布产品`)
  } finally {
    saveLoading.value = false
  }
}

watch(selectedRouteId, async (routeId) => {
  selectedScheduleId.value = undefined
  selectedCabinIds.value = []
  availableSchedules.value = []
  availableCabins.value = []
  publishRows.value = []
  if (routeId) await loadSchedules(routeId)
})

watch(selectedScheduleId, async (scheduleId) => {
  selectedCabinIds.value = []
  availableCabins.value = []
  publishRows.value = []
  if (selectedRouteId.value && scheduleId) await loadCabins(selectedRouteId.value, scheduleId)
})

watch(selectedCabinIds, () => {
  syncPublishRowsFromSelectedCabins()
})

onMounted(() => {
  loadRoutes()
  loadShips()
})
</script>

<style scoped lang="scss">
.publish-header {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 18px;

  h2 {
    margin: 0;
    color: #1f2937;
    font-size: 20px;
    font-weight: 700;
  }

  p {
    margin: 6px 0 0;
    color: #667085;
    font-size: 13px;
  }
}

.publish-flow {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.flow-step {
  display: flex;
  gap: 12px;
  align-items: center;
  min-height: 70px;
  padding: 14px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #f8fafc;
  transition:
    border-color 0.2s ease,
    background 0.2s ease;

  &.is-active {
    border-color: #409eff;
    background: #eef6ff;
  }

  &.is-done .flow-step-index {
    color: #fff;
    background: #10b981;
  }
}

.flow-step-index {
  display: grid;
  width: 32px;
  height: 32px;
  color: #475467;
  font-weight: 700;
  background: #e5e7eb;
  border-radius: 50%;
  place-items: center;
}

.flow-step-title {
  color: #101828;
  font-weight: 700;
}

.flow-step-value {
  max-width: 260px;
  margin-top: 4px;
  overflow: hidden;
  color: #667085;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.publish-cascade-form {
  margin-bottom: 2px;
}

.cascade-select {
  width: 260px;
}

.cabin-picker {
  min-height: 126px;
  padding: 14px;
  margin-top: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fbfcfe;
}

.cabin-picker-header {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;

  strong {
    display: block;
    color: #101828;
    font-size: 14px;
  }

  span {
    display: block;
    margin-top: 4px;
    color: #667085;
    font-size: 12px;
  }
}

.cabin-picker-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.cabin-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 10px;
}

.cabin-card {
  min-height: 126px;
  padding: 12px;
  cursor: pointer;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background: #fff;
  outline: none;
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    background 0.18s ease;

  &:hover,
  &:focus-visible {
    border-color: #79bbff;
    box-shadow: 0 6px 16px rgb(64 158 255 / 10%);
  }

  &.is-selected {
    border-color: #409eff;
    background: #eef6ff;
    box-shadow: 0 8px 20px rgb(64 158 255 / 14%);
  }
}

.cabin-card-title {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  justify-content: space-between;
}

.cabin-card-main {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 10px;
  min-width: 0;
}

.cabin-card-image {
  width: 72px;
  height: 72px;
  overflow: hidden;
  color: #98a2b3;
  font-size: 12px;
  line-height: 72px;
  text-align: center;
  background: #f2f4f7;
  border-radius: 6px;
}

.cabin-card-copy {
  min-width: 0;

  strong {
    display: block;
    color: #101828;
    font-size: 14px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    display: block;
    margin-top: 5px;
    color: #667085;
    font-size: 12px;
    word-break: break-all;
  }
}

.cabin-card-check {
  flex: 0 0 auto;
}

.cabin-card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-top: 14px;

  span {
    padding: 3px 8px;
    color: #475467;
    font-size: 12px;
    line-height: 20px;
    background: #f2f4f7;
    border-radius: 6px;
  }
}

.publish-toolbar {
  padding: 14px 14px 0;
  margin-bottom: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fbfcfe;
}

.toolbar-title {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 12px;

  strong {
    color: #101828;
  }

  span {
    color: #667085;
    font-size: 12px;
  }
}

.batch-form {
  margin-bottom: -4px;
}

.batch-number {
  width: 132px;
}

.percent-input {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  width: 132px;
}

.percent-number {
  flex: 1;
  width: 100%;
  min-width: 0;
}

.percent-symbol {
  flex: 0 0 auto;
  color: #475467;
  font-size: 13px;
  font-weight: 600;
}

.publish-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.summary-item {
  padding: 12px 14px;
  border: 1px solid #eaecf0;
  border-radius: 8px;
  background: #fff;

  span {
    display: block;
    color: #667085;
    font-size: 12px;
  }

  strong {
    display: block;
    margin-top: 6px;
    color: #111827;
    font-size: 20px;
  }
}

.publish-table {
  width: 100%;

  :deep(.el-table__row) {
    background: #fff;
  }

  :deep(.el-table__expanded-cell) {
    padding: 0;
    background: #f6f8fb;
  }

  :deep(.el-table__expanded-cell:hover) {
    background: #f6f8fb !important;
  }

  :deep(.el-table__cell) {
    vertical-align: middle;
  }
}

.product-cell,
.relation-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;

  span {
    color: #667085;
    font-size: 12px;
  }
}

.product-title-line {
  min-width: 0;
}

.tag-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.field-overview {
  display: grid;
  gap: 14px;
  min-width: 0;
  padding: 18px 22px 20px;
  border-top: 1px solid #e7edf5;
  background:
    linear-gradient(180deg, rgb(64 158 255 / 5%), rgb(255 255 255 / 0%) 148px),
    #f6f8fb;
}

.field-overview-head {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  justify-content: space-between;

  strong {
    display: block;
    color: #101828;
    font-size: 15px;
    font-weight: 800;
    line-height: 1.3;
  }

  span {
    display: block;
    margin-top: 4px;
    color: #667085;
    font-size: 12px;
    line-height: 1.4;
  }
}

.field-image-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.field-image-item {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  gap: 12px;
  align-items: stretch;
  min-width: 0;
  padding: 10px;
  border: 1px solid #e6ebf2;
  border-radius: 8px;
  background: #fff;

  > span {
    display: flex;
    align-items: center;
    color: #667085;
    font-size: 12px;
    font-weight: 700;
  }
}

.field-image,
.field-image-empty {
  width: 100%;
  height: 84px;
  overflow: hidden;
  border-radius: 6px;
  background: #f2f4f7;
}

.field-image-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
  gap: 8px;
  min-width: 0;
}

.field-image-empty {
  display: grid;
  color: #98a2b3;
  font-size: 12px;
  place-items: center;
}

.field-section-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.field-section {
  min-width: 0;
  padding: 14px;
  border: 1px solid #e6ebf2;
  border-radius: 8px;
  background: #fff;

  > strong {
    display: block;
    margin-bottom: 10px;
    color: #101828;
    font-size: 13px;
    font-weight: 800;
  }
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 16px;

  span {
    min-width: 0;
    overflow: hidden;
    color: #475467;
    font-size: 12px;
    line-height: 1.45;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.field-section-text {
  border-color: #dde7f3;
  background: #fff;
}

.field-text-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;

  div {
    min-width: 0;
    padding: 10px 12px;
    border-radius: 6px;
    background: #f8fafc;
  }

  span {
    display: block;
    margin-bottom: 4px;
    color: #667085;
    font-size: 12px;
    font-weight: 600;
  }

  p {
    max-height: 96px;
    margin: 0;
    overflow: auto;
    color: #344054;
    font-size: 12px;
    line-height: 1.5;
    white-space: pre-wrap;
    word-break: break-word;
  }
}

.relation-cell strong {
  color: #101828;
}

.table-number {
  width: 128px;
}

.stock-number {
  width: 96px;
}

.action-cell {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2px 10px;

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }
}

.publish-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 16px;
}

.publish-editor {
  padding-right: 6px;
}

.editor-section {
  padding: 16px 0 4px;
  border-bottom: 1px solid #eaecf0;

  &:first-child {
    padding-top: 0;
  }
}

.editor-section-title {
  margin-bottom: 12px;
  color: #101828;
  font-size: 15px;
  font-weight: 700;
}

.editor-number {
  width: 100%;
}

@media (max-width: 960px) {
  .publish-header,
  .publish-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .publish-flow,
  .publish-summary {
    grid-template-columns: 1fr;
  }

  .cascade-select,
  .batch-number,
  .percent-input {
    width: 100%;
  }

  .cabin-picker-header,
  .cabin-picker-actions {
    align-items: stretch;
  }

  .cabin-picker-header {
    flex-direction: column;
  }

  .cabin-card-grid {
    grid-template-columns: 1fr;
  }

  .field-image-row,
  .field-section-grid,
  .field-grid,
  .field-text-grid {
    grid-template-columns: 1fr;
  }
}
</style>
