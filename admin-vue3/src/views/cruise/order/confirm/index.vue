<template>
  <ContentWrap>
    <div class="page-head">
      <div>
        <h2>{{ pageTitle }}</h2>
        <p>{{ pageSubtitle }}</p>
      </div>
      <el-tag effect="plain" :type="pageBadgeType">{{ pageBadge }}</el-tag>
    </div>
  </ContentWrap>

  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :model="queryParams"
      :inline="true"
      label-width="84px"
      class="-mb-15px"
    >
      <el-form-item v-if="!isOrderPriceDiffPage" label="订单类型" prop="orderType">
        <el-select
          v-model="queryParams.orderType"
          clearable
          placeholder="全部类型"
          class="!w-180px"
        >
          <el-option label="航线订单" value="CRUISE_ORDER" />
          <el-option label="会员卡订单" value="MEMBER_ORDER" />
        </el-select>
      </el-form-item>
      <el-form-item label="订单号" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          clearable
          placeholder="请输入订单号"
          class="!w-220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="用户ID" prop="userId">
        <el-input-number
          v-model="queryParams.userId"
          :min="1"
          controls-position="right"
          class="!w-150px"
        />
      </el-form-item>
      <el-form-item v-if="!isOrderPriceDiffPage" label="订单状态" prop="status">
        <el-select
          v-model="queryParams.status"
          clearable
          placeholder="全部订单状态"
          class="!w-200px"
          @change="handleStatusSelectChange"
        >
          <el-option
            v-for="item in orderStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="isOrderPriceDiffPage" label="支付状态" prop="priceDiffPayStatus">
        <el-select
          v-model="queryParams.priceDiffPayStatus"
          clearable
          placeholder="全部支付状态"
          class="!w-180px"
          @change="handlePriceDiffPayStatusChange"
        >
          <el-option
            v-for="item in priceDiffPayStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="isOrderPriceDiffPage" label="推送状态" prop="priceDiffPushStatus">
        <el-select
          v-model="queryParams.priceDiffPushStatus"
          clearable
          placeholder="全部推送状态"
          class="!w-170px"
          @change="handleQuery"
        >
          <el-option
            v-for="item in priceDiffPushStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="!isOrderPriceDiffPage" label="确认阶段" prop="servicePhase">
        <el-select
          v-model="queryParams.servicePhase"
          clearable
          placeholder="全部阶段"
          class="!w-180px"
        >
          <el-option
            v-for="item in servicePhaseOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="isOrderPriceDiffPage ? '差价提交时间' : '下单时间'" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          type="daterange"
          value-format="YYYY-MM-DD HH:mm:ss"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          class="!w-300px"
        />
      </el-form-item>
      <el-form-item v-if="!isOrderPriceDiffPage" label="操作时间" prop="lastOperationTime">
        <el-date-picker
          v-model="queryParams.lastOperationTime"
          type="daterange"
          value-format="YYYY-MM-DD HH:mm:ss"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          class="!w-300px"
        />
      </el-form-item>
      <el-form-item v-if="isOrderPriceDiffPage" label="支付截止时间" prop="priceDiffExpireTime">
        <el-date-picker
          v-model="queryParams.priceDiffExpireTime"
          type="daterange"
          value-format="YYYY-MM-DD HH:mm:ss"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          class="!w-300px"
        />
      </el-form-item>
      <el-form-item v-if="isOrderPriceDiffPage" label="差价金额" prop="priceDiffAmountMinYuan">
        <el-input-number
          v-model="queryParams.priceDiffAmountMinYuan"
          :min="0"
          :precision="2"
          controls-position="right"
          placeholder="最低"
          class="!w-125px"
        />
        <span class="range-separator">-</span>
        <el-input-number
          v-model="queryParams.priceDiffAmountMaxYuan"
          :min="0"
          :precision="2"
          controls-position="right"
          placeholder="最高"
          class="!w-125px"
        />
      </el-form-item>
      <el-form-item v-if="isOrderPriceDiffPage" label="退款金额" prop="refundAmountMinYuan">
        <el-input-number
          v-model="queryParams.refundAmountMinYuan"
          :min="0"
          :precision="2"
          controls-position="right"
          placeholder="最低"
          class="!w-125px"
        />
        <span class="range-separator">-</span>
        <el-input-number
          v-model="queryParams.refundAmountMaxYuan"
          :min="0"
          :precision="2"
          controls-position="right"
          placeholder="最高"
          class="!w-125px"
        />
      </el-form-item>
      <el-form-item label="代理商" prop="agentId">
        <el-select v-model="queryParams.agentId" clearable placeholder="全部代理商" class="!w-170px">
          <el-option
            v-for="item in agentOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="航线" prop="routeId">
        <el-input-number
          v-model="queryParams.routeId"
          :min="1"
          controls-position="right"
          class="!w-150px"
        />
      </el-form-item>
      <el-form-item label="航期" prop="scheduleId">
        <el-input-number
          v-model="queryParams.scheduleId"
          :min="1"
          controls-position="right"
          class="!w-150px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <div class="status-shortcuts">
      <div class="status-shortcuts__filters">
        <span class="status-shortcuts__label">{{ statusShortcutLabel }}</span>
        <el-radio-group v-model="activeStatusShortcut" size="small" @change="handleStatusShortcutChange">
          <el-radio-button
            v-for="item in currentStatusShortcutOptions"
            :key="item.value"
            :label="item.value"
          >
            {{ item.label }}
          </el-radio-button>
        </el-radio-group>
      </div>
      <el-button v-if="isOrderPriceDiffPage" type="primary" @click="openAddPriceDiffOrder">
        <Icon icon="ep:plus" class="mr-5px" />新增差价订单
      </el-button>
    </div>
  </ContentWrap>

  <ContentWrap>
        <el-table
      v-loading="loading"
      :data="list"
      border
      stripe
      :empty-text="isOrderPriceDiffPage ? '暂无差价订单' : '暂无订单'"
    >
      <el-table-column
        v-if="isOrderPriceDiffPage"
        label="差价订单号"
        fixed
        min-width="180"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">{{ priceDiffOrderNo(row) }}</el-button>
        </template>
      </el-table-column>
      <el-table-column
        v-else
        label="订单号"
        prop="orderNo"
        fixed
        min-width="180"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">{{ row.orderNo || '-' }}</el-button>
        </template>
      </el-table-column>
      <el-table-column
        v-if="isOrderPriceDiffPage"
        label="订单号"
        prop="orderNo"
        min-width="170"
        show-overflow-tooltip
      />
      <el-table-column v-if="!isOrderPriceDiffPage" label="订单类型" prop="orderType" align="center" width="110">
        <template #default="{ row }">
          <el-tag :type="orderTypeTagType(row.orderType)" effect="plain">
            {{ orderTypeLabel(row.orderType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="isOrderPriceDiffPage ? '差价提交时间' : '下单时间'" width="160">
        <template #default="{ row }">
          {{ formatDateTime(isOrderPriceDiffPage ? priceDiffSubmitTime(row) : row.createTime) }}
        </template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="上一次操作时间" width="170">
        <template #default="{ row }">{{ formatDateTime(lastOperationTime(row)) }}</template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="完成时间" width="170">
        <template #default="{ row }">{{ formatDateTime(completionTime(row)) }}</template>
      </el-table-column>
      <el-table-column label="用户ID" prop="userId" align="center" width="100" />
      <el-table-column label="代理商" prop="agentName" min-width="130" show-overflow-tooltip>
        <template #default="{ row }">{{ row.agentName || '无' }}</template>
      </el-table-column>

      <el-table-column v-if="isOrderPriceDiffPage" label="差价推送时间" width="170">
        <template #default="{ row }">{{ formatDateTime(priceDiffPushTime(row)) }}</template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="原目标航线" min-width="190" show-overflow-tooltip>
        <template #default="{ row }">{{ originalTargetRoute(row) }}</template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="修改后目标航线" min-width="190" show-overflow-tooltip>
        <template #default="{ row }">{{ modifiedTargetRoute(row) }}</template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="原出发时间" width="130">
        <template #default="{ row }">{{ formatDate(originalDepartureTime(row), 'YYYY-MM-DD') }}</template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="修改后出发日期" width="140">
        <template #default="{ row }">{{ formatDate(modifiedDepartureDate(row), 'YYYY-MM-DD') }}</template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="原仓型" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">{{ originalCabinName(row) }}</template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="修改后仓型" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">{{ modifiedCabinName(row) }}</template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="订单原金额" align="right" width="130">
        <template #default="{ row }">{{ formatMoney(originalOrderAmount(row)) }}</template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="修改后订单金额" align="right" width="140">
        <template #default="{ row }">{{ formatMoney(modifiedOrderAmount(row)) }}</template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="差价" align="right" width="120">
        <template #default="{ row }"><span class="money">{{ formatMoney(priceDiffAmount(row)) }}</span></template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="支付截止时间" width="170">
        <template #default="{ row }">{{ formatDateTime(priceDiffExpireTime(row)) }}</template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="备注" min-width="220" show-overflow-tooltip>
        <template #default="{ row }">{{ priceDiffRemark(row) }}</template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="推送状态" align="center" width="110">
        <template #default="{ row }">
          <el-tag :type="priceDiffPushStatus(row).type">{{ priceDiffPushStatus(row).label }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column v-if="isOrderPriceDiffPage" label="支付状态" align="center" width="110">
        <template #default="{ row }">
          <el-tag :type="priceDiffPaymentStatus(row).type">{{ priceDiffPaymentStatus(row).label }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column v-if="!isOrderPriceDiffPage" label="订单内容" min-width="220" show-overflow-tooltip>
        <template #default="{ row }">{{ orderContentText(row) }}</template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="邮轮" min-width="130" show-overflow-tooltip>
        <template #default="{ row }">{{ isMemberOrder(row) ? '-' : row.shipNameSnapshot || '-' }}</template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="出发日期" prop="departureDate" width="120">
        <template #default="{ row }">{{ isMemberOrder(row) ? '-' : formatDate(row.departureDate, 'YYYY-MM-DD') }}</template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="舱型" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">{{ isMemberOrder(row) ? '-' : row.cabinNameSnapshot || '-' }}</template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="人数" prop="passengerCount" align="center" width="80">
        <template #default="{ row }">{{ isMemberOrder(row) ? '-' : row.passengerCount }}</template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="订单金额" prop="totalAmount" align="right" width="120">
        <template #default="{ row }"><span class="money">{{ formatMoney(orderAmount(row)) }}</span></template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="会员卡抵扣金额" prop="memberDiscountAmount" align="right" width="140">
        <template #default="{ row }">
          <span class="discount-money">{{ formatMoney(memberCardDeductionAmount(row)) }}</span>
        </template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="支付金额" prop="priceAdjustPaidAmount" align="right" width="130">
        <template #default="{ row }">{{ formatMoney(orderPaymentAmount(row)) }}</template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="差价金额" prop="priceAdjustAmount" align="right" width="120">
        <template #default="{ row }">{{ isMemberOrder(row) ? '-' : formatMoney(row.priceAdjustAmount) }}</template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="退款金额" prop="refundAmount" align="right" width="120">
        <template #default="{ row }">{{ formatMoney(row.refundAmount) }}</template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="确认提醒" min-width="150">
        <template #default="{ row }">
          <el-tag :type="isInConfirmWindow(row) ? 'warning' : 'info'" effect="plain">
            {{ serviceReminderText(row) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="客服备注" prop="serviceRemark" min-width="220" show-overflow-tooltip>
        <template #default="{ row }">{{ row.serviceRemark || '-' }}</template>
      </el-table-column>
      <el-table-column v-if="!isOrderPriceDiffPage" label="订单状态" prop="status" align="center" width="150">
        <template #default="{ row }">
          <el-tag :type="statusMeta(row.status, orderStatusMeta).type">
            {{ statusMeta(row.status, orderStatusMeta).label }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" :width="orderOperationColumnWidth">
        <template #default="{ row }">
          <el-button
            v-if="canShowOrderTableAction(row, 'detail')"
            link
            type="primary"
            @click="openDetail(row)"
            v-hasPermi="['cruise:order:query']"
            >详情</el-button
          >
          <el-button
            v-if="isOrderPriceDiffPage"
            link
            type="primary"
            :disabled="priceDiffPushStatusValue(row) === 'PUSHED'"
            @click="openEditPriceDiffOrder(row)"
            v-hasPermi="['cruise:order:confirm']"
            >编辑</el-button
          >
          <el-button
            v-if="isOrderPriceDiffPage && priceDiffPushStatusValue(row) !== 'PUSHED'"
            link
            type="success"
            @click="pushPriceDiffToClient(row)"
            v-hasPermi="['cruise:order:confirm']"
            >推送</el-button
          >
          <el-button
            v-if="canShowOrderTableAction(row, 'confirm')"
            link
            type="success"
            @click="openConfirm(row, false)"
            v-hasPermi="['cruise:order:confirm']"
            >确认订单</el-button
          >
          <el-button
            v-if="canShowOrderTableAction(row, 'partialRefund')"
            link
            type="warning"
            @click="openPartialRefund(row)"
            v-hasPermi="['cruise:refund:create']"
            >申请退款</el-button
          >
          <el-button
            v-if="canShowOrderTableAction(row, 'change')"
            link
            type="primary"
            @click="openChange(row)"
            v-hasPermi="['cruise:order:change']"
            >修改订单</el-button
          >
          <el-button
            v-if="canShowOrderTableAction(row, 'boarding')"
            link
            type="success"
            @click="openBoarding(row)"
            v-hasPermi="['cruise:order:confirm']"
            >确认出发登船</el-button
          >

          <el-button
            v-if="canShowOrderTableAction(row, 'complete')"
            link
            type="success"
            @click="openComplete(row)"
            v-hasPermi="['cruise:order:confirm']"
            >订单完成</el-button
          >
          <el-button
            v-if="canShowOrderTableAction(row, 'cancel')"
            link
            type="danger"
            @click="openCancel(row)"
            v-hasPermi="['cruise:order:cancel']"
            >取消订单</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>

  <el-drawer v-model="detailVisible" size="72%" :title="`订单详情 ${currentDetail?.orderNo || ''}`">
    <div v-loading="detailLoading">
      <div class="detail-head">
        <div>
          <strong>{{ currentDetail?.orderNo || '-' }}</strong>
          <span>
            {{ orderContentText(currentDetail) }}
            <template v-if="!isMemberOrder(currentDetail)"> / {{ currentDetail?.cabinNameSnapshot || '-' }}</template>
          </span>
        </div>
        <div class="detail-actions">

          <el-button
            v-if="canShowOrderDetailAction('confirm')"
            type="success"
            plain
            @click="openConfirm(currentDetail, false)"
            v-hasPermi="['cruise:order:confirm']"
          >
            <Icon icon="ep:check" class="mr-5px" />确认订单
          </el-button>
          <el-button
            v-if="canShowOrderDetailAction('change')"
            type="primary"
            plain
            @click="openChange(currentDetail)"
            v-hasPermi="['cruise:order:change']"
          >
            <Icon icon="ep:calendar" class="mr-5px" />修改订单
          </el-button>
          <el-button
            v-if="canShowOrderDetailAction('boarding')"
            type="success"
            plain
            @click="openBoarding(currentDetail)"
            v-hasPermi="['cruise:order:confirm']"
          >
            <Icon icon="ep:ship" class="mr-5px" />确认出发登船
          </el-button>
          <el-button
            v-if="canShowOrderDetailAction('complete')"
            type="success"
            plain
            @click="openComplete(currentDetail)"
            v-hasPermi="['cruise:order:confirm']"
          >
            <Icon icon="ep:circle-check" class="mr-5px" />订单完成
          </el-button>
          <el-button
            v-if="canShowOrderDetailAction('log')"
            plain
            @click="openLog(currentDetail)"
            v-hasPermi="['cruise:order:confirm']"
          >
            <Icon icon="ep:chat-dot-round" class="mr-5px" />客服备注
          </el-button>
          <el-button
            v-if="canShowOrderDetailAction('cancel')"
            type="danger"
            plain
            @click="openCancel(currentDetail)"
            v-hasPermi="['cruise:order:cancel']"
          >
            <Icon icon="ep:close" class="mr-5px" />取消订单
          </el-button>
        </div>
      </div>

      <h3 class="section-title">基础信息</h3>
      <el-descriptions :column="3" border class="mt-16px">
        <el-descriptions-item label="状态">
          <el-tag :type="statusMeta(currentDetail?.status, orderStatusMeta).type">
            {{ statusMeta(currentDetail?.status, orderStatusMeta).label }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="订单类型">
          <el-tag :type="orderTypeTagType(currentDetail?.orderType)" effect="plain">
            {{ orderTypeLabel(currentDetail?.orderType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="用户信息">
          {{ currentDetail?.userId || '-' }} / {{ currentDetail?.mobile || currentDetail?.userName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="代理商">{{ currentDetail?.agentName || '无' }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ formatDateTime(currentDetail?.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="上一次操作时间">{{ formatDateTime(lastOperationTime(currentDetail || {})) }}</el-descriptions-item>
      </el-descriptions>

      <h3 class="section-title">订单内容</h3>
      <el-descriptions v-if="isMemberOrder(currentDetail)" :column="3" border class="mt-16px">
        <el-descriptions-item label="储值卡套餐">{{ currentDetail?.memberPlanName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="订单内容">{{ orderContentText(currentDetail) }}</el-descriptions-item>
        <el-descriptions-item label="储值卡状态">{{ statusMeta(currentDetail?.status, orderStatusMeta).label }}</el-descriptions-item>
      </el-descriptions>
      <el-descriptions v-else :column="3" border class="mt-16px">
        <el-descriptions-item label="航线">{{ currentDetail?.routeNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮轮">{{ currentDetail?.shipNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="舱型">{{ currentDetail?.cabinNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="出发日期">{{ formatDate(currentDetail?.departureDate, 'YYYY-MM-DD') }}</el-descriptions-item>
        <el-descriptions-item label="返程日期">{{ formatDate(currentDetail?.returnDate, 'YYYY-MM-DD') }}</el-descriptions-item>
        <el-descriptions-item label="人数">{{ currentDetail?.passengerCount ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="出发港">{{ currentDetail?.departurePortNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="目的地">{{ currentDetail?.destinationNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="确认提醒">{{ serviceReminderText(currentDetail) }}</el-descriptions-item>
      </el-descriptions>

      <h3 class="section-title">金额信息</h3>
      <el-descriptions :column="3" border class="mt-16px">
        <el-descriptions-item label="订单金额">{{ formatMoney(currentDetail?.totalAmount) }}</el-descriptions-item>
        <el-descriptions-item label="会员卡抵扣金额">{{ formatMoney(memberCardDeductionAmount(currentDetail)) }}</el-descriptions-item>
        <el-descriptions-item label="已退款">{{ formatMoney(currentDetail?.refundAmount) }}</el-descriptions-item>
        <el-descriptions-item label="差价金额">{{ isMemberOrder(currentDetail) ? '-' : formatMoney(currentDetail?.priceAdjustAmount) }}</el-descriptions-item>
        <el-descriptions-item label="支付金额">{{ formatMoney(orderPaymentAmount(currentDetail)) }}</el-descriptions-item>
      </el-descriptions>


      <el-tabs v-model="detailTab" class="mt-18px">
        <el-tab-pane v-if="!isMemberOrder(currentDetail)" label="登船人" name="passengers">
          <el-table :data="currentDetail?.passengers || []" border stripe empty-text="暂无登船人">
            <el-table-column label="姓名" min-width="120">
              <template #default="{ row }">{{ passengerName(row) }}</template>
            </el-table-column>
            <el-table-column label="英文名" min-width="140">
              <template #default="{ row }">{{ row.englishNameSnapshot || row.englishName || '-' }}</template>
            </el-table-column>
            <el-table-column label="证件类型" min-width="120">
              <template #default="{ row }">{{ passengerCertificateType(row) }}</template>
            </el-table-column>
            <el-table-column label="证件号" min-width="180">
              <template #default="{ row }">{{ row.certificateNoSnapshot || row.certificateNo || '-' }}</template>
            </el-table-column>
            <el-table-column label="手机号" min-width="130">
              <template #default="{ row }">{{ row.phoneSnapshot || row.mobile || row.phone || '-' }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="支付记录" name="payments">
          <el-table :data="currentDetail?.payments || []" border stripe empty-text="暂无支付记录">
            <el-table-column label="支付单号" min-width="180">
              <template #default="{ row }">{{ paymentNo(row) }}</template>
            </el-table-column>
            <el-table-column label="金额" prop="amount" align="right" width="120">
              <template #default="{ row }">{{ formatMoney(row.amount) }}</template>
            </el-table-column>
            <el-table-column label="状态" prop="status" align="center" width="120">
              <template #default="{ row }">
                <el-tag :type="statusMeta(row.status, paymentStatusMeta).type">{{
                  statusMeta(row.status, paymentStatusMeta).label
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="渠道" min-width="120">
              <template #default="{ row }">{{ paymentChannel(row) }}</template>
            </el-table-column>
            <el-table-column label="支付时间" min-width="170">
              <template #default="{ row }">{{ formatDate(paymentTime(row)) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane v-if="!isMemberOrder(currentDetail)" label="差价记录" name="priceAdjust">
          <el-table
            :data="currentDetail?.priceAdjustOrders || []"
            border
            stripe
            empty-text="暂无差价记录"
          >
            <el-table-column label="差价单号" prop="adjustNo" fixed min-width="180" />
            <el-table-column label="提交时间" width="160">
              <template #default="{ row }">{{ formatDateTime(detailAdjustmentSubmitTime(row)) }}</template>
            </el-table-column>
            <el-table-column label="原目标航线" min-width="190" show-overflow-tooltip>
              <template #default="{ row }">{{ detailAdjustmentOriginalRoute(row) }}</template>
            </el-table-column>
            <el-table-column label="修改后目标航线" min-width="190" show-overflow-tooltip>
              <template #default="{ row }">{{ detailAdjustmentModifiedRoute(row) }}</template>
            </el-table-column>
            <el-table-column label="原出发时间" width="130">
              <template #default="{ row }">{{ formatDate(detailAdjustmentOriginalDeparture(row), 'YYYY-MM-DD') }}</template>
            </el-table-column>
            <el-table-column label="修改后出发日期" width="140">
              <template #default="{ row }">{{ formatDate(detailAdjustmentModifiedDeparture(row), 'YYYY-MM-DD') }}</template>
            </el-table-column>
            <el-table-column label="原仓型" min-width="150" show-overflow-tooltip>
              <template #default="{ row }">{{ detailAdjustmentOriginalCabin(row) }}</template>
            </el-table-column>
            <el-table-column label="修改后仓型" min-width="150" show-overflow-tooltip>
              <template #default="{ row }">{{ detailAdjustmentModifiedCabin(row) }}</template>
            </el-table-column>
            <el-table-column label="订单原金额" align="right" width="130">
              <template #default="{ row }">{{ formatMoney(detailAdjustmentOriginalAmount(row)) }}</template>
            </el-table-column>
            <el-table-column label="修改后订单金额" align="right" width="140">
              <template #default="{ row }">{{ formatMoney(detailAdjustmentModifiedAmount(row)) }}</template>
            </el-table-column>
            <el-table-column label="差价金额" align="right" width="120">
              <template #default="{ row }"><span class="money">{{ formatMoney(detailAdjustmentPriceDiffAmount(row)) }}</span></template>
            </el-table-column>
            <el-table-column label="退款金额" align="right" width="120">
              <template #default="{ row }">{{ formatMoney(detailAdjustmentRefundAmount(row)) }}</template>
            </el-table-column>
            <el-table-column label="支付截止时间" width="170">
              <template #default="{ row }">{{ formatDateTime(detailAdjustmentExpireTime(row)) }}</template>
            </el-table-column>
            <el-table-column label="推送状态" align="center" width="110">
              <template #default="{ row }">
                <el-tag :type="detailPriceDiffPushStatus(row).type">{{ detailPriceDiffPushStatus(row).label }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="支付状态" align="center" width="110">
              <template #default="{ row }">
                <el-tag :type="detailPriceDiffPaymentStatus(row).type">{{ detailPriceDiffPaymentStatus(row).label }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="备注" min-width="220" show-overflow-tooltip>
              <template #default="{ row }">{{ detailAdjustmentRemark(row) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane v-if="!isMemberOrder(currentDetail)" label="改期申请" name="changes">
          <el-table
            :data="currentDetail?.changeRequests || []"
            border
            stripe
            empty-text="暂无改期申请"
          >
            <el-table-column label="申请单号" prop="requestNo" fixed min-width="180" />
            <el-table-column label="申请时间" width="160">
              <template #default="{ row }">{{ formatDateTime(detailAdjustmentSubmitTime(row)) }}</template>
            </el-table-column>
            <el-table-column label="类型" prop="changeType" min-width="110" />
            <el-table-column label="原目标航线" min-width="190" show-overflow-tooltip>
              <template #default="{ row }">{{ detailAdjustmentOriginalRoute(row) }}</template>
            </el-table-column>
            <el-table-column label="修改后目标航线" min-width="190" show-overflow-tooltip>
              <template #default="{ row }">{{ detailAdjustmentModifiedRoute(row) }}</template>
            </el-table-column>
            <el-table-column label="原出发时间" width="130">
              <template #default="{ row }">{{ formatDate(detailAdjustmentOriginalDeparture(row), 'YYYY-MM-DD') }}</template>
            </el-table-column>
            <el-table-column label="修改后出发日期" width="140">
              <template #default="{ row }">{{ formatDate(detailAdjustmentModifiedDeparture(row), 'YYYY-MM-DD') }}</template>
            </el-table-column>
            <el-table-column label="原仓型" min-width="150" show-overflow-tooltip>
              <template #default="{ row }">{{ detailAdjustmentOriginalCabin(row) }}</template>
            </el-table-column>
            <el-table-column label="修改后仓型" min-width="150" show-overflow-tooltip>
              <template #default="{ row }">{{ detailAdjustmentModifiedCabin(row) }}</template>
            </el-table-column>

          </el-table>
        </el-tab-pane>
        <el-tab-pane label="客服备注" name="logs">
          <el-table
            :data="currentDetail?.communicationLogs || []"
            border
            stripe
            empty-text="暂无客服备注"
          >
            <el-table-column label="方式" prop="contactType" min-width="110" />
            <el-table-column label="结果" min-width="120">
              <template #default="{ row }">{{ contactResultText(row.contactResult) }}</template>
            </el-table-column>
            <el-table-column label="内容" prop="content" min-width="260" show-overflow-tooltip />
            <el-table-column label="操作人" prop="operatorName" min-width="120" />
            <el-table-column label="联系时间" prop="contactedTime" min-width="170">
              <template #default="{ row }">{{ formatDate(row.contactedTime || row.createTime) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="状态日志" name="statusLogs">
          <el-table :data="currentDetail?.statusLogs || []" border stripe empty-text="暂无状态日志">
            <el-table-column label="流转" min-width="220">
              <template #default="{ row }">
                {{ statusMeta(row.beforeStatus, orderStatusMeta).label }} ->
                {{ statusMeta(row.afterStatus, orderStatusMeta).label }}
              </template>
            </el-table-column>
            <el-table-column label="动作" prop="actionType" min-width="140" />
            <el-table-column label="操作端" prop="operatorType" width="100" />
            <el-table-column label="操作人" prop="operatorName" min-width="120" />
            <el-table-column label="备注" prop="remark" min-width="220" show-overflow-tooltip />
            <el-table-column label="操作时间" prop="createTime" min-width="170">
              <template #default="{ row }">{{ formatDate(row.createTime) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </div>
  </el-drawer>

  <el-dialog
    v-model="addPriceDiffVisible"
    :title="priceDiffFormMode === 'edit' ? '编辑差价订单' : '新增差价订单'"
    width="760px"
  >
    <el-form ref="addPriceDiffFormRef" :model="addPriceDiffForm" :rules="addPriceDiffRules" label-width="128px">
      <el-form-item label="订单号" prop="orderNo">
        <div class="order-match-row">
          <el-input
            v-model="addPriceDiffForm.orderNo"
            placeholder="请输入完整订单号"
            :disabled="priceDiffFormMode === 'edit'"
            clearable
            @input="resetAddPriceDiffMatch"
          />
          <el-button
            v-if="priceDiffFormMode === 'create'"
            :loading="addPriceDiffMatchLoading"
            @click="matchAddPriceDiffOrder"
            >匹配订单</el-button
          >
        </div>
      </el-form-item>
      <el-alert
        v-if="addPriceDiffMatchMessage"
        :title="addPriceDiffMatchMessage"
        :type="addPriceDiffMatchedOrder ? 'success' : 'warning'"
        show-icon
        :closable="false"
        class="mb-12px"
      />
      <el-descriptions v-if="addPriceDiffMatchedOrder" :column="2" border size="small" class="mb-12px">
        <el-descriptions-item label="订单号">{{ addPriceDiffMatchedOrder.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="用户ID">{{ addPriceDiffMatchedOrder.userId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="原航线">{{ addPriceDiffMatchedOrder.routeNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="原航期">{{ formatDate(addPriceDiffMatchedOrder.departureDate, 'YYYY-MM-DD') }}</el-descriptions-item>
        <el-descriptions-item label="原舱型">{{ addPriceDiffMatchedOrder.cabinNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">{{ formatMoney(addPriceDiffMatchedOrder.totalAmount) }}</el-descriptions-item>
      </el-descriptions>
      <el-row :gutter="12">
        <el-col :span="12">
          <el-form-item label="修改后目标航线" prop="targetRouteSnapshot">
            <el-input v-model="addPriceDiffForm.targetRouteSnapshot" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="修改后出发日期" prop="targetDepartureDate">
            <el-date-picker
              v-model="addPriceDiffForm.targetDepartureDate"
              type="date"
              value-format="YYYY-MM-DD"
              class="!w-full"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="12">
        <el-col :span="12">
          <el-form-item label="修改后仓型" prop="targetCabinSnapshot">
            <el-input v-model="addPriceDiffForm.targetCabinSnapshot" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="差价金额" prop="priceDiffAmountYuan">
            <el-input-number
              v-model="addPriceDiffForm.priceDiffAmountYuan"
              :min="0"
              :precision="2"
              :step="100"
              controls-position="right"
              class="!w-full"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="12">
        <el-col :span="12">
          <el-form-item label="修改后订单金额">
            <el-input :model-value="addPriceDiffModifiedAmountText" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="支付截止" prop="priceDiffExpireTime">
            <el-date-picker
              v-model="addPriceDiffForm.priceDiffExpireTime"
              type="datetime"
              value-format="YYYY-MM-DD HH:mm:ss"
              class="!w-full"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="操作人" prop="operatorName">
        <el-input v-model="addPriceDiffForm.operatorName" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="addPriceDiffForm.remark" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="addPriceDiffVisible = false">取消</el-button>
      <el-button type="primary" :loading="actionLoading" @click="submitAddPriceDiffOrder">
        {{ priceDiffFormMode === 'edit' ? '保存修改' : '生成差价订单' }}
      </el-button>
    </template>
  </el-dialog>
  <el-dialog
    v-model="confirmVisible"
    :title="confirmForm.hasPriceDiff ? '录入差价' : '确认订单'"
    width="680px"
  >
    <div v-if="!confirmForm.hasPriceDiff" class="confirm-order-tip">
      <div class="confirm-order-tip__text">客户已确认如期出行！</div>
      <el-link type="primary" :underline="false" @click="goCommunicationLog">未沟通？</el-link>
    </div>
    <el-form ref="confirmFormRef" :model="confirmForm" :rules="confirmRules" label-width="128px">
      <el-form-item v-if="confirmForm.hasPriceDiff" label="差价金额" prop="priceDiffAmountYuan">
        <el-input-number
          v-model="confirmForm.priceDiffAmountYuan"
          :min="0"
          :precision="2"
          :step="100"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item v-if="confirmForm.hasPriceDiff" label="支付截止" prop="priceDiffExpireTime">
        <el-date-picker
          v-model="confirmForm.priceDiffExpireTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="操作人" prop="operatorName">
        <el-input v-model="confirmForm.operatorName" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="confirmForm.remark" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="confirmVisible = false">取消</el-button>
      <el-button type="primary" :loading="actionLoading" @click="submitConfirm">提交</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="changeVisible" title="修改订单" width="700px">
    <el-form ref="changeFormRef" :model="changeForm" :rules="changeRules" label-width="128px">
      <el-form-item label="变更申请" prop="changeRequestId">
        <el-select v-model="changeForm.changeRequestId" class="!w-full">
          <el-option
            v-for="item in currentDetail?.changeRequests || []"
            :key="item.id"
            :label="`${item.requestNo || item.id} / ${statusMeta(item.status, changeStatusMeta).label}`"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="原出发日期" prop="originalDepartureDate">
        <el-date-picker
          v-model="changeForm.originalDepartureDate"
          type="date"
          value-format="YYYY-MM-DD"
          class="!w-full"
          disabled
        />
      </el-form-item>
      <el-form-item label="目标航线" prop="targetRouteId">
        <el-select
          v-model="changeForm.targetRouteId"
          :loading="partialRefundRouteLoading"
          clearable
          filterable
          class="!w-full"
          placeholder="选择修改后的航线"
          @change="handleChangeRouteChange"
        >
          <el-option
            v-for="item in partialRefundRouteOptions"
            :key="String(item.id)"
            :label="getPartialRefundRouteLabel(item)"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="目标航期" prop="targetScheduleId">
        <el-select
          v-model="changeForm.targetScheduleId"
          :loading="partialRefundScheduleLoading"
          :disabled="!changeForm.targetRouteId"
          clearable
          filterable
          class="!w-full"
          placeholder="选择修改后的航期"
          @change="handleChangeScheduleChange"
        >
          <el-option
            v-for="item in partialRefundScheduleOptions"
            :key="String(item.id)"
            :label="getPartialRefundScheduleLabel(item)"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="目标舱型" prop="targetCabinId">
        <el-select
          v-model="changeForm.targetCabinId"
          :loading="partialRefundCabinLoading"
          :disabled="!changeForm.targetScheduleId"
          clearable
          filterable
          class="!w-full"
          placeholder="选择修改后的舱型"
          @change="handleChangeCabinChange"
        >
          <el-option
            v-for="item in partialRefundCabinOptions"
            :key="String(item.id)"
            :label="getPartialRefundCabinLabel(item)"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="修改后出发日期" prop="targetDepartureDate">
        <el-date-picker
          v-model="changeForm.targetDepartureDate"
          type="date"
          value-format="YYYY-MM-DD"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="订单原金额" prop="originalAmountYuan">
        <el-input-number
          v-model="changeForm.originalAmountYuan"
          :precision="2"
          class="!w-full"
          disabled
        />
      </el-form-item>
      <el-form-item label="修改后金额" prop="afterAmountYuan">
        <el-input-number
          v-model="changeForm.afterAmountYuan"
          :min="0"
          :precision="2"
          :step="100"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="金额差额" prop="priceDiffAmountYuan">
        <el-input-number
          :model-value="changePriceDiffAmountYuan"
          :precision="2"
          class="!w-full"
          disabled
        />
      </el-form-item>
      <el-form-item label="生成结果">
        <el-tag :type="changeOrderResultTagType" effect="dark">{{ changeOrderResultText }}</el-tag>
        <span class="ml-10px text-12px text-[var(--el-text-color-secondary)]">
          修改后金额高于原金额生成差价订单，低于原金额生成退款订单
        </span>
      </el-form-item>
      <el-form-item label="支付截止时间" prop="priceDiffExpireTime">
        <el-date-picker
          v-model="changeForm.priceDiffExpireTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="changeForm.remark" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="changeVisible = false">取消</el-button>
      <el-button type="primary" :loading="actionLoading" @click="submitChange">提交修改</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="noDiffVisible" title="不补差价处理" width="640px">
    <el-form ref="noDiffFormRef" :model="noDiffForm" :rules="noDiffRules" label-width="128px">
      <el-form-item label="处理方式" prop="noDiffAction">
        <el-select v-model="noDiffForm.noDiffAction" class="!w-full">
          <el-option label="超时关闭补差价订单" value="CLOSE_PRICE_DIFF" />
          <el-option label="手动降级" value="MANUAL_DOWNGRADE" />
          <el-option label="取消订单并通知用户" value="CANCEL_ORDER" />
        </el-select>
      </el-form-item>
      <el-form-item
        v-if="noDiffForm.noDiffAction === 'MANUAL_DOWNGRADE'"
        label="手动降级方案"
        prop="manualDowngrade"
      >
        <el-input
          v-model="noDiffForm.manualDowngrade"
          placeholder="例如：降回原舱型 / 保留原航线"
        />
      </el-form-item>
      <el-form-item label="推送结果通知" prop="notifyUser">
        <el-switch v-model="noDiffForm.notifyUser" active-text="推送" inactive-text="不推送" />
      </el-form-item>
      <el-form-item label="处理备注" prop="remark">
        <el-input v-model="noDiffForm.remark" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
    </template>
  </el-dialog>

  <el-dialog v-model="boardingVisible" title="确认出发登船" width="520px">
    <el-form ref="boardingFormRef" :model="boardingForm" label-width="96px">
      <el-alert
        title="确认后订单状态由已确认更新为出发登船。"
        type="info"
        show-icon
        :closable="false"
        class="mb-14px"
      />
      <el-form-item label="操作提示">
        <span>订单状态更新为出发登船</span>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="boardingVisible = false">取消</el-button>
      <el-button type="primary" :loading="actionLoading" @click="submitBoarding">确认出发登船</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="completeVisible" title="订单完成" width="520px">
    <el-form ref="completeFormRef" :model="completeForm" label-width="96px">
      <el-alert
        title="确认后订单状态由出发登船更新为订单完成。"
        type="success"
        show-icon
        :closable="false"
        class="mb-14px"
      />
      <el-form-item label="操作提示">
        <span>订单状态更新为订单完成</span>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="completeVisible = false">取消</el-button>
      <el-button type="primary" :loading="actionLoading" @click="submitComplete">订单完成</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="logVisible" title="客服备注 / 沟通记录" width="580px">
    <el-form ref="logFormRef" :model="logForm" :rules="logRules" label-width="112px">
      <el-form-item label="联系渠道" prop="contactType">
        <el-select v-model="logForm.contactType" class="!w-full">
          <el-option label="电话" value="PHONE" />
          <el-option label="微信" value="WECHAT" />
          <el-option label="短信" value="SMS" />
          <el-option label="线下" value="OFFLINE" />
        </el-select>
      </el-form-item>
      <el-form-item label="联系结果" prop="contactResult">
        <el-select v-model="logForm.contactResult" class="!w-full">
          <el-option label="已接通" value="CONNECTED" />
          <el-option label="未联系到" value="NO_ANSWER" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作人" prop="operatorName">
        <el-input v-model="logForm.operatorName" />
      </el-form-item>
      <el-form-item label="内容" prop="content">
        <el-input v-model="logForm.content" type="textarea" :rows="4" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="logVisible = false">取消</el-button>
      <el-button type="primary" :loading="actionLoading" @click="submitLog">保存</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="cancelVisible" title="取消订单" width="560px">
    <el-form ref="cancelFormRef" :model="cancelForm" :rules="cancelRules" label-width="112px">
      <el-form-item label="操作人" prop="operatorName">
        <el-input v-model="cancelForm.operatorName" />
      </el-form-item>
      <el-form-item label="取消原因" prop="remark">
        <el-input v-model="cancelForm.remark" type="textarea" :rows="4" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="cancelVisible = false">取消</el-button>
      <el-button type="danger" :loading="actionLoading" @click="submitCancel">确认取消</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="partialRefundVisible" title="改期申请退款" width="920px">
    <el-form
      ref="partialRefundFormRef"
      :model="partialRefundForm"
      :rules="partialRefundRules"
      label-width="120px"
      class="partial-refund-form"
    >
      <el-row :gutter="12">
        <el-col :span="12">
          <el-form-item label="订单号">
            <el-input :model-value="actionOrder?.orderNo || '-'" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="可退金额">
            <el-input :model-value="formatMoney(refundableAmount(actionOrder))" disabled />
          </el-form-item>
        </el-col>
      </el-row>

      <el-descriptions :column="3" border size="small" class="partial-refund-descriptions">
        <el-descriptions-item label="原航线">{{ actionOrder?.routeNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="原航期">{{ formatDate(actionOrder?.departureDate, 'YYYY-MM-DD') }}</el-descriptions-item>
        <el-descriptions-item label="原舱型">{{ actionOrder?.cabinNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="原邮轮">{{ actionOrder?.shipNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="原订单金额">{{ formatMoney(actionOrder?.totalAmount) }}</el-descriptions-item>
        <el-descriptions-item label="原支付金额">{{ formatMoney(orderPaymentAmount(actionOrder)) }}</el-descriptions-item>
        <el-descriptions-item label="已退金额">{{ formatMoney(actionOrder?.refundAmount) }}</el-descriptions-item>
      </el-descriptions>

      <h3 class="section-title">依据已发布产品修改</h3>
      <el-row :gutter="12">
        <el-col :span="8">
          <el-form-item label="目标航线" prop="targetRouteId">
            <el-select
              v-model="partialRefundForm.targetRouteId"
              :loading="partialRefundRouteLoading"
              clearable
              filterable
              class="!w-full"
              placeholder="选择已上架航线"
              @change="handlePartialRefundRouteChange"
            >
              <el-option
                v-for="item in partialRefundRouteOptions"
                :key="String(item.id)"
                :label="getPartialRefundRouteLabel(item)"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="目标航期" prop="targetScheduleId">
            <el-select
              v-model="partialRefundForm.targetScheduleId"
              :loading="partialRefundScheduleLoading"
              :disabled="!partialRefundForm.targetRouteId"
              clearable
              filterable
              class="!w-full"
              placeholder="选择已上架航期"
              @change="handlePartialRefundScheduleChange"
            >
              <el-option
                v-for="item in partialRefundScheduleOptions"
                :key="String(item.id)"
                :label="getPartialRefundScheduleLabel(item)"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="目标舱型" prop="targetCabinId">
            <el-select
              v-model="partialRefundForm.targetCabinId"
              :loading="partialRefundCabinLoading"
              :disabled="!partialRefundForm.targetScheduleId"
              clearable
              filterable
              class="!w-full"
              placeholder="选择已上架舱型"
              @change="handlePartialRefundCabinChange"
            >
              <el-option
                v-for="item in partialRefundCabinOptions"
                :key="String(item.id)"
                :label="getPartialRefundCabinLabel(item)"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-descriptions :column="3" border size="small" class="partial-refund-descriptions">
        <el-descriptions-item label="产品名称">{{ partialRefundForm.targetProductName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="产品唯一ID">{{ partialRefundForm.targetProductUniqueId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="航线编号">{{ partialRefundForm.targetRouteNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="航线名称">{{ partialRefundForm.targetRouteSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮轮名称">{{ partialRefundForm.targetShipNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="出发港">{{ partialRefundForm.targetDeparturePortNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="目的地">{{ partialRefundForm.targetDestinationNameSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="航期编号">{{ partialRefundForm.targetScheduleNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="出发日期">{{ partialRefundForm.targetDepartureDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="返程日期">{{ partialRefundForm.targetReturnDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="预订截止">{{ partialRefundForm.targetBookingDeadline || '-' }}</el-descriptions-item>
        <el-descriptions-item label="提前确认天数">{{ partialRefundForm.targetServiceConfirmDaysBefore ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="舱型编号">{{ partialRefundForm.targetCabinNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="舱型名称">{{ partialRefundForm.targetCabinSnapshot || '-' }}</el-descriptions-item>
        <el-descriptions-item label="入住人数">
          大人 {{ partialRefundForm.targetAdultCapacity ?? '-' }} / 小孩 {{ partialRefundForm.targetChildCapacity ?? '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="发布销售价/人">{{ formatMoney(yuanToCent(partialRefundForm.targetSalePriceYuan)) }}</el-descriptions-item>
        <el-descriptions-item label="划线价/人">{{ formatMoney(yuanToCent(partialRefundForm.targetMarketPriceYuan)) }}</el-descriptions-item>
        <el-descriptions-item label="订单人数">{{ partialRefundPassengerCount(actionOrder) }}</el-descriptions-item>
        <el-descriptions-item label="系统退款金额">{{ partialRefundSuggestedAmountText }}</el-descriptions-item>
      </el-descriptions>

      <el-row :gutter="12" class="mt-12px">
        <el-col :span="8">
          <el-form-item label="修改后订单金额" prop="targetOrderAmountYuan">
            <el-input :model-value="partialRefundTargetOrderAmountText" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="修改后支付金额">
            <el-input :model-value="partialRefundTargetPayableAmountText" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="部分退款金额" prop="refundAmountYuan">
            <el-input :model-value="partialRefundSuggestedAmountText" disabled />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="退款原因" prop="reason">
        <el-input v-model="partialRefundForm.reason" type="textarea" :rows="4" />
      </el-form-item>
      <el-form-item label="操作人" prop="operatorName">
        <el-input v-model="partialRefundForm.operatorName" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="partialRefundVisible = false">取消</el-button>
      <el-button type="warning" :loading="actionLoading" @click="submitPartialRefund">提交申请</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { FormInstance, FormRules } from 'element-plus'
import {
  CruiseOrderApi,
  CruiseRefundApi,
  CruiseRouteApi,
  CruiseScheduleApi,
  CruiseScheduleCabinApi
} from '@/api/cruise'

defineOptions({ name: 'CruiseOrderConfirm' })

type TagType = 'primary' | 'success' | 'warning' | 'danger' | 'info'
type StatusMeta = { label: string; type: TagType }
type Row = Record<string, any>

const message = useMessage()
const route = useRoute()
const router = useRouter()
type OrderPageMode = 'list' | 'detail' | 'priceDiff'
type OrderActionKey =
  | 'detail'
  | 'confirm'
  | 'priceDiff'
  | 'pushClient'
  | 'partialRefund'
  | 'change'
  | 'noDiff'
  | 'boarding'
  | 'complete'
  | 'log'
  | 'cancel'
type OrderBusinessModeConfig = {
  title: string
  subtitle: string
  badge: string
  badgeType: TagType
  businessScope: string
  defaultQuery: { status?: string; servicePhase?: string }
  tableActions: OrderActionKey[]
  detailActions: OrderActionKey[]
}

const orderBusinessModeConfig: Record<OrderPageMode, OrderBusinessModeConfig> = {
  list: {
    title: '订单工作台',
    subtitle:
      '查看全部订单，支持按类型、状态、下单时间、代理商、航线多维度筛选；列表统一提供详情、确认订单、修改订单、确认出发登船、订单完成和取消订单操作。',
    badge: '订单列表',
    badgeType: 'primary',
    businessScope: '全量检索',
    defaultQuery: { status: undefined, servicePhase: undefined },
    tableActions: ['detail', 'confirm', 'change', 'boarding', 'complete', 'cancel'],
    detailActions: ['confirm', 'priceDiff', 'change', 'boarding', 'complete', 'log', 'cancel']
  },
  detail: {
    title: '订单详情',
    subtitle:
      '查看完整订单信息、支付记录、差价记录、登船人、客服备注和状态日志，并在详情中承接后续操作。',
    badge: '订单详情',
    badgeType: 'primary',
    businessScope: '详情处理',
    defaultQuery: { status: undefined, servicePhase: undefined },
    tableActions: ['detail'],
    detailActions: ['confirm', 'priceDiff', 'change', 'boarding', 'complete', 'log', 'cancel']
  },
  priceDiff: {
    title: '差价管理',
    subtitle: '单独维护差价订单表，展示差价提交、推送、支付截止和支付状态。',
    badge: '差价处理',
    badgeType: 'warning',
    businessScope: '差价处理',
    defaultQuery: { status: undefined, servicePhase: 'PRICE_DIFF' },
    tableActions: ['detail', 'priceDiff', 'pushClient'],
    detailActions: ['priceDiff', 'log', 'cancel']
  }
}

const orderPageMode = computed<OrderPageMode>(() => {
  const path = String(route.path)
  if (path.includes('/order/detail')) return 'detail'
  if (path.includes('/order/price-diff')) return 'priceDiff'
  return 'list'
})

const isOrderPriceDiffPage = computed(() => orderPageMode.value === 'priceDiff')
const isOrderDetailRoute = computed(() => orderPageMode.value === 'detail')
const currentOrderBusiness = computed(() => {
  if (isOrderPriceDiffPage.value) return orderBusinessModeConfig.priceDiff
  if (isOrderDetailRoute.value) return orderBusinessModeConfig.detail
  return orderBusinessModeConfig.list
})
const pageTitle = computed(() => currentOrderBusiness.value.title)
const pageSubtitle = computed(() => currentOrderBusiness.value.subtitle)
const pageBadge = computed(() => currentOrderBusiness.value.badge)
const pageBadgeType = computed(() => currentOrderBusiness.value.badgeType)
const configuredOrderAction = (action: OrderActionKey, target: 'tableActions' | 'detailActions') =>
  currentOrderBusiness.value[target].includes(action)
const canShowOrderAction = (
  row: Row | undefined,
  action: OrderActionKey,
  target: 'tableActions' | 'detailActions'
) => {
  if (!configuredOrderAction(action, target)) return false
  if (orderPageMode.value === 'list' && target === 'tableActions') return true
  if (isOrderPriceDiffPage.value && target === 'tableActions' && action === 'pushClient') return true
  if (target === 'tableActions' && action === 'partialRefund') return canApplyPartialRefund(row)
  return availableOrderActions(row).includes(action)
}
const canShowOrderTableAction = (row: Row | undefined, action: OrderActionKey) =>
  canShowOrderAction(row, action, 'tableActions')
const canShowOrderDetailAction = (action: OrderActionKey) =>
  canShowOrderAction(currentDetail.value, action, 'detailActions')
const orderOperationColumnWidth = computed(() =>
  Math.min(560, Math.max(130, currentOrderBusiness.value.tableActions.length * 68 + 28))
)

const orderTypeOptions = [
  { label: '航线订单', value: 'CRUISE_ORDER' },
  { label: '会员卡订单', value: 'MEMBER_ORDER' }
]

const agentOptions = [
  { label: '代理商A', value: 801 },
  { label: '代理商B', value: 802 },
  { label: '代理商C', value: 803 },
  { label: '无', value: 0 }
]

const orderTypeLabel = (type?: string) =>
  orderTypeOptions.find((item) => item.value === type)?.label || '-'

const orderTypeTagType = (type?: string): TagType => (type === 'MEMBER_ORDER' ? 'success' : 'primary')

const isMemberOrder = (row?: Row) => row?.orderType === 'MEMBER_ORDER'

const orderContentText = (row?: Row) =>
  isMemberOrder(row) ? row?.memberPlanName || row?.memberPlanSnapshot || '-' : row?.routeNameSnapshot || '-'

const latestPriceDiffOrder = (row?: Row) => {
  const orders = Array.isArray(row?.priceAdjustOrders) ? row?.priceAdjustOrders : []
  return orders.length ? orders[orders.length - 1] : {}
}
const latestChangeRequest = (row?: Row) => {
  const requests = Array.isArray(row?.changeRequests) ? row?.changeRequests : []
  return requests.length ? requests[requests.length - 1] : {}
}
const priceDiffOrderNo = (row?: Row) =>
  latestPriceDiffOrder(row)?.adjustNo || row?.priceDiffOrderNo || row?.adjustNo || row?.priceAdjustNo
const hasPriceDiffOrderNo = (row?: Row) => Boolean(priceDiffOrderNo(row))
const priceDiffSubmitTime = (row?: Row) =>
  latestPriceDiffOrder(row)?.createTime || row?.priceDiffSubmitTime || row?.serviceConfirmTime || row?.createTime
const priceDiffPushTime = (row?: Row) =>
  latestPriceDiffOrder(row)?.pushTime || latestPriceDiffOrder(row)?.priceDiffPushTime || row?.priceDiffPushTime
const originalTargetRoute = (row?: Row) =>
  latestPriceDiffOrder(row)?.originalRouteName ||
  latestChangeRequest(row)?.originalRouteSnapshot ||
  row?.originalRouteNameSnapshot ||
  row?.routeNameSnapshot ||
  '-'
const modifiedTargetRoute = (row?: Row) =>
  latestPriceDiffOrder(row)?.targetRouteName ||
  latestPriceDiffOrder(row)?.modifiedRouteName ||
  latestChangeRequest(row)?.targetRouteSnapshot ||
  row?.targetRouteNameSnapshot ||
  row?.routeNameSnapshot ||
  '-'
const originalDepartureTime = (row?: Row) =>
  latestPriceDiffOrder(row)?.originalDepartureDate ||
  latestChangeRequest(row)?.originalDepartureDate ||
  row?.originalDepartureDate ||
  row?.departureDate
const modifiedDepartureDate = (row?: Row) =>
  latestPriceDiffOrder(row)?.targetDepartureDate ||
  latestPriceDiffOrder(row)?.modifiedDepartureDate ||
  latestChangeRequest(row)?.targetDepartureDate ||
  row?.targetDepartureDate ||
  row?.departureDate
const originalCabinName = (row?: Row) =>
  latestPriceDiffOrder(row)?.originalCabinName ||
  latestChangeRequest(row)?.originalCabinSnapshot ||
  row?.originalCabinNameSnapshot ||
  row?.cabinNameSnapshot ||
  '-'
const modifiedCabinName = (row?: Row) =>
  latestPriceDiffOrder(row)?.targetCabinName ||
  latestPriceDiffOrder(row)?.modifiedCabinName ||
  latestChangeRequest(row)?.targetCabinSnapshot ||
  row?.targetCabinNameSnapshot ||
  row?.cabinNameSnapshot ||
  '-'
const originalOrderAmount = (row?: Row) => {
  const diff = latestPriceDiffOrder(row)
  return diff.originalAmount ?? latestChangeRequest(row)?.originalAmount ?? row?.originalAmount ?? row?.totalAmount
}
const modifiedOrderAmount = (row?: Row) => {
  const diff = latestPriceDiffOrder(row)
  return diff.modifiedAmount ?? diff.afterAmount ?? latestChangeRequest(row)?.afterAmount ?? row?.modifiedAmount ?? row?.totalAmount
}
const priceDiffAmount = (row?: Row) => {
  const diff = latestPriceDiffOrder(row)
  const explicit = diff.amount ?? row?.priceAdjustAmount
  if (explicit !== undefined && explicit !== null && explicit !== '') return explicit
  const original = Number(originalOrderAmount(row) || 0)
  const modified = Number(modifiedOrderAmount(row) || 0)
  return Math.max(modified - original, 0)
}
const priceDiffExpireTime = (row?: Row) =>
  latestPriceDiffOrder(row)?.expireTime || latestChangeRequest(row)?.priceDiffExpireTime || row?.priceDiffExpireTime
const priceDiffRemark = (row?: Row) =>
  latestPriceDiffOrder(row)?.remark || latestPriceDiffOrder(row)?.reason || row?.serviceRemark || '-'

const detailAdjustmentSubmitTime = (row?: Row) =>
  row?.createTime || row?.submitTime || row?.applyTime || currentDetail.value?.serviceConfirmTime || currentDetail.value?.createTime
const detailAdjustmentOriginalRoute = (row?: Row) =>
  row?.originalRouteName ||
  row?.originalRouteSnapshot ||
  row?.beforeRouteName ||
  row?.beforeRouteSnapshot ||
  currentDetail.value?.routeNameSnapshot ||
  '-'
const detailAdjustmentModifiedRoute = (row?: Row) =>
  row?.targetRouteName ||
  row?.modifiedRouteName ||
  row?.targetRouteSnapshot ||
  row?.afterRouteSnapshot ||
  currentDetail.value?.routeNameSnapshot ||
  '-'
const detailAdjustmentOriginalDeparture = (row?: Row) =>
  row?.originalDepartureDate || row?.beforeDepartureDate || currentDetail.value?.departureDate
const detailAdjustmentModifiedDeparture = (row?: Row) =>
  row?.targetDepartureDate || row?.modifiedDepartureDate || row?.afterDepartureDate || currentDetail.value?.departureDate
const detailAdjustmentOriginalCabin = (row?: Row) =>
  row?.originalCabinName ||
  row?.originalCabinSnapshot ||
  row?.beforeCabinName ||
  row?.beforeCabinSnapshot ||
  currentDetail.value?.cabinNameSnapshot ||
  '-'
const detailAdjustmentModifiedCabin = (row?: Row) =>
  row?.targetCabinName ||
  row?.modifiedCabinName ||
  row?.targetCabinSnapshot ||
  row?.afterCabinName ||
  row?.afterCabinSnapshot ||
  currentDetail.value?.cabinNameSnapshot ||
  '-'
const detailAdjustmentOriginalAmount = (row?: Row) =>
  row?.originalAmount ?? row?.beforeAmount ?? currentDetail.value?.totalAmount
const detailAdjustmentModifiedAmount = (row?: Row) =>
  row?.modifiedAmount ?? row?.afterAmount ?? row?.targetAmount ?? currentDetail.value?.totalAmount
const detailAdjustmentDeltaAmount = (row?: Row) =>
  Number(detailAdjustmentModifiedAmount(row) || 0) - Number(detailAdjustmentOriginalAmount(row) || 0)
const detailAdjustmentPriceDiffAmount = (row?: Row) => {
  const explicit = row?.priceDiffAmount ?? row?.amount
  if (explicit !== undefined && explicit !== null && explicit !== '') return explicit
  return Math.max(detailAdjustmentDeltaAmount(row), 0)
}
const detailAdjustmentRefundAmount = (row?: Row) => {
  const explicit = row?.refundAmount ?? row?.refundedAmount ?? row?.refundPrice
  if (explicit !== undefined && explicit !== null && explicit !== '') return explicit
  return Math.max(-detailAdjustmentDeltaAmount(row), 0)
}
const detailAdjustmentExpireTime = (row?: Row) =>
  row?.expireTime || row?.priceDiffExpireTime || row?.paymentExpireTime
const detailAdjustmentRemark = (row?: Row) => row?.remark || row?.reason || '-'
const detailPriceDiffPushStatus = (row?: Row): StatusMeta =>
  row?.pushTime || row?.priceDiffPushTime
    ? { label: '已推送', type: 'success' }
    : { label: '未推送', type: 'info' }
const detailPriceDiffPaymentStatus = (row?: Row): StatusMeta => {
  const meta = statusMeta(row?.payStatus ?? row?.paymentStatus ?? row?.status ?? 10, paymentStatusMeta)
  return meta.label === '未支付' ? { label: '待支付', type: meta.type } : meta
}

const priceDiffPushStatusValue = (row?: Row) => (priceDiffPushTime(row) ? 'PUSHED' : 'UNPUSHED')
const priceDiffPaymentStatusValue = (row?: Row) =>
  String(latestPriceDiffOrder(row)?.status ?? row?.priceDiffPayStatus ?? 10)
const priceDiffPushStatus = (row?: Row): StatusMeta =>
  priceDiffPushStatusValue(row) === 'PUSHED'
    ? { label: '已推送', type: 'success' }
    : { label: '未推送', type: 'info' }
const priceDiffPaymentStatus = (row?: Row): StatusMeta => {
  const meta = statusMeta(priceDiffPaymentStatusValue(row), paymentStatusMeta)
  return meta.label === '未支付' ? { label: '待支付', type: meta.type } : meta
}

const cruiseOrderActionVisibleMap: Record<string, OrderActionKey[]> = {
  PENDING_PAYMENT: ['detail', 'log', 'cancel'],
  TENTATIVE: ['detail', 'confirm', 'priceDiff', 'change', 'cancel', 'log'],
  WAITING_CONFIRM: ['detail', 'confirm', 'priceDiff', 'change', 'cancel', 'log'],
  PRICE_ADJUST_PENDING: ['detail', 'pushClient', 'cancel', 'log'],
  CONFIRMED: ['detail', 'boarding', 'change', 'cancel', 'log'],
  BOARDING: ['detail', 'complete', 'log'],
  COMPLETED: ['detail', 'log'],
  CANCELLED: ['detail', 'log'],
  REFUNDED: ['detail', 'log'],
  PRICE_DIFF_TIMEOUT_CLOSED: ['detail', 'cancel', 'log']
}

const memberOrderActionVisibleMap: Record<string, OrderActionKey[]> = {
  PENDING_PAYMENT: ['detail', 'cancel', 'log'],
  TENTATIVE: ['detail', 'cancel', 'log'],
  WAITING_CONFIRM: ['detail', 'cancel', 'log'],
  CONFIRMED: ['detail', 'log'],
  COMPLETED: ['detail', 'log'],
  CANCELLED: ['detail', 'log'],
  REFUNDED: ['detail', 'log']
}

const availableOrderActions = (row?: Row): OrderActionKey[] => {
  const status = normalizeOrderStatusValue(row?.status)
  if (isMemberOrder(row)) return memberOrderActionVisibleMap[status] || ['detail', 'log']
  return cruiseOrderActionVisibleMap[status] || ['detail', 'log']
}
const orderStatusOptions = [
  { label: '待支付', value: 'PENDING_PAYMENT' },
  { label: '暂定成功', value: 'TENTATIVE' },
  { label: '待客服确认', value: 'WAITING_CONFIRM' },
  { label: '待补差价', value: 'PRICE_ADJUST_PENDING' },
  { label: '已确认', value: 'CONFIRMED' },
  { label: '出发登船', value: 'BOARDING' },
  { label: '订单完成', value: 'COMPLETED' },
  { label: '已取消', value: 'CANCELLED' },
  { label: '已退款', value: 'REFUNDED' },
  { label: '差价超时关闭', value: 'PRICE_DIFF_TIMEOUT_CLOSED' }
]

const abnormalOrderStatuses = ['CANCELLED', 'REFUNDED', 'PRICE_DIFF_TIMEOUT_CLOSED']
const statusShortcutOptions = [
  { label: '全部订单', value: 'ALL' },
  { label: '待支付', value: 'PENDING_PAYMENT' },
  { label: '暂定成功', value: 'TENTATIVE' },
  { label: '待客服确认', value: 'WAITING_CONFIRM' },
  { label: '待补差价', value: 'PRICE_ADJUST_PENDING' },
  { label: '已确认', value: 'CONFIRMED' },
  { label: '出发登船', value: 'BOARDING' },
  { label: '订单完成', value: 'COMPLETED' },
  { label: '已退款', value: 'REFUNDED' },
  { label: '异常订单', value: 'ABNORMAL' }
]

const priceDiffPayStatusOptions = [
  { label: '待支付', value: '10' },
  { label: '支付中', value: '20' },
  { label: '已支付', value: '30' },
  { label: '已关闭', value: '40' },
  { label: '退款中', value: '50' },
  { label: '已退款', value: '60' }
]

const priceDiffPushStatusOptions = [
  { label: '未推送', value: 'UNPUSHED' },
  { label: '已推送', value: 'PUSHED' }
]

const priceDiffStatusShortcutOptions = [
  { label: '全部差价', value: 'ALL' },
  ...priceDiffPayStatusOptions
]
const currentStatusShortcutOptions = computed(() =>
  isOrderPriceDiffPage.value ? priceDiffStatusShortcutOptions : statusShortcutOptions
)
const statusShortcutLabel = computed(() => (isOrderPriceDiffPage.value ? '支付状态' : '快捷状态'))

const orderStatusAliasMap: Record<string, string> = {
  '10': 'WAITING_CONFIRM',
  '20': 'TENTATIVE',
  '30': 'WAITING_CONFIRM',
  '40': 'WAITING_CONFIRM',
  '50': 'PRICE_ADJUST_PENDING',
  '60': 'CONFIRMED',
  '70': 'BOARDING',
  '80': 'COMPLETED',
  '90': 'CANCELLED',
  '100': 'REFUNDED',
  '110': 'REFUNDED',
  '120': 'PRICE_DIFF_TIMEOUT_CLOSED',
  WAITING_CUSTOMER_CONFIRM: 'WAITING_CONFIRM',
  TENTATIVE_SUCCESS: 'TENTATIVE',
  PRICE_DIFF_PENDING: 'PRICE_ADJUST_PENDING',
  TRAVELING: 'BOARDING',
  PRICE_DIFF_CLOSED: 'PRICE_DIFF_TIMEOUT_CLOSED',
  TIMEOUT_CLOSED: 'PRICE_DIFF_TIMEOUT_CLOSED'
}

const normalizeOrderStatusValue = (status: unknown) => {
  const key = String(status ?? '')
  return orderStatusAliasMap[key] || key
}

const orderStatusMeta: Record<string, StatusMeta> = {
  PENDING_PAYMENT: { label: '待支付', type: 'info' },
  TENTATIVE: { label: '暂定成功', type: 'primary' },
  WAITING_CONFIRM: { label: '待客服确认', type: 'warning' },
  PRICE_ADJUST_PENDING: { label: '待补差价', type: 'danger' },
  CONFIRMED: { label: '已确认', type: 'success' },
  BOARDING: { label: '出发登船', type: 'primary' },
  COMPLETED: { label: '订单完成', type: 'success' },
  CANCELLED: { label: '已取消', type: 'info' },
  REFUNDED: { label: '已退款', type: 'success' },
  PRICE_DIFF_TIMEOUT_CLOSED: { label: '差价超时关闭', type: 'danger' }
}

const paymentStatusMeta: Record<string, StatusMeta> = {
  10: { label: '未支付', type: 'info' },
  20: { label: '支付中', type: 'warning' },
  30: { label: '已支付', type: 'success' },
  40: { label: '已关闭', type: 'info' },
  50: { label: '退款中', type: 'warning' },
  60: { label: '已退款', type: 'success' }
}

const priceStatusMeta: Record<string, StatusMeta> = {
  10: { label: '待支付', type: 'warning' },
  20: { label: '已支付', type: 'success' },
  30: { label: '已关闭', type: 'info' },
  40: { label: '已取消', type: 'danger' }
}

const changeStatusMeta: Record<string, StatusMeta> = {
  10: { label: '已申请', type: 'warning' },
  20: { label: '处理中', type: 'primary' },
  30: { label: '已完成', type: 'success' },
  40: { label: '已拒绝', type: 'danger' }
}

const servicePhaseOptions = [
  { label: '待客服确认列表', value: 'WAIT_CONFIRM' },
  { label: '客服确认记录', value: 'CONFIRM_LOG' },
  { label: '更换日期/航线', value: 'CHANGE_ROUTE' },
  { label: '补差价订单', value: 'PRICE_DIFF' },
  { label: '出发登船', value: 'BOARDING' }
]

const statusMeta = (status: unknown, map: Record<string, StatusMeta>): StatusMeta => {
  if (status === undefined || status === null || status === '') return { label: '-', type: 'info' }
  const key = String(status)
  return map[key] || map[normalizeOrderStatusValue(status)] || { label: key, type: 'info' }
}

const formatMoney = (value?: number | string | null) => {
  if (value === undefined || value === null || value === '') return '-'
  const amount = Number(value)
  if (Number.isNaN(amount)) return '-'
  return `¥${(amount / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const memberCardDeductionAmount = (row?: Row) => {
  if (!row) return undefined
  return Number(row.memberDiscountAmount || 0)
}

const orderPaymentAmount = (row?: Row) => {
  if (!row) return undefined
  return Number(row.priceAdjustPaidAmount ?? row.paidAmount ?? 0)
}
const orderAmount = (row?: Row) => {
  if (!row) return undefined
  return (
    Number(memberCardDeductionAmount(row) || 0) +
    Number(orderPaymentAmount(row) || 0) +
    Number(row.priceAdjustAmount || 0) -
    Number(row.refundAmount || 0)
  )
}
const refundableAmount = (row?: Row) => Math.max(Number(orderPaymentAmount(row) || 0) - Number(row?.refundAmount || 0), 0)
const canApplyPartialRefund = (row?: Row) => {
  const status = normalizeOrderStatusValue(row?.status)
  return Boolean(row?.id) && !isMemberOrder(row) && !['CANCELLED', 'REFUNDED'].includes(status) && refundableAmount(row) > 0
}
const centToYuan = (value?: number | string | null) =>
  value === undefined || value === null || value === '' || Number.isNaN(Number(value))
    ? undefined
    : Number((Number(value) / 100).toFixed(2))

const contactResultText = (value?: string) =>
  ({ CONNECTED: '已接通', NO_ANSWER: '未联系到' })[value || ''] || value || '-'

const formatDate = (value?: string | number | Date | null, pattern = 'YYYY-MM-DD HH:mm') => {
  if (!value) return '-'
  const date = dayjs(value)
  return date.isValid() ? date.format(pattern) : '-'
}


const passengerName = (row: Row) => row.nameSnapshot || row.name || '-'

const passengerCertificateType = (row: Row) =>
  row.certificateTypeSnapshot || row.certificateTypeName || row.certificateType || '-'

const paymentNo = (row: Row) => row.paymentNo || row.payNo || '-'

const paymentChannel = (row: Row) =>
  row.payChannel || row.channel || (Number(row.amount || 0) > 0 ? '微信支付' : '-')

const paymentTime = (row: Row) => row.paidTime || row.payTime

const serviceReminderText = (row?: Row) => {
  const status = normalizeOrderStatusValue(row?.status)
  if (!row?.departureDate) return status === 'WAITING_CONFIRM' ? '待客服确认列表' : '-'
  const departure = dayjs(row.departureDate)
  if (!departure.isValid()) return status === 'WAITING_CONFIRM' ? '待客服确认列表' : '-'
  const days = departure.startOf('day').diff(dayjs().startOf('day'), 'day')
  if (days >= 0 && days <= 15) return `待出发${days}天`
  if (status === 'WAITING_CONFIRM') return '待客服确认列表'
  return days > 15 ? `距出发${days}日` : '已过出发日'
}

const isInConfirmWindow = (row?: Row) => {
  if (!row?.departureDate) return Number(row?.status) === 10
  const departure = dayjs(row.departureDate)
  if (!departure.isValid()) return Number(row?.status) === 10
  const days = departure.startOf('day').diff(dayjs().startOf('day'), 'day')
  return days >= 0 && days <= 15
}

const confirmWindowDaysBeforeDeparture = (row?: Row) => {
  if (!row?.departureDate) return undefined
  const departure = dayjs(row.departureDate)
  if (!departure.isValid()) return undefined
  return departure.startOf('day').diff(dayjs().startOf('day'), 'day')
}

const canConfirmOrderBeforeDeparture = (row?: Row) => {
  const days = confirmWindowDaysBeforeDeparture(row)
  return days !== undefined && days >= 0 && days <= 15
}

const warnConfirmOrderWindow = (row?: Row) => {
  const days = confirmWindowDaysBeforeDeparture(row)
  message.warning(days !== undefined && days < 0 ? '登船日已过，不能确认订单' : '确认订单需在距离登船日15天内操作')
}

const formatDateTime = (value?: string | number | Date | null) =>
  value ? formatDate(value, 'YYYY-MM-DD HH:mm') : '-'

const latestListTime = (items?: Row[]) =>
  Array.isArray(items) && items.length ? items[items.length - 1]?.createTime : undefined

const completedStatusLogTime = (items?: Row[]) => {
  const candidates = (Array.isArray(items) ? items : [])
    .filter((item) => normalizeOrderStatusValue(item.afterStatus) === 'COMPLETED')
    .map((item) => item.createTime)
    .filter(Boolean)

  return candidates.sort((a, b) => dayjs(b).valueOf() - dayjs(a).valueOf())[0]
}

const lastOperationTime = (row: Row) => {
  const candidates = [
    row.lastOperationTime,
    row.updateTime,
    latestListTime(row.statusLogs),
    latestListTime(row.communicationLogs),
    row.serviceConfirmTime,
    row.createTime
  ].filter(Boolean)

  return candidates.sort((a, b) => dayjs(b).valueOf() - dayjs(a).valueOf())[0]
}

const completionTime = (row: Row) => {
  const isCompleted = normalizeOrderStatusValue(row.status) === 'COMPLETED'
  const candidates = [
    row.completeTime,
    row.completedTime,
    row.finishTime,
    row.finishedTime,
    row.completedAt,
    row.finishAt,
    completedStatusLogTime(row.statusLogs),
    isCompleted ? row.lastOperationTime : undefined,
    isCompleted ? row.updateTime : undefined
  ].filter(Boolean)

  return candidates[0]
}
const yuanToCent = (value?: number | null) =>
  value === undefined || value === null || Number.isNaN(Number(value))
    ? undefined
    : Math.round(Number(value) * 100)


const removeEmpty = (data: Row) =>
  Object.entries(data).reduce((result, [key, value]) => {
    if (value !== undefined && value !== null && value !== '') result[key] = value
    return result
  }, {} as Row)

const loading = ref(false)
const list = ref<Row[]>([])
const total = ref(0)
const queryFormRef = ref<FormInstance>()
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  orderType: undefined as string | undefined,
  orderNo: undefined as string | undefined,
  userId: undefined as number | undefined,
  status: undefined as string | undefined,
  statusScope: undefined as string | undefined,
  createTime: [] as string[],
  lastOperationTime: [] as string[],
  priceDiffExpireTime: [] as string[],
  priceDiffPayStatus: undefined as string | undefined,
  priceDiffPushStatus: undefined as string | undefined,
  priceDiffAmountMinYuan: undefined as number | undefined,
  priceDiffAmountMaxYuan: undefined as number | undefined,
  refundAmountMinYuan: undefined as number | undefined,
  refundAmountMaxYuan: undefined as number | undefined,
  servicePhase: undefined as string | undefined,
  agentId: undefined as number | string | undefined,
  routeId: undefined as number | undefined,
  scheduleId: undefined as number | undefined
})
const activeStatusShortcut = ref('ALL')

const orderPageDefaultQuery = computed(() => {
  return currentOrderBusiness.value.defaultQuery
})

const applyOrderRouteDefaults = () => {
  queryParams.status = orderPageDefaultQuery.value.status
  queryParams.statusScope = undefined
  queryParams.priceDiffPayStatus = undefined
  queryParams.priceDiffPushStatus = undefined
  queryParams.priceDiffExpireTime = []
  queryParams.priceDiffAmountMinYuan = undefined
  queryParams.priceDiffAmountMaxYuan = undefined
  queryParams.refundAmountMinYuan = undefined
  queryParams.refundAmountMaxYuan = undefined
  activeStatusShortcut.value = isOrderPriceDiffPage.value ? 'ALL' : queryParams.status || 'ALL'
  queryParams.servicePhase = orderPageDefaultQuery.value.servicePhase
  if (isOrderPriceDiffPage.value) queryParams.orderType = undefined
}

const orderConfirmFallbackRows: Row[] = [
  {
    id: 9501,
    orderNo: 'CO202607070021',
    orderType: 'CRUISE_ORDER',
    userId: 81001,
    userName: '陈若琳',
    mobile: '138****5621',
    routeId: 101,
    scheduleId: 201,
    agentId: 801,
    agentName: '代理商A',
    routeNameSnapshot: '上海出发日本五晚六日',
    shipNameSnapshot: '海洋星辰号',
    departurePortNameSnapshot: '上海吴淞口',
    destinationNameSnapshot: '福冈 / 长崎',
    departureDate: '2026-07-18',
    returnDate: '2026-07-23',
    cabinNameSnapshot: '海景阳台双人舱',
    passengerCount: 2,
    totalAmount: 0,
    paidAmount: 0,
    refundAmount: 0,
    priceAdjustAmount: 0,
    memberDiscountAmount: 0,
    priceAdjustPaidAmount: 0,
    status: 'TENTATIVE',
    createTime: '2026-07-07 09:18:11',
    updateTime: '2026-07-07 10:10:00',
    lastOperationTime: '2026-07-07 10:10:00',
    serviceConfirmTime: '',
    serviceRemark: '前端演示数据：用户已上传护照首页，待客服确认名单。',
    remark: '出发前15日待确认订单',
    passengers: [
      {
        id: 1,
        name: '陈若琳',
        mobile: '138****5621',
        certificateNo: 'P E12345678',
        ageType: '成人'
      },
      {
        id: 2,
        name: '陈可欣',
        mobile: '138****5621',
        certificateNo: 'P E87654321',
        ageType: '儿童'
      }
    ],
    payments: [
      {
        id: 1,
        payNo: 'PAY202607070001',
        amount: 0,
        status: 30,
        payTime: '2026-07-07 09:21:30'
      }
    ],
    priceAdjustOrders: [],
    changeRequests: [
      {
        id: 7201,
        requestNo: 'CH202607070001',
        status: 10,
        targetDepartureDate: '2026-07-25',
        targetRouteSnapshot: '上海出发日本六晚七日',
        targetCabinSnapshot: '海景阳台双人舱',
        reason: '用户希望更换日期/航线'
      }
    ],
    communicationLogs: [
      {
        id: 1,
        contactType: 'PHONE',
        contactResult: 'CONNECTED',
        operatorName: '客服小周',
        content: '已提醒用户补充同行人证件信息。',
        createTime: '2026-07-07 10:10:00'
      }
    ],
    statusLogs: [
      {
        id: 1,
        beforeStatus: 'TENTATIVE',
        afterStatus: 'WAITING_CONFIRM',
        operatorName: '系统定时触发',
        remark: '进入出发前15日待确认订单列表'
      }
    ]
  },
  {
    id: 9504,
    orderNo: 'CO202607090099',
    orderType: 'CRUISE_ORDER',
    userId: 81004,
    userName: '周雨晴',
    mobile: '135****9088',
    routeId: 101,
    scheduleId: 204,
    agentId: 803,
    agentName: '代理商C',
    routeNameSnapshot: '上海出发日本五晚六日',
    shipNameSnapshot: '海洋星辰号',
    departurePortNameSnapshot: '上海吴淞口',
    destinationNameSnapshot: '福冈 / 长崎',
    departureDate: '2026-08-12',
    returnDate: '2026-08-17',
    cabinNameSnapshot: '海景阳台双人舱',
    passengerCount: 2,
    totalAmount: 1199800,
    paidAmount: 1199800,
    refundAmount: 0,
    priceAdjustAmount: 0,
    memberDiscountAmount: 0,
    priceAdjustPaidAmount: 1199800,
    status: 'WAITING_CONFIRM',
    createTime: '2026-07-09 10:16:20',
    updateTime: '2026-07-09 10:28:36',
    lastOperationTime: '2026-07-09 10:28:36',
    serviceConfirmTime: '',
    serviceRemark: '前端演示数据：用户申请改到 8 月 21 日航期，可直接点击修改订单。',
    remark: '待处理改期申请',
    passengers: [
      {
        id: 31,
        name: '周雨晴',
        mobile: '135****9088',
        certificateNo: 'P K10293847',
        ageType: '成人'
      },
      {
        id: 32,
        name: '顾安然',
        mobile: '135****9088',
        certificateNo: 'P K56473829',
        ageType: '成人'
      }
    ],
    payments: [
      {
        id: 11,
        payNo: 'PAY202607090099',
        amount: 1199800,
        status: 30,
        payTime: '2026-07-09 10:20:12'
      }
    ],
    priceAdjustOrders: [],
    changeRequests: [
      {
        id: 7211,
        requestNo: 'CH202607090099',
        status: 10,
        targetDepartureDate: '2026-08-21',
        targetRouteSnapshot: '天津出发韩国济州四晚五日',
        targetCabinSnapshot: '套房家庭舱',
        reason: '用户临时调整假期，希望改到 8 月下旬航期。',
        createTime: '2026-07-09 10:28:36'
      }
    ],
    communicationLogs: [
      {
        id: 11,
        contactType: 'PHONE',
        contactResult: 'CONNECTED',
        operatorName: '客服小周',
        content: '用户申请改期，已确认可接受差价或退款处理。',
        createTime: '2026-07-09 10:28:36'
      }
    ],
    statusLogs: [
      {
        id: 11,
        beforeStatus: 'TENTATIVE',
        afterStatus: 'WAITING_CONFIRM',
        operatorName: '客服小周',
        remark: '用户提交改期申请，待客服修改订单',
        createTime: '2026-07-09 10:28:36'
      }
    ]
  },  {
    id: 9502,
    orderNo: 'CO202607050079',
    orderType: 'MEMBER_ORDER',
    userId: 81002,
    userName: '林嘉明',
    mobile: '139****8472',
    routeId: 0,
    scheduleId: 0,
    agentId: 802,
    agentName: '代理商B',
    memberPlanName: '家庭畅游季卡',
    routeNameSnapshot: '-',
    shipNameSnapshot: '-',
    departurePortNameSnapshot: '-',
    destinationNameSnapshot: '-',
    departureDate: '',
    returnDate: '',
    cabinNameSnapshot: '-',
    passengerCount: 0,
    totalAmount: 1000000,
    paidAmount: 1000000,
    refundAmount: 0,
    priceAdjustAmount: 0,
    memberDiscountAmount: 0,
    priceAdjustPaidAmount: 0,
    status: 'COMPLETED',
    createTime: '2026-07-05 14:22:30',
    updateTime: '2026-07-05 14:29:12',
    lastOperationTime: '2026-07-05 14:29:12',
    serviceConfirmTime: '2026-07-05 14:29:12',
    serviceRemark: '用户订购家庭畅游季卡，储值卡余额已入账。',
    remark: '储值卡订购订单',
    passengers: [],
    payments: [
      {
        id: 2,
        payNo: 'PAY202607050011',
        amount: 1000000,
        status: 30,
        payTime: '2026-07-05 14:29:12'
      }
    ],
    priceAdjustOrders: [],
    changeRequests: [],
    communicationLogs: [
      {
        id: 2,
        contactType: 'WECHAT',
        contactResult: 'CONNECTED',
        operatorName: '客服小林',
        content: '储值卡余额已入账。',
        createTime: '2026-07-05 14:29:12'
      }
    ],
    statusLogs: [
      {
        id: 2,
        beforeStatus: 'PENDING_PAYMENT',
        afterStatus: 'COMPLETED',
        operatorName: '支付系统',
        remark: '会员卡订单支付成功，余额入账',
        createTime: '2026-07-05 14:29:12'
      }
    ]
  },
  {
    id: 9503,
    orderNo: 'CO202607030112',
    orderType: 'CRUISE_ORDER',
    userId: 81003,
    userName: '王诗涵',
    mobile: '137****7309',
    routeId: 101,
    scheduleId: 203,
    agentId: 803,
    agentName: '代理商C',
    routeNameSnapshot: '上海出发日本五晚六日',
    shipNameSnapshot: '海洋星辰号',
    departurePortNameSnapshot: '上海吴淞口',
    destinationNameSnapshot: '福冈 / 长崎',
    departureDate: '2026-09-03',
    returnDate: '2026-09-08',
    cabinNameSnapshot: '套房家庭舱',
    passengerCount: 4,
    totalAmount: 3599600,
    paidAmount: 3599600,
    refundAmount: 0,
    priceAdjustAmount: 0,
    memberDiscountAmount: 50000,
    priceAdjustPaidAmount: 3549600,
    status: 'CONFIRMED',
    createTime: '2026-07-03 11:04:56',
    updateTime: '2026-07-07 15:22:00',
    lastOperationTime: '2026-07-07 15:22:00',
    serviceConfirmTime: '2026-07-07 15:22:00',
    serviceRemark: '用户确认如期出行。',
    remark: '已完成客服确认',
    passengers: [
      {
        id: 5,
        name: '王诗涵',
        mobile: '137****7309',
        certificateNo: 'P H12345678',
        ageType: '成人'
      }
    ],
    payments: [
      {
        id: 3,
        payNo: 'PAY202607030025',
        amount: 3599600,
        status: 30,
        payTime: '2026-07-03 11:12:48'
      }
    ],
    priceAdjustOrders: [],
    changeRequests: [],
    communicationLogs: [
      {
        id: 3,
        contactType: 'PHONE',
        contactResult: 'CONNECTED',
        operatorName: '客服小陈',
        content: '用户确认如期出行，后续可更新为出发登船状态。',
        createTime: '2026-07-07 15:22:00'
      }
    ],
    statusLogs: [
      {
        id: 3,
        beforeStatus: 'WAITING_CONFIRM',
        afterStatus: 'CONFIRMED',
        operatorName: '客服小陈',
        remark: '客服确认如期出行'
      }
    ]
  }
]

const usingFallbackOrders = ref(false)
const fallbackNoticeShown = ref(false)

const nowText = () => dayjs().format('YYYY-MM-DD HH:mm:ss')

const cloneRow = (row: Row) => JSON.parse(JSON.stringify(row))

const findFallbackOrder = (id?: number) =>
  id ? orderConfirmFallbackRows.find((row) => Number(row.id) === Number(id)) : undefined

const matchesServicePhase = (row: Row, servicePhase?: string) => {
  if (!servicePhase) return true
  const status = normalizeOrderStatusValue(row.status)
  if (servicePhase === 'PRICE_DIFF') {
    return hasPriceDiffOrderNo(row)
  }
  if (servicePhase === 'WAIT_CONFIRM') {
    return ['TENTATIVE', 'WAITING_CONFIRM'].includes(status)
  }
  if (servicePhase === 'CHANGE_ROUTE') {
    return status === 'WAITING_CONFIRM' || (row.changeRequests || []).some((item: Row) => [10, 20].includes(Number(item.status)))
  }
  if (servicePhase === 'BOARDING') {
    return ['CONFIRMED', 'BOARDING', 'COMPLETED'].includes(status)
  }
  return true
}

const isWithinDateRange = (value: unknown, range?: string[]) => {
  if (!Array.isArray(range) || range.length !== 2) return true
  if (!value) return false
  const time = dayjs(value)
  const start = dayjs(range[0])
  const end = dayjs(range[1])
  if (!time.isValid() || !start.isValid() || !end.isValid()) return true
  return (time.isAfter(start) || time.isSame(start)) && (time.isBefore(end) || time.isSame(end))
}

const matchesStatusValue = (rowStatus: unknown, queryStatus: unknown) => {
  if (queryStatus === undefined || queryStatus === null || queryStatus === '') return true
  const normalized = normalizeOrderStatusValue(rowStatus)
  if (Array.isArray(queryStatus)) return queryStatus.includes(normalized)
  return normalized === normalizeOrderStatusValue(queryStatus)
}

const hasRangeValue = (value: unknown) => value !== undefined && value !== null && value !== ''
const isWithinCentRange = (value: unknown, minCent?: number, maxCent?: number) => {
  if (!hasRangeValue(minCent) && !hasRangeValue(maxCent)) return true
  const amount = Number(value || 0)
  if (minCent !== undefined && amount < minCent) return false
  if (maxCent !== undefined && amount > maxCent) return false
  return true
}

const loadFallbackOrders = () => {
  usingFallbackOrders.value = true
  const params = buildQueryParams()
  const rows = orderConfirmFallbackRows.filter((row) => {
    const inOrderType = !params.orderType || row.orderType === params.orderType
    const inOrderNo = !params.orderNo || String(row.orderNo).includes(String(params.orderNo))
    const inUserId = !params.userId || Number(row.userId) === Number(params.userId)
    const inStatus = matchesStatusValue(row.status, params.status)
    const inAgent =
      params.agentId === undefined ||
      params.agentId === null ||
      params.agentId === '' ||
      Number(row.agentId) === Number(params.agentId)
    const inRoute = !params.routeId || Number(row.routeId) === Number(params.routeId)
    const inSchedule = !params.scheduleId || Number(row.scheduleId) === Number(params.scheduleId)
    const inCreateTime = isWithinDateRange(row.createTime, params.createTime)
    const inLastOperationTime = isWithinDateRange(lastOperationTime(row), params.lastOperationTime)
    const inPriceDiffExpireTime = isWithinDateRange(priceDiffExpireTime(row), params.priceDiffExpireTime)
    const inPriceDiffPayStatus =
      !params.priceDiffPayStatus || priceDiffPaymentStatusValue(row) === String(params.priceDiffPayStatus)
    const inPriceDiffPushStatus =
      !params.priceDiffPushStatus || priceDiffPushStatusValue(row) === params.priceDiffPushStatus
    const inPriceDiffAmount = isWithinCentRange(
      priceDiffAmount(row),
      params.priceDiffAmountMin,
      params.priceDiffAmountMax
    )
    const inRefundAmount = isWithinCentRange(
      row.refundAmount,
      params.refundAmountMin,
      params.refundAmountMax
    )
    const inServicePhase = matchesServicePhase(row, params.servicePhase)
    const inPriceDiffOrderNo = !isOrderPriceDiffPage.value || hasPriceDiffOrderNo(row)
    return (
      inOrderType &&
      inOrderNo &&
      inUserId &&
      inStatus &&
      inAgent &&
      inRoute &&
      inSchedule &&
      inCreateTime &&
      inLastOperationTime &&
      inPriceDiffExpireTime &&
      inPriceDiffPayStatus &&
      inPriceDiffPushStatus &&
      inPriceDiffAmount &&
      inRefundAmount &&
      inServicePhase &&
      inPriceDiffOrderNo
    )
  })
  total.value = rows.length
  const start = (queryParams.pageNo - 1) * queryParams.pageSize
  list.value = rows.slice(start, start + queryParams.pageSize).map(cloneRow)
}

const syncCurrentFallbackDetail = (id?: number) => {
  const fallback = findFallbackOrder(id)
  if (fallback) currentDetail.value = cloneRow(fallback)
}

const updateFallbackOrder = (id: number, updater: (row: Row) => void) => {
  const target = findFallbackOrder(id)
  if (!target) return
  updater(target)
  syncCurrentFallbackDetail(id)
}

const buildQueryParams = () => {
  const params: Row = {
    pageNo: queryParams.pageNo,
    pageSize: queryParams.pageSize,
    orderType: queryParams.orderType,
    orderNo: queryParams.orderNo,
    userId: queryParams.userId,
    status: queryParams.statusScope === 'ABNORMAL' ? abnormalOrderStatuses : queryParams.status,
    servicePhase: queryParams.servicePhase,
    agentId: queryParams.agentId,
    routeId: queryParams.routeId,
    scheduleId: queryParams.scheduleId,
    priceDiffPayStatus: queryParams.priceDiffPayStatus,
    priceDiffPushStatus: queryParams.priceDiffPushStatus
  }
  if (queryParams.createTime?.length === 2) params.createTime = queryParams.createTime
  if (queryParams.lastOperationTime?.length === 2) params.lastOperationTime = queryParams.lastOperationTime
  if (queryParams.priceDiffExpireTime?.length === 2) params.priceDiffExpireTime = queryParams.priceDiffExpireTime
  const priceDiffAmountMin = yuanToCent(queryParams.priceDiffAmountMinYuan)
  const priceDiffAmountMax = yuanToCent(queryParams.priceDiffAmountMaxYuan)
  const refundAmountMin = yuanToCent(queryParams.refundAmountMinYuan)
  const refundAmountMax = yuanToCent(queryParams.refundAmountMaxYuan)
  if (priceDiffAmountMin !== undefined) params.priceDiffAmountMin = priceDiffAmountMin
  if (priceDiffAmountMax !== undefined) params.priceDiffAmountMax = priceDiffAmountMax
  if (refundAmountMin !== undefined) params.refundAmountMin = refundAmountMin
  if (refundAmountMax !== undefined) params.refundAmountMax = refundAmountMax
  return removeEmpty(params)
}

const getList = async () => {
  loading.value = true
  try {
    const data = await CruiseOrderApi.getPage(buildQueryParams() as any)
    usingFallbackOrders.value = false
    const rows = data?.list || []
    const visibleRows = isOrderPriceDiffPage.value ? rows.filter((row: Row) => hasPriceDiffOrderNo(row)) : rows
    list.value = visibleRows
    total.value = isOrderPriceDiffPage.value ? visibleRows.length : Number(data?.total || 0)
  } catch {
    loadFallbackOrders()
    if (!fallbackNoticeShown.value) {
      message.warning('后端接口暂未接通，已加载前端演示数据')
      fallbackNoticeShown.value = true
    }
  } finally {
    loading.value = false
  }
  await openRouteDetailIfNeeded()
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const handleStatusShortcutChange = (value: string | number | boolean | undefined) => {
  queryParams.pageNo = 1
  const key = String(value || 'ALL')
  if (isOrderPriceDiffPage.value) {
    queryParams.priceDiffPayStatus = key === 'ALL' ? undefined : key
    getList()
    return
  }
  if (key === 'ALL') {
    queryParams.status = undefined
    queryParams.statusScope = undefined
  } else if (key === 'ABNORMAL') {
    queryParams.status = undefined
    queryParams.statusScope = 'ABNORMAL'
  } else {
    queryParams.status = key
    queryParams.statusScope = undefined
  }
  getList()
}

const handleStatusSelectChange = () => {
  queryParams.statusScope = undefined
  activeStatusShortcut.value = queryParams.status || 'ALL'
  handleQuery()
}

const handlePriceDiffPayStatusChange = () => {
  activeStatusShortcut.value = queryParams.priceDiffPayStatus || 'ALL'
  handleQuery()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  queryParams.pageNo = 1
  queryParams.pageSize = 10
  queryParams.orderType = undefined
  queryParams.statusScope = undefined
  queryParams.createTime = []
  queryParams.lastOperationTime = []
  queryParams.priceDiffExpireTime = []
  queryParams.priceDiffPayStatus = undefined
  queryParams.priceDiffPushStatus = undefined
  queryParams.priceDiffAmountMinYuan = undefined
  queryParams.priceDiffAmountMaxYuan = undefined
  queryParams.refundAmountMinYuan = undefined
  queryParams.refundAmountMaxYuan = undefined
  queryParams.agentId = undefined
  queryParams.routeId = undefined
  queryParams.scheduleId = undefined
  applyOrderRouteDefaults()
  getList()
}

const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTab = ref('passengers')
const currentDetail = ref<Row | undefined>()

const fetchDetail = async (row: Row) => {
  if (!row?.id) return undefined
  if (usingFallbackOrders.value) {
    syncCurrentFallbackDetail(row.id)
    return currentDetail.value
  }
  detailLoading.value = true
  try {
    const data = await CruiseOrderApi.get(row.id)
    currentDetail.value = data || row
    return currentDetail.value
  } catch {
    currentDetail.value = cloneRow(findFallbackOrder(row.id) || row)
    return currentDetail.value
  } finally {
    detailLoading.value = false
  }
}

const openDetail = async (row: Row) => {
  currentDetail.value = row
  detailTab.value = isMemberOrder(row) ? 'payments' : 'passengers'
  detailVisible.value = true
  await fetchDetail(row)
}

const routeDetailId = computed(() => {
  const raw = route.params.id || route.query.id || route.query.orderId
  const value = Array.isArray(raw) ? raw[0] : raw
  const id = Number(value)
  return Number.isFinite(id) && id > 0 ? id : undefined
})

const openRouteDetailIfNeeded = async () => {
  if (!isOrderDetailRoute.value || !routeDetailId.value) return
  if (detailVisible.value && Number(currentDetail.value?.id) === routeDetailId.value) return
  const row =
    list.value.find((item) => Number(item.id) === routeDetailId.value) ||
    findFallbackOrder(routeDetailId.value) ||
    ({ id: routeDetailId.value } as Row)
  await openDetail(row)
}

const refreshAfterAction = async () => {
  const detail = currentDetail.value
  if (usingFallbackOrders.value) {
    loadFallbackOrders()
    if (detail?.id && detailVisible.value) syncCurrentFallbackDetail(detail.id)
    return
  }
  await getList()
  if (detail?.id && detailVisible.value) await fetchDetail(detail)
}

const actionOrder = ref<Row | undefined>()
const actionLoading = ref(false)

const pushFallbackStatusLog = (
  row: Row,
  beforeStatus: unknown,
  afterStatus: unknown,
  operatorName: string,
  remark: string
) => {
  row.statusLogs = [
    ...(row.statusLogs || []),
    {
      id: Date.now(),
      beforeStatus,
      afterStatus,
      operatorName: operatorName || '当前客服',
      remark,
      createTime: nowText()
    }
  ]
}

const pushFallbackCommunicationLog = (row: Row, data: Row) => {
  row.communicationLogs = [
    ...(row.communicationLogs || []),
    {
      id: Date.now(),
      contactType: data.contactType || 'PHONE',
      contactResult: data.contactResult || 'CONNECTED',
      operatorName: data.operatorName || '当前客服',
      content: data.content || data.result || data.remark || '-',
      createTime: nowText()
    }
  ]
}

const addPriceDiffVisible = ref(false)
const priceDiffFormMode = ref<'create' | 'edit'>('create')
const addPriceDiffFormRef = ref<FormInstance>()
const addPriceDiffMatchedOrder = ref<Row | undefined>()
const addPriceDiffMatchLoading = ref(false)
const addPriceDiffMatchMessage = ref('')
const addPriceDiffForm = reactive({
  orderNo: '',
  targetRouteSnapshot: '',
  targetDepartureDate: undefined as string | undefined,
  targetCabinSnapshot: '',
  priceDiffAmountYuan: undefined as number | undefined,
  priceDiffExpireTime: undefined as string | undefined,
  operatorName: '',
  remark: ''
})
const addPriceDiffRules: FormRules = {
  orderNo: [{ required: true, message: '请输入订单号', trigger: 'blur' }],
  priceDiffAmountYuan: [{ required: true, message: '请输入差价金额', trigger: 'blur' }],
  operatorName: [{ required: true, message: '请输入操作人', trigger: 'blur' }]
}
const addPriceDiffAmount = computed(() => yuanToCent(addPriceDiffForm.priceDiffAmountYuan) || 0)
const addPriceDiffModifiedAmount = computed(() =>
  addPriceDiffMatchedOrder.value
    ? Number(addPriceDiffMatchedOrder.value.totalAmount || 0) + addPriceDiffAmount.value
    : undefined
)
const addPriceDiffModifiedAmountText = computed(() =>
  addPriceDiffModifiedAmount.value === undefined ? '-' : formatMoney(addPriceDiffModifiedAmount.value)
)

const resetAddPriceDiffMatch = () => {
  addPriceDiffMatchedOrder.value = undefined
  addPriceDiffMatchMessage.value = ''
  addPriceDiffForm.targetRouteSnapshot = ''
  addPriceDiffForm.targetDepartureDate = undefined
  addPriceDiffForm.targetCabinSnapshot = ''
}

const openAddPriceDiffOrder = () => {
  priceDiffFormMode.value = 'create'
  addPriceDiffForm.orderNo = ''
  addPriceDiffForm.targetRouteSnapshot = ''
  addPriceDiffForm.targetDepartureDate = undefined
  addPriceDiffForm.targetCabinSnapshot = ''
  addPriceDiffForm.priceDiffAmountYuan = undefined
  addPriceDiffForm.priceDiffExpireTime = undefined
  addPriceDiffForm.operatorName = ''
  addPriceDiffForm.remark = ''
  resetAddPriceDiffMatch()
  addPriceDiffVisible.value = true
  nextTick(() => addPriceDiffFormRef.value?.clearValidate())
}

const openEditPriceDiffOrder = (row: Row | undefined) => {
  if (!row?.id || priceDiffPushStatusValue(row) === 'PUSHED') return
  const diff = latestPriceDiffOrder(row)
  priceDiffFormMode.value = 'edit'
  addPriceDiffMatchedOrder.value = row
  addPriceDiffForm.orderNo = String(row.orderNo || '')
  addPriceDiffForm.targetRouteSnapshot = modifiedTargetRoute(row) === '-' ? '' : modifiedTargetRoute(row)
  addPriceDiffForm.targetDepartureDate = modifiedDepartureDate(row) || undefined
  addPriceDiffForm.targetCabinSnapshot = modifiedCabinName(row) === '-' ? '' : modifiedCabinName(row)
  addPriceDiffForm.priceDiffAmountYuan = Number(priceDiffAmount(row) || 0) / 100
  addPriceDiffForm.priceDiffExpireTime = priceDiffExpireTime(row) || undefined
  addPriceDiffForm.operatorName = ''
  addPriceDiffForm.remark = diff.remark || row.serviceRemark || ''
  addPriceDiffMatchMessage.value = `正在编辑订单 ${row.orderNo}`
  addPriceDiffVisible.value = true
  nextTick(() => addPriceDiffFormRef.value?.clearValidate())
}

const fillAddPriceDiffMatchedOrder = (order: Row) => {
  addPriceDiffMatchedOrder.value = order
  addPriceDiffForm.targetRouteSnapshot = order.routeNameSnapshot || order.routeName || ''
  addPriceDiffForm.targetDepartureDate = order.departureDate || undefined
  addPriceDiffForm.targetCabinSnapshot = order.cabinNameSnapshot || order.cabinTypeName || ''
  addPriceDiffMatchMessage.value = `已匹配订单 ${order.orderNo}`
}

const findAddPriceDiffOrderByNo = async (orderNo: string) => {
  const exactOrderNo = orderNo.trim()
  if (!exactOrderNo) return undefined
  const localMatch = orderConfirmFallbackRows.find((row) => String(row.orderNo || '') === exactOrderNo)
  if (usingFallbackOrders.value) return localMatch
  try {
    const data = await CruiseOrderApi.getPage({ pageNo: 1, pageSize: 100, orderNo: exactOrderNo } as any)
    const rows = Array.isArray(data) ? data : data?.list || []
    return rows.find((row: Row) => String(row.orderNo || '') === exactOrderNo) || localMatch
  } catch {
    return localMatch
  }
}

const matchAddPriceDiffOrder = async () => {
  const exactOrderNo = addPriceDiffForm.orderNo.trim()
  if (!exactOrderNo) {
    resetAddPriceDiffMatch()
    addPriceDiffMatchMessage.value = '请输入订单号后再匹配'
    return undefined
  }
  addPriceDiffMatchLoading.value = true
  try {
    const order = await findAddPriceDiffOrderByNo(exactOrderNo)
    if (!order) {
      resetAddPriceDiffMatch()
      addPriceDiffMatchMessage.value = '未匹配到该订单号，不能生成差价订单'
      return undefined
    }
    if (isMemberOrder(order)) {
      resetAddPriceDiffMatch()
      addPriceDiffMatchMessage.value = '会员卡订单不能生成差价订单'
      return undefined
    }
    fillAddPriceDiffMatchedOrder(order)
    return order
  } finally {
    addPriceDiffMatchLoading.value = false
  }
}

const submitAddPriceDiffOrder = async () => {
  await addPriceDiffFormRef.value?.validate()
  let matched = addPriceDiffMatchedOrder.value
  if (!matched || String(matched.orderNo || '') !== addPriceDiffForm.orderNo.trim()) {
    matched = await matchAddPriceDiffOrder()
  }
  if (!matched?.id || String(matched.orderNo || '') !== addPriceDiffForm.orderNo.trim()) {
    message.warning('请先输入正确订单号并匹配订单')
    return
  }
  const priceDiffAmount = addPriceDiffAmount.value
  if (priceDiffAmount <= 0) {
    message.warning('差价金额需大于 0')
    return
  }
  const modifiedAmount = Number(matched.totalAmount || 0) + priceDiffAmount
  actionLoading.value = true
  try {
    if (priceDiffFormMode.value === 'edit') {
      Object.assign(latestPriceDiffOrder(matched), {
        targetRouteName: addPriceDiffForm.targetRouteSnapshot,
        targetDepartureDate: addPriceDiffForm.targetDepartureDate,
        targetCabinName: addPriceDiffForm.targetCabinSnapshot,
        modifiedAmount,
        amount: priceDiffAmount,
        expireTime: addPriceDiffForm.priceDiffExpireTime,
        remark: addPriceDiffForm.remark
      })
      matched.priceAdjustAmount = priceDiffAmount
      matched.serviceRemark = addPriceDiffForm.remark
      message.success('差价订单已更新')
      addPriceDiffVisible.value = false
      return
    }
    if (usingFallbackOrders.value) {
      updateFallbackOrder(matched.id, (row) => {
        const beforeStatus = row.status
        row.status = 'PRICE_ADJUST_PENDING'
        row.priceAdjustAmount = priceDiffAmount
        row.priceAdjustPaidAmount = 0
        row.serviceConfirmTime = nowText()
        row.serviceRemark = addPriceDiffForm.remark
        row.priceAdjustOrders = [
          ...(row.priceAdjustOrders || []),
          {
            id: Date.now(),
            adjustNo: `PD${Date.now()}`,
            createTime: nowText(),
            originalRouteName: row.routeNameSnapshot,
            targetRouteName: addPriceDiffForm.targetRouteSnapshot,
            originalDepartureDate: row.departureDate,
            targetDepartureDate: addPriceDiffForm.targetDepartureDate,
            originalCabinName: row.cabinNameSnapshot,
            targetCabinName: addPriceDiffForm.targetCabinSnapshot,
            originalAmount: row.totalAmount,
            modifiedAmount,
            amount: priceDiffAmount,
            remark: addPriceDiffForm.remark,
            status: 10,
            expireTime: addPriceDiffForm.priceDiffExpireTime
          }
        ]
        pushFallbackCommunicationLog(row, {
          contactType: 'SYSTEM',
          contactResult: 'CONNECTED',
          operatorName: addPriceDiffForm.operatorName,
          content: `已根据订单号 ${row.orderNo} 新增差价订单 ${formatMoney(priceDiffAmount)}：${addPriceDiffForm.remark}`
        })
        pushFallbackStatusLog(row, beforeStatus, 'PRICE_ADJUST_PENDING', addPriceDiffForm.operatorName, '新增差价订单')
      })
    } else {
      await CruiseOrderApi.serviceConfirm(
        removeEmpty({
          orderId: matched.id,
          confirmType: 'PRICE_DIFF',
          confirmResult: 'TRAVEL_AS_PLANNED',
          hasPriceDiff: true,
          priceDiffAmount,
          priceDiffExpireTime: addPriceDiffForm.priceDiffExpireTime,
          originalRouteSnapshot: matched.routeNameSnapshot,
          targetRouteSnapshot: addPriceDiffForm.targetRouteSnapshot,
          originalDepartureDate: matched.departureDate,
          targetDepartureDate: addPriceDiffForm.targetDepartureDate,
          originalCabinSnapshot: matched.cabinNameSnapshot,
          targetCabinSnapshot: addPriceDiffForm.targetCabinSnapshot,
          originalAmount: matched.totalAmount,
          modifiedAmount,
          result: '新增差价订单',
          operatorName: addPriceDiffForm.operatorName,
          remark: addPriceDiffForm.remark
        })
      )
    }
    message.success('差价订单已生成')
    addPriceDiffVisible.value = false
    await refreshAfterAction()
  } finally {
    actionLoading.value = false
  }
}
const confirmVisible = ref(false)
const confirmFormRef = ref<FormInstance>()
const confirmForm = reactive({
  confirmType: 'NORMAL',
  confirmResult: 'TRAVEL_AS_PLANNED',
  hasPriceDiff: false,
  priceDiffAmountYuan: undefined as number | undefined,
  priceDiffExpireTime: undefined as string | undefined,
  result: '',
  operatorName: '',
  remark: ''
})
const confirmRules = computed<FormRules>(() => ({
  operatorName: [{ required: true, message: '请输入操作人', trigger: 'blur' }],
  remark: [{ required: true, message: '请输入备注', trigger: 'blur' }],
  priceDiffAmountYuan: confirmForm.hasPriceDiff
    ? [{ required: true, message: '请输入差价金额', trigger: 'blur' }]
    : []
}))

const openConfirm = (row: Row | undefined, hasPriceDiff: boolean) => {
  if (!row?.id) return
  if (!canConfirmOrderBeforeDeparture(row)) {
    warnConfirmOrderWindow(row)
    return
  }
  actionOrder.value = row
  confirmForm.confirmType = hasPriceDiff ? 'PRICE_DIFF' : 'NORMAL'
  confirmForm.confirmResult = 'TRAVEL_AS_PLANNED'
  confirmForm.hasPriceDiff = hasPriceDiff
  confirmForm.priceDiffAmountYuan = undefined
  confirmForm.priceDiffExpireTime = undefined
  confirmForm.result = hasPriceDiff ? '生成差价订单并通知用户' : '用户确认如期出行，订单信息已确认'
  confirmForm.operatorName = ''
  confirmForm.remark = ''
  confirmVisible.value = true
  nextTick(() => confirmFormRef.value?.clearValidate())
}

const goCommunicationLog = () => {
  confirmVisible.value = false
  router.push('/cruise/customer-service/communication-log')
}

const submitConfirm = async () => {
  await confirmFormRef.value?.validate()
  if (!actionOrder.value?.id) return
  if (!canConfirmOrderBeforeDeparture(actionOrder.value)) {
    warnConfirmOrderWindow(actionOrder.value)
    return
  }
  actionLoading.value = true
  try {
    if (usingFallbackOrders.value) {
      updateFallbackOrder(actionOrder.value.id, (row) => {
        const beforeStatus = row.status
        const nextStatus =
          confirmForm.confirmResult === 'NOT_TRAVELING'
            ? 'WAITING_CONFIRM'
            : confirmForm.hasPriceDiff
              ? 'PRICE_ADJUST_PENDING'
              : confirmForm.confirmResult === 'UNREACHABLE'
                ? 'WAITING_CONFIRM'
                : 'CONFIRMED'
        row.status = nextStatus
        row.serviceConfirmTime = nowText()
        row.serviceRemark = confirmForm.result
        if (confirmForm.hasPriceDiff) {
          row.priceAdjustAmount = yuanToCent(confirmForm.priceDiffAmountYuan) || 0
          row.priceAdjustPaidAmount = 0
          row.priceAdjustOrders = [
            ...(row.priceAdjustOrders || []),
            {
              id: Date.now(),
              adjustNo: `PD${Date.now()}`,
              createTime: nowText(),
              originalRouteName: row.routeNameSnapshot,
              targetRouteName: row.routeNameSnapshot,
              originalDepartureDate: row.departureDate,
              targetDepartureDate: row.departureDate,
              originalCabinName: row.cabinNameSnapshot,
              targetCabinName: row.cabinNameSnapshot,
              originalAmount: row.totalAmount,
              modifiedAmount: Number(row.totalAmount || 0) + Number(row.priceAdjustAmount || 0),
              amount: row.priceAdjustAmount,
              remark: confirmForm.remark || confirmForm.result,
              status: 10,
              expireTime: confirmForm.priceDiffExpireTime
            }
          ]
        }
        pushFallbackCommunicationLog(row, {
          contactType: 'PHONE',
          contactResult: confirmForm.confirmResult === 'UNREACHABLE' ? 'NO_ANSWER' : 'CONNECTED',
          operatorName: confirmForm.operatorName,
          content: confirmForm.result
        })
        pushFallbackStatusLog(
          row,
          beforeStatus,
          nextStatus,
          confirmForm.operatorName,
          '客服确认记录已提交'
        )
      })
    } else {
      await CruiseOrderApi.serviceConfirm(
        removeEmpty({
          orderId: actionOrder.value.id,
          confirmType: confirmForm.confirmType,
          confirmResult: confirmForm.confirmResult,
          hasPriceDiff: confirmForm.hasPriceDiff,
          priceDiffAmount: confirmForm.hasPriceDiff
            ? yuanToCent(confirmForm.priceDiffAmountYuan)
            : undefined,
          priceDiffExpireTime: confirmForm.priceDiffExpireTime,
          result: confirmForm.result,
          operatorName: confirmForm.operatorName,
          remark: confirmForm.remark
        })
      )
    }
    message.success(confirmForm.hasPriceDiff ? '差价单已生成' : '订单已确认')
    confirmVisible.value = false
    await refreshAfterAction()
  } finally {
    actionLoading.value = false
  }
}

const changeVisible = ref(false)
const changeFormRef = ref<FormInstance>()
const changeForm = reactive({
  changeRequestId: undefined as number | undefined,
  originalDepartureDate: undefined as string | undefined,
  targetRouteId: undefined as number | string | undefined,
  targetScheduleId: undefined as number | string | undefined,
  targetCabinId: undefined as number | string | undefined,
  targetDepartureDate: undefined as string | undefined,
  targetRouteSnapshot: '',
  targetCabinSnapshot: '',
  generateChangeOrder: true,
  originalAmountYuan: undefined as number | undefined,
  afterAmountYuan: undefined as number | undefined,
  priceDiffExpireTime: undefined as string | undefined,
  operatorUserId: undefined as number | undefined,
  remark: ''
})
const changePriceDiffAmountYuan = computed(() => {
  const original = Number(changeForm.originalAmountYuan || 0)
  const after = Number(changeForm.afterAmountYuan || 0)
  return Number((after - original).toFixed(2))
})
const changeOrderResultType = computed(() =>
  changePriceDiffAmountYuan.value > 0
    ? 'PRICE_DIFF'
    : changePriceDiffAmountYuan.value < 0
      ? 'REFUND'
      : 'NO_DIFF'
)
const changeOrderResultAmountYuan = computed(() => Math.abs(changePriceDiffAmountYuan.value))
const changeOrderResultText = computed(() => {
  if (changeOrderResultType.value === 'PRICE_DIFF') return `生成差价订单：${changeOrderResultAmountYuan.value.toFixed(2)} 元`
  if (changeOrderResultType.value === 'REFUND') return `生成退款订单：${changeOrderResultAmountYuan.value.toFixed(2)} 元`
  return '无差额，不生成差价或退款订单'
})
const changeOrderResultTagType = computed<TagType>(() =>
  changeOrderResultType.value === 'PRICE_DIFF'
    ? 'danger'
    : changeOrderResultType.value === 'REFUND'
      ? 'warning'
      : 'success'
)
const changeRules: FormRules = {
  targetRouteId: [{ required: true, message: '请选择目标航线', trigger: 'change' }],
  targetScheduleId: [{ required: true, message: '请选择目标航期', trigger: 'change' }],
  targetCabinId: [{ required: true, message: '请选择目标舱型', trigger: 'change' }],
  targetRouteSnapshot: [{ required: true, message: '请输入目标航线', trigger: 'blur' }]
}

const applyChangeRouteSnapshot = (routeRow?: Row) => {
  changeForm.targetRouteSnapshot = partialRefundText(routeRow?.routeName, routeRow?.name, routeRow?.routeNameSnapshot, changeForm.targetRouteSnapshot)
}

const applyChangeScheduleSnapshot = (scheduleRow?: Row) => {
  changeForm.targetDepartureDate = partialRefundText(scheduleRow?.departureDate, changeForm.targetDepartureDate) || undefined
  if (!changeForm.targetRouteSnapshot) {
    changeForm.targetRouteSnapshot = partialRefundText(scheduleRow?.routeName, scheduleRow?.routeNameSnapshot)
  }
}

const applyChangeCabinSnapshot = (cabinRow?: Row) => {
  if (!cabinRow) return
  changeForm.targetCabinSnapshot = getPartialRefundCabinName(cabinRow) || changeForm.targetCabinSnapshot
  const salePriceYuan = partialRefundPriceYuan(cabinRow.salePrice)
  const targetAmountYuan = calculatePartialRefundTargetOrderAmountYuan(salePriceYuan)
  if (targetAmountYuan !== undefined) changeForm.afterAmountYuan = targetAmountYuan
}

const handleChangeRouteChange = async (routeId?: number | string) => {
  changeForm.targetScheduleId = undefined
  changeForm.targetCabinId = undefined
  changeForm.targetDepartureDate = undefined
  changeForm.targetCabinSnapshot = ''
  partialRefundScheduleOptions.value = []
  partialRefundCabinOptions.value = []
  applyChangeRouteSnapshot(partialRefundRouteOptions.value.find((row) => String(row.id) === String(routeId)))
  if (routeId) await loadPartialRefundScheduleOptions(routeId)
}

const handleChangeScheduleChange = async (scheduleId?: number | string) => {
  changeForm.targetCabinId = undefined
  changeForm.targetCabinSnapshot = ''
  partialRefundCabinOptions.value = []
  applyChangeScheduleSnapshot(partialRefundScheduleOptions.value.find((row) => String(row.id) === String(scheduleId)))
  if (changeForm.targetRouteId && scheduleId) await loadPartialRefundCabinOptions(changeForm.targetRouteId, scheduleId)
}

const handleChangeCabinChange = (cabinId?: number | string) => {
  applyChangeCabinSnapshot(partialRefundCabinOptions.value.find((row) => String(row.id) === String(cabinId)))
}

const openChange = async (row: Row | undefined, request?: Row) => {
  if (!row?.id) return
  actionOrder.value = row
  const detail = (row.changeRequests ? row : await fetchDetail(row)) || row
  const changeRequests = Array.isArray(detail.changeRequests) ? detail.changeRequests : []
  const candidate = request || changeRequests[0] || {
    id: Number(detail.id) * 100 + 1,
    requestNo: '原型改期申请',
    status: 10,
    targetDepartureDate: detail.departureDate,
    targetRouteSnapshot: detail.routeNameSnapshot,
    targetCabinSnapshot: detail.cabinNameSnapshot,
    reason: '待客服确认订单直接修改订单'
  }
  detail.changeRequests = changeRequests.length ? changeRequests : [candidate]
  currentDetail.value = cloneRow(detail)
  changeForm.changeRequestId = candidate.id
  changeForm.originalDepartureDate = formatDate(detail?.departureDate, 'YYYY-MM-DD')
  changeForm.targetRouteId = detail?.routeId
  changeForm.targetScheduleId = detail?.scheduleId
  changeForm.targetCabinId = detail?.scheduleCabinId || detail?.cabinId
  changeForm.targetDepartureDate = candidate.targetDepartureDate || changeForm.originalDepartureDate
  changeForm.targetRouteSnapshot = candidate.targetRouteSnapshot || detail?.routeNameSnapshot || ''
  changeForm.targetCabinSnapshot = candidate.targetCabinSnapshot || detail?.cabinNameSnapshot || ''
  changeForm.generateChangeOrder = true
  changeForm.originalAmountYuan =
    typeof detail?.totalAmount === 'number'
      ? Number((detail.totalAmount / 100).toFixed(2))
      : undefined
  changeForm.afterAmountYuan = changeForm.originalAmountYuan
  changeForm.priceDiffExpireTime = candidate.priceDiffExpireTime || candidate.expireTime || undefined
  changeForm.operatorUserId = undefined
  changeForm.remark = candidate.reason || ''
  changeVisible.value = true
  nextTick(() => changeFormRef.value?.clearValidate())
  try {
    if (!partialRefundRouteOptions.value.length) await loadPartialRefundRouteOptions()
    if (changeForm.targetRouteId) await loadPartialRefundScheduleOptions(changeForm.targetRouteId)
    if (changeForm.targetRouteId && changeForm.targetScheduleId) {
      await loadPartialRefundCabinOptions(changeForm.targetRouteId, changeForm.targetScheduleId)
    }
  } catch {
    message.warning('可选产品数据加载失败')
  }
}

const submitChange = async () => {
  await changeFormRef.value?.validate()
  actionLoading.value = true
  try {
    const changeDeltaAmount = yuanToCent(changePriceDiffAmountYuan.value) || 0
    const changeRefundAmount = Math.max(-changeDeltaAmount, 0)
    const changePriceDiffAmount = Math.max(changeDeltaAmount, 0)
    const shouldGenerateAmountOrder = changeOrderResultType.value !== 'NO_DIFF'
    const modifiedTotalAmount = yuanToCent(changeForm.afterAmountYuan)

    if (usingFallbackOrders.value && actionOrder.value?.id) {
      updateFallbackOrder(actionOrder.value.id, (row) => {
        const beforeStatus = row.status
        const originalRouteName = row.routeNameSnapshot
        const originalDepartureDate = row.departureDate
        const originalCabinName = row.cabinNameSnapshot
        const originalAmount = row.totalAmount
        row.status = 'WAITING_CONFIRM'
        row.routeId = changeForm.targetRouteId || row.routeId
        row.scheduleId = changeForm.targetScheduleId || row.scheduleId
        row.scheduleCabinId = changeForm.targetCabinId || row.scheduleCabinId
        row.cabinId = changeForm.targetCabinId || row.cabinId
        row.departureDate = changeForm.targetDepartureDate || row.departureDate
        row.routeNameSnapshot = changeForm.targetRouteSnapshot || row.routeNameSnapshot
        row.cabinNameSnapshot = changeForm.targetCabinSnapshot || row.cabinNameSnapshot
        if (modifiedTotalAmount !== undefined) row.totalAmount = modifiedTotalAmount
        row.priceAdjustAmount = changePriceDiffAmount
        if (changeRefundAmount > 0) row.refundAmount = Number(row.refundAmount || 0) + changeRefundAmount
        row.serviceRemark = changeOrderResultText.value
        if (shouldGenerateAmountOrder) {
          row.priceAdjustOrders = [
            ...(row.priceAdjustOrders || []),
            {
              id: Date.now(),
              adjustNo: `${changeOrderResultType.value === 'REFUND' ? 'RF' : 'PD'}${Date.now()}`,
              createTime: nowText(),
              originalRouteName,
              targetRouteName: changeForm.targetRouteSnapshot,
              originalDepartureDate,
              targetDepartureDate: changeForm.targetDepartureDate,
              originalCabinName,
              targetCabinName: changeForm.targetCabinSnapshot,
              originalAmount,
              modifiedAmount: row.totalAmount,
              amount: changePriceDiffAmount,
              refundAmount: changeRefundAmount,
              changeOrderType: changeOrderResultType.value,
              remark: changeOrderResultText.value,
              status: changeOrderResultType.value === 'PRICE_DIFF' ? 10 : 50,
              expireTime: changeForm.priceDiffExpireTime
            }
          ]
        }
        row.changeRequests = [
          {
            id: changeForm.changeRequestId || Date.now(),
            requestNo: '原型改期申请',
            status: 30,
            targetRouteId: changeForm.targetRouteId,
            targetScheduleId: changeForm.targetScheduleId,
            targetScheduleCabinId: changeForm.targetCabinId,
            targetDepartureDate: changeForm.targetDepartureDate,
            targetRouteSnapshot: changeForm.targetRouteSnapshot,
            targetCabinSnapshot: changeForm.targetCabinSnapshot,
            changeOrderType: changeOrderResultType.value,
            priceDiffAmount: changePriceDiffAmount,
            refundAmount: changeRefundAmount,
            priceDiffExpireTime: changeForm.priceDiffExpireTime,
            reason: changeForm.remark || '待客服确认订单修改订单'
          }
        ]
        pushFallbackStatusLog(
          row,
          beforeStatus,
          'WAITING_CONFIRM',
          String(changeForm.operatorUserId || '当前客服'),
          '修改订单'
        )
      })
    } else {
      await CruiseOrderApi.handleChange(
        removeEmpty({
          orderId: actionOrder.value?.id,
          changeRequestId: changeForm.changeRequestId,
          targetRouteId: changeForm.targetRouteId,
          targetScheduleId: changeForm.targetScheduleId,
          targetScheduleCabinId: changeForm.targetCabinId,
          targetDepartureDate: changeForm.targetDepartureDate,
          targetRouteSnapshot: changeForm.targetRouteSnapshot,
          targetCabinSnapshot: changeForm.targetCabinSnapshot,
          generateChangeOrder: shouldGenerateAmountOrder,
          afterRouteSnapshot: changeForm.targetRouteSnapshot,
          afterAmount: modifiedTotalAmount,
          changeOrderType: changeOrderResultType.value,
          priceDiffAmount: changePriceDiffAmount,
          refundAmount: changeRefundAmount,
          priceDiffExpireTime: changeForm.priceDiffExpireTime,
          operatorUserId: changeForm.operatorUserId,
          remark: changeForm.remark
        })
      )
    }
    message.success(changeOrderResultText.value)
    changeVisible.value = false
    await refreshAfterAction()
  } finally {
    actionLoading.value = false
  }
}

const pushPriceDiffToClient = (row: Row | undefined) => {
  if (!row || priceDiffPushStatusValue(row) === 'PUSHED') return
  row.priceDiffPushTime = nowText()
  message.success('已推送到客户端')
}

const noDiffVisible = ref(false)
const noDiffFormRef = ref<FormInstance>()
const noDiffForm = reactive({
  noDiffAction: 'CLOSE_PRICE_DIFF',
  manualDowngrade: '',
  notifyUser: true,
  remark: ''
})
const noDiffRules = computed<FormRules>(() => ({
  noDiffAction: [{ required: true, message: '请选择处理方式', trigger: 'change' }],
  manualDowngrade:
    noDiffForm.noDiffAction === 'MANUAL_DOWNGRADE'
      ? [{ required: true, message: '请输入手动降级方案', trigger: 'blur' }]
      : []
}))

const openNoDiff = (row: Row | undefined) => {
  if (!row?.id) return
  actionOrder.value = row
  noDiffForm.noDiffAction = 'CLOSE_PRICE_DIFF'
  noDiffForm.manualDowngrade = ''
  noDiffForm.notifyUser = true
  noDiffForm.remark = '差价订单超时关闭并通知用户'
  noDiffVisible.value = true
  nextTick(() => noDiffFormRef.value?.clearValidate())
}

const submitNoDiff = async () => {
  await noDiffFormRef.value?.validate()
  if (!actionOrder.value?.id) return
  actionLoading.value = true
  try {
    const data = removeEmpty({
      orderId: actionOrder.value.id,
      noDiffAction: noDiffForm.noDiffAction,
      manualDowngrade: noDiffForm.manualDowngrade,
      notifyUser: noDiffForm.notifyUser,
      remark: noDiffForm.remark
    })
    if (usingFallbackOrders.value) {
      updateFallbackOrder(actionOrder.value.id, (row) => {
        const beforeStatus = row.status
        const nextStatus =
          noDiffForm.noDiffAction === 'CANCEL_ORDER'
            ? 'CANCELLED'
            : noDiffForm.noDiffAction === 'CLOSE_PRICE_DIFF'
              ? 'PRICE_DIFF_TIMEOUT_CLOSED'
              : 'CONFIRMED'
        row.status = nextStatus
        if (noDiffForm.noDiffAction === 'CLOSE_PRICE_DIFF') {
          row.priceAdjustOrders = (row.priceAdjustOrders || []).map((item: Row) => ({
            ...item,
            status: 30
          }))
        }
        row.serviceRemark = noDiffForm.remark
        pushFallbackStatusLog(row, beforeStatus, nextStatus, '当前客服', noDiffForm.remark)
      })
      message.success(
        noDiffForm.noDiffAction === 'CANCEL_ORDER' ? '订单取消处理已提交' : '补差价处理已同步'
      )
    } else if (noDiffForm.noDiffAction === 'MANUAL_DOWNGRADE') {
      await CruiseOrderApi.manualDowngrade(data)
      message.success('手动降级处理已提交')
    } else if (noDiffForm.noDiffAction === 'CANCEL_ORDER') {
      await CruiseOrderApi.cancel(data)
      message.success('订单取消处理已提交')
    } else {
      await CruiseOrderApi.closePriceDiff(data)
      message.success('补差价订单已关闭')
    }
    noDiffVisible.value = false
    await refreshAfterAction()
  } finally {
    actionLoading.value = false
  }
}

const boardingVisible = ref(false)
const boardingFormRef = ref<FormInstance>()
const boardingForm = reactive({
  remark: ''
})

const openBoarding = (row: Row | undefined) => {
  if (!row?.id) return
  if (normalizeOrderStatusValue(row.status) !== 'CONFIRMED') {
    message.warning('仅已确认订单可确认出发登船')
    return
  }
  actionOrder.value = row
  boardingForm.remark = '订单状态更新为出发登船'
  boardingVisible.value = true
  nextTick(() => boardingFormRef.value?.clearValidate())
}

const submitBoarding = async () => {
  if (!actionOrder.value?.id) return
  if (normalizeOrderStatusValue(actionOrder.value.status) !== 'CONFIRMED') {
    message.warning('仅已确认订单可确认出发登船')
    return
  }
  await boardingFormRef.value?.validate()
  actionLoading.value = true
  try {
    const remark = boardingForm.remark || '订单状态更新为出发登船'
    if (usingFallbackOrders.value) {
      let updated = true
      updateFallbackOrder(actionOrder.value.id, (row) => {
        const beforeStatus = row.status
        if (normalizeOrderStatusValue(beforeStatus) !== 'CONFIRMED') {
          updated = false
          return
        }
        row.status = 'BOARDING'
        row.serviceRemark = remark
        pushFallbackStatusLog(row, beforeStatus, 'BOARDING', '当前客服', remark)
      })
      if (!updated) {
        message.warning('仅已确认订单可确认出发登船')
        return
      }
    } else {
      await CruiseOrderApi.publishBoardingNotice(
        removeEmpty({
          orderId: actionOrder.value.id,
          remark
        })
      )
    }
    message.success('订单已更新为出发登船')
    boardingVisible.value = false
    await refreshAfterAction()
  } finally {
    actionLoading.value = false
  }
}

const completeVisible = ref(false)
const completeFormRef = ref<FormInstance>()
const completeForm = reactive({
  remark: ''
})

const openComplete = (row: Row | undefined) => {
  if (!row?.id) return
  if (normalizeOrderStatusValue(row.status) !== 'BOARDING') {
    message.warning('仅出发登船订单可标记订单完成')
    return
  }
  actionOrder.value = row
  completeForm.remark = '订单状态更新为订单完成'
  completeVisible.value = true
  nextTick(() => completeFormRef.value?.clearValidate())
}

const submitComplete = async () => {
  if (!actionOrder.value?.id) return
  if (normalizeOrderStatusValue(actionOrder.value.status) !== 'BOARDING') {
    message.warning('仅出发登船订单可标记订单完成')
    return
  }
  await completeFormRef.value?.validate()
  actionLoading.value = true
  try {
    const remark = completeForm.remark || '订单状态更新为订单完成'
    if (usingFallbackOrders.value) {
      let updated = true
      updateFallbackOrder(actionOrder.value.id, (row) => {
        const beforeStatus = row.status
        if (normalizeOrderStatusValue(beforeStatus) !== 'BOARDING') {
          updated = false
          return
        }
        const completeTime = nowText()
        row.status = 'COMPLETED'
        row.completeTime = completeTime
        row.completedTime = completeTime
        row.serviceRemark = remark
        row.lastOperationTime = completeTime
        pushFallbackStatusLog(row, beforeStatus, 'COMPLETED', '当前客服', remark)
      })
      if (!updated) {
        message.warning('仅出发登船订单可标记订单完成')
        return
      }
    } else {
      await CruiseOrderApi.complete(
        removeEmpty({
          orderId: actionOrder.value.id,
          remark
        })
      )
    }
    message.success('订单已更新为完成')
    completeVisible.value = false
    await refreshAfterAction()
  } finally {
    actionLoading.value = false
  }
}
const logVisible = ref(false)
const logFormRef = ref<FormInstance>()
const logForm = reactive({
  contactType: 'PHONE',
  contactResult: 'CONNECTED',
  content: '',
  operatorName: ''
})
const logRules: FormRules = {
  contactType: [{ required: true, message: '请选择联系渠道', trigger: 'change' }],
  contactResult: [{ required: true, message: '请选择联系结果', trigger: 'change' }]
}

const openLog = (row: Row | undefined) => {
  if (!row?.id) return
  actionOrder.value = row
  logForm.contactType = 'PHONE'
  logForm.contactResult = 'CONNECTED'
  logForm.content = ''
  logForm.operatorName = ''
  logVisible.value = true
}

const submitLog = async () => {
  await logFormRef.value?.validate()
  if (!actionOrder.value?.id) return
  actionLoading.value = true
  try {
    if (usingFallbackOrders.value) {
      updateFallbackOrder(actionOrder.value.id, (row) => pushFallbackCommunicationLog(row, logForm))
    } else {
      await CruiseOrderApi.createCommunicationLog(
        removeEmpty({ orderId: actionOrder.value.id, ...logForm })
      )
    }
    message.success('客服记录已保存')
    logVisible.value = false
    await refreshAfterAction()
  } finally {
    actionLoading.value = false
  }
}

const partialRefundShelfStatusValues = new Set(['0', 'true', 'ENABLE', 'ENABLED', 'ON_SALE', 'LOW_STOCK'])
const partialRefundVisible = ref(false)
const partialRefundFormRef = ref<FormInstance>()
const partialRefundRouteOptions = ref<Row[]>([])
const partialRefundScheduleOptions = ref<Row[]>([])
const partialRefundCabinOptions = ref<Row[]>([])
const partialRefundRouteLoading = ref(false)
const partialRefundScheduleLoading = ref(false)
const partialRefundCabinLoading = ref(false)
const partialRefundForm = reactive({
  refundAmountYuan: undefined as number | undefined,
  targetRouteId: undefined as number | string | undefined,
  targetScheduleId: undefined as number | string | undefined,
  targetCabinId: undefined as number | string | undefined,
  targetScheduleCabinId: undefined as number | string | undefined,
  targetProductUniqueId: '',
  targetProductName: '',
  targetRouteNo: '',
  targetRouteSnapshot: '',
  targetShipNameSnapshot: '',
  targetDeparturePortNameSnapshot: '',
  targetDestinationNameSnapshot: '',
  targetScheduleNo: '',
  targetDepartureDate: undefined as string | undefined,
  targetReturnDate: undefined as string | undefined,
  targetBookingDeadline: '',
  targetServiceConfirmDaysBefore: undefined as number | undefined,
  targetCabinNo: '',
  targetCabinSnapshot: '',
  targetAdultCapacity: undefined as number | undefined,
  targetChildCapacity: undefined as number | undefined,
  targetSalePriceYuan: undefined as number | undefined,
  targetMarketPriceYuan: undefined as number | undefined,
  targetOrderAmountYuan: undefined as number | undefined,
  reason: '',
  operatorName: ''
})
const partialRefundRules: FormRules = {
  targetRouteId: [{ required: true, message: '请选择目标航线', trigger: 'change' }],
  targetScheduleId: [{ required: true, message: '请选择目标航期', trigger: 'change' }],
  targetCabinId: [{ required: true, message: '请选择目标舱型', trigger: 'change' }],
  targetOrderAmountYuan: [{ required: true, message: '请输入修改后订单金额', trigger: 'blur' }],
  refundAmountYuan: [{ required: true, message: '请输入部分退款金额', trigger: 'blur' }],
  reason: [{ required: true, message: '请输入退款原因', trigger: 'blur' }]
}

const partialRefundText = (...values: unknown[]) =>
  values.map((value) => String(value ?? '').trim()).find((value) => value && value !== '-') || ''
const partialRefundNumber = (value: unknown) => {
  if (value === undefined || value === null || value === '') return undefined
  const result = Number(value)
  return Number.isFinite(result) ? result : undefined
}
const partialRefundPriceYuan = (value: unknown) => centToYuan(value as number | string | null)
const getPartialRefundRows = (data: any) => (Array.isArray(data) ? data : data?.list || [])
const isPartialRefundShelfEnabled = (value: unknown) =>
  value === true || partialRefundShelfStatusValues.has(String(value))
const isPartialRefundPublished = (row: Row) =>
  String(row.publishStatus ?? row.publishState ?? '').toUpperCase() === 'PUBLISHED'
const getPartialRefundRouteLabel = (row: Row) =>
  [partialRefundText(row.routeName, row.name, row.routeNameSnapshot), partialRefundText(row.routeNo, row.routeCode, row.code)]
    .filter(Boolean)
    .join(' / ')
const getPartialRefundScheduleLabel = (row: Row) =>
  [partialRefundText(row.scheduleNo, row.scheduleCode, row.id), row.departureDate, row.returnDate]
    .filter(Boolean)
    .join(' / ')
const getPartialRefundCabinName = (row: Row) =>
  partialRefundText(row.cabinName, row.cabinNameSnapshot, row.cabinTypeNameSnapshot, row.cabinTypeName)
const getPartialRefundCabinNo = (row: Row) =>
  partialRefundText(row.cabinNo, row.cabinCode, row.cabinTypeNo, row.cabinTypeCode, row.cabinTypeId, row.id)
const getPartialRefundCabinLabel = (row: Row) =>
  [getPartialRefundCabinName(row), getPartialRefundCabinNo(row)].filter(Boolean).join(' / ')

const partialRefundPassengerCount = (row?: Row) =>
  Math.max(1, Number(row?.passengerCount || (Array.isArray(row?.passengers) ? row.passengers.length : 0) || 1))
const partialRefundHasTargetProduct = computed(() =>
  Boolean(partialRefundForm.targetCabinId && partialRefundForm.targetOrderAmountYuan !== undefined)
)
const partialRefundTargetOrderAmount = computed(() =>
  partialRefundHasTargetProduct.value ? yuanToCent(partialRefundForm.targetOrderAmountYuan) || 0 : undefined
)
const partialRefundTargetPayableAmount = computed(() => {
  if (partialRefundTargetOrderAmount.value === undefined) return undefined
  return Math.max(partialRefundTargetOrderAmount.value - Number(memberCardDeductionAmount(actionOrder.value) || 0), 0)
})
const partialRefundSuggestedAmount = computed(() => {
  if (partialRefundTargetPayableAmount.value === undefined) return 0
  const originalPayableAmount = Number(orderPaymentAmount(actionOrder.value) || 0)
  const alreadyRefundedAmount = Number(actionOrder.value?.refundAmount || 0)
  const delta = originalPayableAmount - partialRefundTargetPayableAmount.value - alreadyRefundedAmount
  return Math.min(refundableAmount(actionOrder.value), Math.max(delta, 0))
})
const partialRefundTargetOrderAmountText = computed(() =>
  partialRefundTargetOrderAmount.value === undefined ? '-' : formatMoney(partialRefundTargetOrderAmount.value)
)
const partialRefundTargetPayableAmountText = computed(() =>
  partialRefundTargetPayableAmount.value === undefined ? '-' : formatMoney(partialRefundTargetPayableAmount.value)
)
const partialRefundSuggestedAmountText = computed(() =>
  partialRefundHasTargetProduct.value ? formatMoney(partialRefundSuggestedAmount.value) : '-'
)
const calculatePartialRefundTargetOrderAmountYuan = (unitSalePriceYuan?: number) =>
  unitSalePriceYuan === undefined
    ? undefined
    : Number((unitSalePriceYuan * partialRefundPassengerCount(actionOrder.value)).toFixed(2))
const refreshPartialRefundSuggestedAmount = () => {
  partialRefundForm.refundAmountYuan = partialRefundHasTargetProduct.value
    ? centToYuan(partialRefundSuggestedAmount.value)
    : undefined
}

const resetPartialRefundTargetSnapshot = () => {
  Object.assign(partialRefundForm, {
    refundAmountYuan: undefined,
    targetRouteId: undefined,
    targetScheduleId: undefined,
    targetCabinId: undefined,
    targetScheduleCabinId: undefined,
    targetProductUniqueId: '',
    targetProductName: '',
    targetRouteNo: '',
    targetRouteSnapshot: '',
    targetShipNameSnapshot: '',
    targetDeparturePortNameSnapshot: '',
    targetDestinationNameSnapshot: '',
    targetScheduleNo: '',
    targetDepartureDate: undefined,
    targetReturnDate: undefined,
    targetBookingDeadline: '',
    targetServiceConfirmDaysBefore: undefined,
    targetCabinNo: '',
    targetCabinSnapshot: '',
    targetAdultCapacity: undefined,
    targetChildCapacity: undefined,
    targetSalePriceYuan: undefined,
    targetMarketPriceYuan: undefined,
    targetOrderAmountYuan: undefined
  })
}

const clearPartialRefundCabinSnapshot = () => {
  Object.assign(partialRefundForm, {
    refundAmountYuan: undefined,
    targetCabinId: undefined,
    targetScheduleCabinId: undefined,
    targetProductUniqueId: '',
    targetProductName: '',
    targetCabinNo: '',
    targetCabinSnapshot: '',
    targetAdultCapacity: undefined,
    targetChildCapacity: undefined,
    targetSalePriceYuan: undefined,
    targetMarketPriceYuan: undefined,
    targetOrderAmountYuan: undefined
  })
}
const applyPartialRefundRouteSnapshot = (routeRow?: Row) => {
  partialRefundForm.targetRouteNo = partialRefundText(routeRow?.routeNo, routeRow?.routeCode, routeRow?.code)
  partialRefundForm.targetRouteSnapshot = partialRefundText(
    routeRow?.routeName,
    routeRow?.name,
    routeRow?.routeNameSnapshot
  )
  partialRefundForm.targetShipNameSnapshot = partialRefundText(routeRow?.shipName, routeRow?.shipNameSnapshot)
  partialRefundForm.targetDeparturePortNameSnapshot = partialRefundText(
    routeRow?.departurePortName,
    routeRow?.departurePortNameSnapshot,
    routeRow?.departurePort
  )
  partialRefundForm.targetDestinationNameSnapshot = partialRefundText(
    routeRow?.destinationName,
    routeRow?.destinationNameSnapshot,
    routeRow?.destination
  )
}

const applyPartialRefundScheduleSnapshot = (scheduleRow?: Row) => {
  partialRefundForm.targetScheduleNo = partialRefundText(scheduleRow?.scheduleNo, scheduleRow?.scheduleCode)
  partialRefundForm.targetDepartureDate = partialRefundText(scheduleRow?.departureDate) || undefined
  partialRefundForm.targetReturnDate = partialRefundText(scheduleRow?.returnDate) || undefined
  partialRefundForm.targetBookingDeadline = partialRefundText(scheduleRow?.bookingDeadline)
  partialRefundForm.targetServiceConfirmDaysBefore = partialRefundNumber(scheduleRow?.serviceConfirmDaysBefore)
  if (!partialRefundForm.targetRouteSnapshot) {
    partialRefundForm.targetRouteSnapshot = partialRefundText(scheduleRow?.routeName, scheduleRow?.routeNameSnapshot)
  }
  if (!partialRefundForm.targetShipNameSnapshot) {
    partialRefundForm.targetShipNameSnapshot = partialRefundText(scheduleRow?.shipName, scheduleRow?.shipNameSnapshot)
  }
}

const applyPartialRefundCabinSnapshot = (cabinRow?: Row) => {
  if (!cabinRow) return
  if (!partialRefundForm.targetRouteId) partialRefundForm.targetRouteId = cabinRow.routeId
  if (!partialRefundForm.targetScheduleId) partialRefundForm.targetScheduleId = cabinRow.scheduleId
  partialRefundForm.targetScheduleCabinId = cabinRow.id
  partialRefundForm.targetProductUniqueId = partialRefundText(
    cabinRow.productUniqueId,
    `${partialRefundForm.targetRouteId || cabinRow.routeId}_${partialRefundForm.targetScheduleId || cabinRow.scheduleId}_${cabinRow.id}`
  )
  partialRefundForm.targetRouteNo = partialRefundText(
    partialRefundForm.targetRouteNo,
    cabinRow.routeNo,
    cabinRow.routeCode
  )
  partialRefundForm.targetRouteSnapshot = partialRefundText(
    partialRefundForm.targetRouteSnapshot,
    cabinRow.routeName,
    cabinRow.routeNameSnapshot
  )
  partialRefundForm.targetShipNameSnapshot = partialRefundText(
    partialRefundForm.targetShipNameSnapshot,
    cabinRow.shipName,
    cabinRow.shipNameSnapshot
  )
  partialRefundForm.targetScheduleNo = partialRefundText(
    partialRefundForm.targetScheduleNo,
    cabinRow.scheduleNo,
    cabinRow.scheduleCode
  )
  partialRefundForm.targetDepartureDate = partialRefundText(
    partialRefundForm.targetDepartureDate,
    cabinRow.departureDate
  ) || undefined
  partialRefundForm.targetReturnDate = partialRefundText(partialRefundForm.targetReturnDate, cabinRow.returnDate) || undefined
  partialRefundForm.targetBookingDeadline = partialRefundText(
    partialRefundForm.targetBookingDeadline,
    cabinRow.bookingDeadline
  )
  partialRefundForm.targetServiceConfirmDaysBefore =
    partialRefundForm.targetServiceConfirmDaysBefore ?? partialRefundNumber(cabinRow.serviceConfirmDaysBefore)
  partialRefundForm.targetCabinNo = getPartialRefundCabinNo(cabinRow)
  partialRefundForm.targetCabinSnapshot = getPartialRefundCabinName(cabinRow)
  partialRefundForm.targetAdultCapacity = partialRefundNumber(cabinRow.adultCapacity ?? cabinRow.adultCount ?? cabinRow.adults)
  partialRefundForm.targetChildCapacity = partialRefundNumber(cabinRow.childCapacity ?? cabinRow.childCount ?? cabinRow.children)
  partialRefundForm.targetSalePriceYuan = partialRefundPriceYuan(cabinRow.salePrice)
  partialRefundForm.targetMarketPriceYuan = partialRefundPriceYuan(cabinRow.marketPrice)
  partialRefundForm.targetOrderAmountYuan = calculatePartialRefundTargetOrderAmountYuan(partialRefundForm.targetSalePriceYuan)
  partialRefundForm.targetProductName = partialRefundText(
    cabinRow.productName,
    [
      partialRefundForm.targetRouteSnapshot,
      partialRefundForm.targetDepartureDate || partialRefundForm.targetScheduleNo,
      partialRefundForm.targetCabinSnapshot
    ]
      .filter(Boolean)
      .join(' / ')
  )
  refreshPartialRefundSuggestedAmount()
}

const loadPartialRefundRouteOptions = async () => {
  partialRefundRouteLoading.value = true
  try {
    const data = await CruiseRouteApi.getPage({ pageNo: 1, pageSize: 100 })
    partialRefundRouteOptions.value = getPartialRefundRows(data).filter((row: Row) =>
      isPartialRefundShelfEnabled(row.onShelf ?? row.status)
    )
  } finally {
    partialRefundRouteLoading.value = false
  }
}

const loadPartialRefundScheduleOptions = async (routeId: number | string) => {
  partialRefundScheduleLoading.value = true
  try {
    const data = await CruiseScheduleApi.getPage({ pageNo: 1, pageSize: 100, routeId })
    partialRefundScheduleOptions.value = getPartialRefundRows(data).filter((row: Row) =>
      isPartialRefundShelfEnabled(row.onShelf ?? row.status)
    )
  } finally {
    partialRefundScheduleLoading.value = false
  }
}

const loadPartialRefundCabinOptions = async (routeId: number | string, scheduleId: number | string) => {
  partialRefundCabinLoading.value = true
  try {
    const data = await CruiseScheduleCabinApi.getPage({ pageNo: 1, pageSize: 100, routeId, scheduleId })
    partialRefundCabinOptions.value = getPartialRefundRows(data).filter(
      (row: Row) => isPartialRefundPublished(row) && isPartialRefundShelfEnabled(row.onShelf ?? row.status)
    )
  } finally {
    partialRefundCabinLoading.value = false
  }
}

const handlePartialRefundRouteChange = async (routeId?: number | string) => {
  partialRefundForm.targetScheduleId = undefined
  partialRefundScheduleOptions.value = []
  partialRefundCabinOptions.value = []
  clearPartialRefundCabinSnapshot()
  applyPartialRefundRouteSnapshot(partialRefundRouteOptions.value.find((row) => String(row.id) === String(routeId)))
  applyPartialRefundScheduleSnapshot()
  refreshPartialRefundSuggestedAmount()
  if (routeId) await loadPartialRefundScheduleOptions(routeId)
}

const handlePartialRefundScheduleChange = async (scheduleId?: number | string) => {
  partialRefundCabinOptions.value = []
  clearPartialRefundCabinSnapshot()
  applyPartialRefundScheduleSnapshot(
    partialRefundScheduleOptions.value.find((row) => String(row.id) === String(scheduleId))
  )
  refreshPartialRefundSuggestedAmount()
  if (partialRefundForm.targetRouteId && scheduleId) {
    await loadPartialRefundCabinOptions(partialRefundForm.targetRouteId, scheduleId)
  }
}

const handlePartialRefundCabinChange = (cabinId?: number | string) => {
  const cabin = partialRefundCabinOptions.value.find((row) => String(row.id) === String(cabinId))
  if (cabin) {
    applyPartialRefundCabinSnapshot(cabin)
    return
  }
  clearPartialRefundCabinSnapshot()
  refreshPartialRefundSuggestedAmount()
}

const openPartialRefund = async (row: Row | undefined, forceOpen = false) => {
  if (!row?.id) return
  if (!forceOpen && !canApplyPartialRefund(row)) {
    message.warning('当前订单暂无可申请退款金额')
    return
  }
  actionOrder.value = row
  resetPartialRefundTargetSnapshot()
  partialRefundForm.targetRouteId = row.routeId
  partialRefundForm.targetScheduleId = row.scheduleId
  partialRefundForm.targetRouteSnapshot = row.routeNameSnapshot || ''
  partialRefundForm.targetShipNameSnapshot = row.shipNameSnapshot || ''
  partialRefundForm.targetDeparturePortNameSnapshot = row.departurePortNameSnapshot || ''
  partialRefundForm.targetDestinationNameSnapshot = row.destinationNameSnapshot || ''
  partialRefundForm.targetScheduleNo = row.scheduleNo || ''
  partialRefundForm.targetDepartureDate = row.departureDate || undefined
  partialRefundForm.targetReturnDate = row.returnDate || undefined
  partialRefundForm.targetCabinSnapshot = row.cabinNameSnapshot || ''
  partialRefundForm.targetOrderAmountYuan = undefined
  partialRefundForm.refundAmountYuan = undefined
  partialRefundForm.reason = ''
  partialRefundForm.operatorName = ''
  partialRefundVisible.value = true
  nextTick(() => partialRefundFormRef.value?.clearValidate())
  try {
    if (!partialRefundRouteOptions.value.length) await loadPartialRefundRouteOptions()
    if (partialRefundForm.targetRouteId) {
      await loadPartialRefundScheduleOptions(partialRefundForm.targetRouteId)
    }
    if (partialRefundForm.targetRouteId && partialRefundForm.targetScheduleId) {
      await loadPartialRefundCabinOptions(partialRefundForm.targetRouteId, partialRefundForm.targetScheduleId)
    }
  } catch {
    message.warning('发布产品数据加载失败')
  }
}


const submitPartialRefund = async () => {
  await partialRefundFormRef.value?.validate()
  if (!actionOrder.value?.id) return
  const targetOrderAmount = partialRefundTargetOrderAmount.value || 0
  const targetPayableAmount = partialRefundTargetPayableAmount.value || 0
  if (!partialRefundHasTargetProduct.value || targetOrderAmount <= 0) {
    message.warning('请选择已发布产品生成修改后价格')
    return
  }
  const refundAmount = partialRefundSuggestedAmount.value
  partialRefundForm.refundAmountYuan = centToYuan(refundAmount)
  const maxRefundAmount = refundableAmount(actionOrder.value)
  if (refundAmount <= 0) {
    message.warning('所选已发布产品未产生可退款金额')
    return
  }
  if (refundAmount > maxRefundAmount) {
    message.warning('部分退款金额不能超过可退金额')
    return
  }
  actionLoading.value = true
  try {
    const payload = removeEmpty({
      orderId: actionOrder.value.id,
      orderNo: actionOrder.value.orderNo,
      userId: actionOrder.value.userId,
      userName: actionOrder.value.userName,
      refundType: 'PARTIAL',
      refundAmount,
      amount: refundAmount,
      originalRouteId: actionOrder.value.routeId,
      originalScheduleId: actionOrder.value.scheduleId,
      originalScheduleNo: actionOrder.value.scheduleNo,
      originalRouteSnapshot: actionOrder.value.routeNameSnapshot,
      originalShipNameSnapshot: actionOrder.value.shipNameSnapshot,
      originalDeparturePortNameSnapshot: actionOrder.value.departurePortNameSnapshot,
      originalDestinationNameSnapshot: actionOrder.value.destinationNameSnapshot,
      originalDepartureDate: actionOrder.value.departureDate,
      originalReturnDate: actionOrder.value.returnDate,
      originalCabinSnapshot: actionOrder.value.cabinNameSnapshot,
      originalAmount: actionOrder.value.totalAmount,
      originalPayableAmount: orderPaymentAmount(actionOrder.value),
      targetRouteId: partialRefundForm.targetRouteId,
      targetScheduleId: partialRefundForm.targetScheduleId,
      targetScheduleCabinId: partialRefundForm.targetScheduleCabinId || partialRefundForm.targetCabinId,
      targetProductUniqueId: partialRefundForm.targetProductUniqueId,
      targetProductName: partialRefundForm.targetProductName,
      targetRouteNo: partialRefundForm.targetRouteNo,
      targetRouteSnapshot: partialRefundForm.targetRouteSnapshot,
      targetShipNameSnapshot: partialRefundForm.targetShipNameSnapshot,
      targetDeparturePortNameSnapshot: partialRefundForm.targetDeparturePortNameSnapshot,
      targetDestinationNameSnapshot: partialRefundForm.targetDestinationNameSnapshot,
      targetScheduleNo: partialRefundForm.targetScheduleNo,
      targetDepartureDate: partialRefundForm.targetDepartureDate,
      targetReturnDate: partialRefundForm.targetReturnDate,
      targetBookingDeadline: partialRefundForm.targetBookingDeadline,
      targetServiceConfirmDaysBefore: partialRefundForm.targetServiceConfirmDaysBefore,
      targetCabinNo: partialRefundForm.targetCabinNo,
      targetCabinSnapshot: partialRefundForm.targetCabinSnapshot,
      targetAdultCapacity: partialRefundForm.targetAdultCapacity,
      targetChildCapacity: partialRefundForm.targetChildCapacity,
      targetSalePrice: yuanToCent(partialRefundForm.targetSalePriceYuan),
      targetMarketPrice: yuanToCent(partialRefundForm.targetMarketPriceYuan),
      targetOrderAmount,
      targetPayableAmount,
      reason: partialRefundForm.reason,
      operatorName: partialRefundForm.operatorName
    })
    await CruiseRefundApi.create(payload)
    if (usingFallbackOrders.value) {
      updateFallbackOrder(actionOrder.value.id, (row) => {
        row.refundAmount = Number(row.refundAmount || 0) + refundAmount
        row.totalAmount = targetOrderAmount || row.totalAmount
        row.priceAdjustPaidAmount = targetPayableAmount
        row.routeId = partialRefundForm.targetRouteId || row.routeId
        row.scheduleId = partialRefundForm.targetScheduleId || row.scheduleId
        row.scheduleCabinId = partialRefundForm.targetScheduleCabinId || partialRefundForm.targetCabinId || row.scheduleCabinId
        row.productUniqueId = partialRefundForm.targetProductUniqueId || row.productUniqueId
        row.productNameSnapshot = partialRefundForm.targetProductName || row.productNameSnapshot
        row.routeNo = partialRefundForm.targetRouteNo || row.routeNo
        row.routeNameSnapshot = partialRefundForm.targetRouteSnapshot || row.routeNameSnapshot
        row.shipNameSnapshot = partialRefundForm.targetShipNameSnapshot || row.shipNameSnapshot
        row.departurePortNameSnapshot = partialRefundForm.targetDeparturePortNameSnapshot || row.departurePortNameSnapshot
        row.destinationNameSnapshot = partialRefundForm.targetDestinationNameSnapshot || row.destinationNameSnapshot
        row.scheduleNo = partialRefundForm.targetScheduleNo || row.scheduleNo
        row.departureDate = partialRefundForm.targetDepartureDate || row.departureDate
        row.returnDate = partialRefundForm.targetReturnDate || row.returnDate
        row.bookingDeadline = partialRefundForm.targetBookingDeadline || row.bookingDeadline
        row.serviceConfirmDaysBefore = partialRefundForm.targetServiceConfirmDaysBefore ?? row.serviceConfirmDaysBefore
        row.cabinNo = partialRefundForm.targetCabinNo || row.cabinNo
        row.cabinNameSnapshot = partialRefundForm.targetCabinSnapshot || row.cabinNameSnapshot
        row.cabinTypeNameSnapshot = partialRefundForm.targetCabinSnapshot || row.cabinTypeNameSnapshot
        row.serviceRemark = partialRefundForm.reason
        row.lastOperationTime = nowText()
        pushFallbackCommunicationLog(row, {
          contactType: 'SYSTEM',
          contactResult: 'CONNECTED',
          operatorName: partialRefundForm.operatorName || '当前客服',
          content: `已申请部分退款 ${formatMoney(refundAmount)}，依据已发布产品调整为 ${partialRefundForm.targetProductName || '-'}：${partialRefundForm.targetRouteSnapshot} / ${partialRefundForm.targetDepartureDate} / ${partialRefundForm.targetCabinSnapshot}，修改后订单金额 ${formatMoney(targetOrderAmount)}。${partialRefundForm.reason}`
        })
      })
    }
    message.success('部分退款申请已提交')
    partialRefundVisible.value = false
    await refreshAfterAction()
  } finally {
    actionLoading.value = false
  }
}

const cancelVisible = ref(false)
const cancelFormRef = ref<FormInstance>()
const cancelForm = reactive({ operatorName: '', remark: '' })
const cancelRules: FormRules = {
  remark: [{ required: true, message: '请输入取消原因', trigger: 'blur' }]
}

const openCancel = (row: Row | undefined) => {
  if (!row?.id) return
  actionOrder.value = row
  cancelForm.operatorName = ''
  cancelForm.remark = ''
  cancelVisible.value = true
}

const submitCancel = async () => {
  await cancelFormRef.value?.validate()
  if (!actionOrder.value?.id) return
  await message.confirm('确认取消该订单吗？')
  actionLoading.value = true
  try {
    if (usingFallbackOrders.value) {
      updateFallbackOrder(actionOrder.value.id, (row) => {
        const beforeStatus = row.status
        row.status = 'CANCELLED'
        row.remark = cancelForm.remark
        pushFallbackStatusLog(row, beforeStatus, 'CANCELLED', cancelForm.operatorName, cancelForm.remark)
      })
    } else {
      await CruiseOrderApi.cancel(removeEmpty({ orderId: actionOrder.value.id, ...cancelForm }))
    }
    message.success('订单已取消')
    cancelVisible.value = false
    await refreshAfterAction()
  } finally {
    actionLoading.value = false
  }
}

watch(
  () => route.path,
  () => {
    applyOrderRouteDefaults()
    handleQuery()
  }
)

onMounted(() => {
  applyOrderRouteDefaults()
  getList()
})
</script>

<style scoped lang="scss">
.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;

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

.confirm-order-tip {
  margin-bottom: 14px;
  padding: 10px 12px;
  border: 1px solid var(--el-color-success-light-7);
  border-radius: 6px;
  background: var(--el-color-success-light-9);
}

.confirm-order-tip__text {
  margin-bottom: 6px;
  color: var(--el-color-success-dark-2);
  font-weight: 600;
}
.status-shortcuts {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  overflow-x: auto;
}

.status-shortcuts__filters,
.order-match-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.order-match-row {
  width: 100%;
}

.status-shortcuts__label {
  flex: none;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.range-separator {
  display: inline-flex;
  align-items: center;
  padding: 0 6px;
  color: var(--el-text-color-secondary);
}

.money {
  font-weight: 600;
  color: #047857;
}

.diff-money {
  font-weight: 600;
  color: #d97706;
}

.discount-money {
  font-weight: 600;
  color: #2563eb;
}

.section-title {
  margin: 16px 0 10px;
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.detail-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--el-border-color-lighter);

  strong,
  span {
    display: block;
  }

  strong {
    font-size: 18px;
    color: var(--el-text-color-primary);
  }

  span {
    margin-top: 6px;
    color: var(--el-text-color-secondary);
  }
}

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

@media (max-width: 960px) {
  .detail-head {
    display: block;
  }

  .detail-actions {
    justify-content: flex-start;
    margin-top: 12px;
  }
}

@media (max-width: 640px) {
  .page-head {
    display: block;
  }
}
</style>
