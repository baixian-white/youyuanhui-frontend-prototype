<template>
  <ContentWrap>
    <div class="page-head">
      <div>
        <h2>{{ pageTitle }}</h2>
        <p>{{ pageSubtitle }}</p>
      </div>
      <el-tag effect="plain" :type="pageBadgeType">{{ pageBadge }}</el-tag>
    </div>
    <div class="metrics">
      <div v-for="item in metricItems" :key="item.label" class="metric">
        <span class="metric-icon" :class="item.className"><Icon :icon="item.icon" /></span>
        <span>
          <b>{{ item.value }}</b>
          <em>{{ item.label }}</em>
        </span>
      </div>
    </div>
    <div class="workflow-grid">
      <div v-for="step in visibleWorkflowSteps" :key="step.key" class="workflow-card">
        <span class="workflow-icon" :class="step.className"><Icon :icon="step.icon" /></span>
        <div>
          <strong>{{ step.title }}</strong>
          <p>{{ step.copy }}</p>
        </div>
      </div>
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
      <el-form-item label="订单类型" prop="orderType">
        <el-select
          v-model="queryParams.orderType"
          clearable
          placeholder="全部类型"
          class="!w-180px"
        >
          <el-option label="邮轮订单" value="CRUISE_ORDER" />
          <el-option label="会员订单" value="MEMBER_ORDER" disabled />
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
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" clearable placeholder="全部状态" class="!w-180px">
          <el-option
            v-for="item in orderStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="确认阶段" prop="servicePhase">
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
      <el-form-item label="下单时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          type="daterange"
          value-format="YYYY-MM-DD HH:mm:ss"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          class="!w-300px"
        />
      </el-form-item>
      <el-form-item label="代理商" prop="agentId">
        <el-input-number
          v-model="queryParams.agentId"
          :min="1"
          controls-position="right"
          class="!w-150px"
        />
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
    <el-table v-loading="loading" :data="list" border stripe empty-text="暂无订单">
      <el-table-column label="订单号" prop="orderNo" fixed min-width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">{{
            row.orderNo || '-'
          }}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="用户ID" prop="userId" align="center" width="100" />
      <el-table-column
        label="航线"
        prop="routeNameSnapshot"
        min-width="220"
        show-overflow-tooltip
      />
      <el-table-column label="邮轮" prop="shipNameSnapshot" min-width="130" show-overflow-tooltip />
      <el-table-column label="出发日期" prop="departureDate" width="120">
        <template #default="{ row }">{{ formatDate(row.departureDate, 'YYYY-MM-DD') }}</template>
      </el-table-column>
      <el-table-column
        label="舱型"
        prop="cabinNameSnapshot"
        min-width="150"
        show-overflow-tooltip
      />
      <el-table-column label="人数" prop="passengerCount" align="center" width="80" />
      <el-table-column label="订单金额" prop="totalAmount" align="right" width="120">
        <template #default="{ row }"
          ><span class="money">{{ formatMoney(row.totalAmount) }}</span></template
        >
      </el-table-column>
      <el-table-column label="已支付" prop="paidAmount" align="right" width="120">
        <template #default="{ row }">{{ formatMoney(row.paidAmount) }}</template>
      </el-table-column>
      <el-table-column label="差价" prop="priceAdjustAmount" align="right" width="110">
        <template #default="{ row }"
          ><span class="diff-money">{{ formatMoney(row.priceAdjustAmount) }}</span></template
        >
      </el-table-column>
      <el-table-column label="确认提醒" min-width="150">
        <template #default="{ row }">
          <el-tag :type="isInConfirmWindow(row) ? 'warning' : 'info'" effect="plain">
            {{ serviceReminderText(row) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" prop="status" align="center" width="130">
        <template #default="{ row }">
          <el-tag :type="statusMeta(row.status, orderStatusMeta).type">{{
            statusMeta(row.status, orderStatusMeta).label
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" :width="orderOperationColumnWidth">
        <template #default="{ row }">
          <el-button
            v-if="hasOrderTableAction('detail')"
            link
            type="primary"
            @click="openDetail(row)"
            v-hasPermi="['cruise:order:query']"
            >详情</el-button
          >
          <el-button
            v-if="hasOrderTableAction('confirm')"
            link
            type="success"
            @click="openConfirm(row, false)"
            v-hasPermi="['cruise:order:confirm']"
            >确认订单</el-button
          >
          <el-button
            v-if="hasOrderTableAction('priceDiff')"
            link
            type="warning"
            @click="openConfirm(row, true)"
            v-hasPermi="['cruise:order:confirm']"
            >录入差价</el-button
          >
          <el-button
            v-if="hasOrderTableAction('change')"
            link
            type="primary"
            @click="openChange(row)"
            v-hasPermi="['cruise:order:change']"
            >发起改期</el-button
          >
          <el-button
            v-if="hasOrderTableAction('noDiff')"
            link
            type="warning"
            @click="openNoDiff(row)"
            v-hasPermi="['cruise:order:confirm']"
            >不补差价处理</el-button
          >
          <el-button
            v-if="hasOrderTableAction('boarding')"
            link
            type="success"
            @click="openBoarding(row)"
            v-hasPermi="['cruise:order:confirm']"
            >出发登船</el-button
          >
          <el-button
            v-if="hasOrderTableAction('log')"
            link
            type="primary"
            @click="openLog(row)"
            v-hasPermi="['cruise:order:confirm']"
            >客服备注</el-button
          >
          <el-button
            v-if="hasOrderTableAction('cancel')"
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
          <span
            >{{ currentDetail?.routeNameSnapshot || '-' }} /
            {{ currentDetail?.cabinNameSnapshot || '-' }}</span
          >
        </div>
        <div class="detail-actions">
          <el-button
            v-if="hasOrderDetailAction('confirm')"
            type="success"
            plain
            @click="openConfirm(currentDetail, false)"
            v-hasPermi="['cruise:order:confirm']"
          >
            <Icon icon="ep:check" class="mr-5px" />确认订单
          </el-button>
          <el-button
            v-if="hasOrderDetailAction('priceDiff')"
            type="warning"
            plain
            @click="openConfirm(currentDetail, true)"
            v-hasPermi="['cruise:order:confirm']"
          >
            <Icon icon="ep:money" class="mr-5px" />录入差价
          </el-button>
          <el-button
            v-if="hasOrderDetailAction('change')"
            type="primary"
            plain
            @click="openChange(currentDetail)"
            v-hasPermi="['cruise:order:change']"
          >
            <Icon icon="ep:calendar" class="mr-5px" />发起改期
          </el-button>
          <el-button
            v-if="hasOrderDetailAction('boarding')"
            type="success"
            plain
            @click="openBoarding(currentDetail)"
            v-hasPermi="['cruise:order:confirm']"
          >
            <Icon icon="ep:ship" class="mr-5px" />登船通知
          </el-button>
          <el-button
            v-if="hasOrderDetailAction('log')"
            plain
            @click="openLog(currentDetail)"
            v-hasPermi="['cruise:order:confirm']"
          >
            <Icon icon="ep:chat-dot-round" class="mr-5px" />客服备注
          </el-button>
          <el-button
            v-if="hasOrderDetailAction('cancel')"
            type="danger"
            plain
            @click="openCancel(currentDetail)"
            v-hasPermi="['cruise:order:cancel']"
          >
            <Icon icon="ep:close" class="mr-5px" />取消订单
          </el-button>
        </div>
      </div>

      <el-alert
        class="mt-14px"
        title="状态操作会自动记录操作日志，并按后端通知能力推送确认、改期、差价或取消结果。"
        type="info"
        show-icon
        :closable="false"
      >
        <template #default
          >操作自动记录，操作同步更新订单状态，后续状态流转和通知推送以后台接口处理结果为准。</template
        >
      </el-alert>

      <h3 class="section-title">订单信息</h3>
      <el-descriptions :column="3" border class="mt-16px">
        <el-descriptions-item label="状态">
          <el-tag :type="statusMeta(currentDetail?.status, orderStatusMeta).type">
            {{ statusMeta(currentDetail?.status, orderStatusMeta).label }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="用户ID">{{
          currentDetail?.userId || '-'
        }}</el-descriptions-item>
        <el-descriptions-item label="出发日期">{{
          formatDate(currentDetail?.departureDate, 'YYYY-MM-DD')
        }}</el-descriptions-item>
        <el-descriptions-item label="返程日期">{{
          formatDate(currentDetail?.returnDate, 'YYYY-MM-DD')
        }}</el-descriptions-item>
        <el-descriptions-item label="出发港">{{
          currentDetail?.departurePortNameSnapshot || '-'
        }}</el-descriptions-item>
        <el-descriptions-item label="目的地">{{
          currentDetail?.destinationNameSnapshot || '-'
        }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">{{
          formatMoney(currentDetail?.totalAmount)
        }}</el-descriptions-item>
        <el-descriptions-item label="已支付">{{
          formatMoney(currentDetail?.paidAmount)
        }}</el-descriptions-item>
        <el-descriptions-item label="已退款">{{
          formatMoney(currentDetail?.refundAmount)
        }}</el-descriptions-item>
        <el-descriptions-item label="差价金额">{{
          formatMoney(currentDetail?.priceAdjustAmount)
        }}</el-descriptions-item>
        <el-descriptions-item label="确认时间">{{
          formatDate(currentDetail?.serviceConfirmTime)
        }}</el-descriptions-item>
        <el-descriptions-item label="提醒窗口">{{
          serviceReminderText(currentDetail)
        }}</el-descriptions-item>
        <el-descriptions-item label="集合地点">{{
          boardingInfo(currentDetail).boardingPlace || '-'
        }}</el-descriptions-item>
        <el-descriptions-item label="集合时间">{{
          boardingInfo(currentDetail).boardingTime || '-'
        }}</el-descriptions-item>
        <el-descriptions-item label="所需证件">{{
          formatDocuments(boardingInfo(currentDetail).requiredDocuments)
        }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ currentDetail?.remark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-tabs v-model="detailTab" class="mt-18px">
        <el-tab-pane label="登船人" name="passengers">
          <el-table :data="currentDetail?.passengers || []" border stripe empty-text="暂无登船人">
            <el-table-column label="姓名" prop="nameSnapshot" min-width="120" />
            <el-table-column label="英文名" prop="englishNameSnapshot" min-width="140" />
            <el-table-column label="证件类型" prop="certificateTypeSnapshot" min-width="120" />
            <el-table-column label="证件号" prop="certificateNoSnapshot" min-width="180" />
            <el-table-column label="手机号" prop="phoneSnapshot" min-width="130" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="支付记录" name="payments">
          <el-table :data="currentDetail?.payments || []" border stripe empty-text="暂无支付记录">
            <el-table-column label="支付单号" prop="paymentNo" min-width="180" />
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
            <el-table-column label="渠道" prop="payChannel" min-width="120" />
            <el-table-column label="支付时间" prop="paidTime" min-width="170">
              <template #default="{ row }">{{ formatDate(row.paidTime) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="差价记录" name="priceAdjust">
          <el-table
            :data="currentDetail?.priceAdjustOrders || []"
            border
            stripe
            empty-text="暂无差价记录"
          >
            <el-table-column label="差价单号" prop="adjustNo" min-width="180" />
            <el-table-column label="金额" prop="amount" align="right" width="120">
              <template #default="{ row }">{{ formatMoney(row.amount) }}</template>
            </el-table-column>
            <el-table-column label="状态" prop="status" align="center" width="120">
              <template #default="{ row }">
                <el-tag :type="statusMeta(row.status, priceStatusMeta).type">{{
                  statusMeta(row.status, priceStatusMeta).label
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="原因" prop="reason" min-width="220" show-overflow-tooltip />
            <el-table-column label="截止时间" prop="expireTime" min-width="170">
              <template #default="{ row }">{{ formatDate(row.expireTime) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="改期申请" name="changes">
          <el-table
            :data="currentDetail?.changeRequests || []"
            border
            stripe
            empty-text="暂无改期申请"
          >
            <el-table-column label="申请单号" prop="requestNo" min-width="180" />
            <el-table-column label="类型" prop="changeType" min-width="110" />
            <el-table-column label="目标航期" prop="targetScheduleId" width="110" />
            <el-table-column label="目标舱型" prop="targetCabinTypeId" width="110" />
            <el-table-column label="状态" prop="status" align="center" width="120">
              <template #default="{ row }">
                <el-tag :type="statusMeta(row.status, changeStatusMeta).type">{{
                  statusMeta(row.status, changeStatusMeta).label
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="原因" prop="reason" min-width="220" show-overflow-tooltip />
            <el-table-column label="操作" align="center" width="90" fixed="right">
              <template #default="{ row }"
                ><el-button link type="primary" @click="openChange(currentDetail, row)"
                  >处理</el-button
                ></template
              >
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
            <el-table-column label="结果" prop="contactResult" min-width="120" />
            <el-table-column label="内容" prop="content" min-width="260" show-overflow-tooltip />
            <el-table-column label="操作人" prop="operatorName" min-width="120" />
            <el-table-column label="联系时间" prop="contactedTime" min-width="170">
              <template #default="{ row }">{{ formatDate(row.contactedTime) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="登船信息" name="boarding">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="出发登船状态">
              {{
                currentDetail?.boardingStatus ||
                statusMeta(currentDetail?.status, orderStatusMeta).label
              }}
            </el-descriptions-item>
            <el-descriptions-item label="集合地点">{{
              boardingInfo(currentDetail).boardingPlace || '-'
            }}</el-descriptions-item>
            <el-descriptions-item label="集合时间">{{
              boardingInfo(currentDetail).boardingTime || '-'
            }}</el-descriptions-item>
            <el-descriptions-item label="所需证件">{{
              formatDocuments(boardingInfo(currentDetail).requiredDocuments)
            }}</el-descriptions-item>
            <el-descriptions-item label="推送内容">{{
              boardingInfo(currentDetail).noticeContent || '-'
            }}</el-descriptions-item>
          </el-descriptions>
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
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </div>
  </el-drawer>

  <el-dialog
    v-model="confirmVisible"
    :title="confirmForm.hasPriceDiff ? '录入差价' : '确认订单'"
    width="680px"
  >
    <el-form ref="confirmFormRef" :model="confirmForm" :rules="confirmRules" label-width="128px">
      <el-form-item label="确认结果" prop="confirmResult">
        <el-radio-group v-model="confirmForm.confirmResult">
          <el-radio-button label="TRAVEL_AS_PLANNED">如期出行</el-radio-button>
          <el-radio-button label="NOT_TRAVELING">不出行</el-radio-button>
          <el-radio-button label="UNREACHABLE">未联系到</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="确认类型" prop="confirmType">
        <el-select v-model="confirmForm.confirmType" class="!w-full">
          <el-option label="无差价确认" value="NORMAL" />
          <el-option label="创建差价单" value="PRICE_DIFF" />
        </el-select>
      </el-form-item>
      <el-alert
        v-if="confirmForm.confirmResult === 'NOT_TRAVELING'"
        title="不出行订单可继续选择更换日期/航线，系统重新计算价格后生成改期订单。"
        type="warning"
        class="mb-14px"
        show-icon
        :closable="false"
      />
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
      <el-form-item label="客服确认记录" prop="result">
        <el-input v-model="confirmForm.result" />
      </el-form-item>
      <el-form-item label="下次跟进" prop="followUpTime">
        <el-date-picker
          v-model="confirmForm.followUpTime"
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

  <el-dialog v-model="changeVisible" title="发起改期 / 生成改期订单" width="700px">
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
      <el-form-item label="目标出发日期" prop="targetDepartureDate">
        <el-date-picker
          v-model="changeForm.targetDepartureDate"
          type="date"
          value-format="YYYY-MM-DD"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="目标航线" prop="targetRouteSnapshot">
        <el-input v-model="changeForm.targetRouteSnapshot" placeholder="更换后的日期/航线" />
      </el-form-item>
      <el-form-item label="目标舱型" prop="targetCabinSnapshot">
        <el-input v-model="changeForm.targetCabinSnapshot" placeholder="更换后的舱型" />
      </el-form-item>
      <el-form-item label="调整后金额" prop="afterAmountYuan">
        <el-input-number
          v-model="changeForm.afterAmountYuan"
          :min="0"
          :precision="2"
          :step="100"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="生成改期订单" prop="generateChangeOrder">
        <el-switch
          v-model="changeForm.generateChangeOrder"
          active-text="生成"
          inactive-text="仅记录"
        />
      </el-form-item>
      <el-form-item label="操作人ID" prop="operatorUserId">
        <el-input-number v-model="changeForm.operatorUserId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="changeForm.remark" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="changeVisible = false">取消</el-button>
      <el-button type="primary" :loading="actionLoading" @click="submitChange">提交</el-button>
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
      <el-button @click="noDiffVisible = false">取消</el-button>
      <el-button type="warning" :loading="actionLoading" @click="submitNoDiff">提交处理</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="boardingVisible" title="出发登船信息" width="640px">
    <el-form ref="boardingFormRef" :model="boardingForm" :rules="boardingRules" label-width="128px">
      <el-form-item label="集合地点" prop="boardingPlace">
        <el-input
          v-model="boardingForm.boardingPlace"
          placeholder="如：上海吴淞口国际邮轮港 2 号门"
        />
      </el-form-item>
      <el-form-item label="集合时间" prop="boardingTime">
        <el-date-picker
          v-model="boardingForm.boardingTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="所需证件" prop="requiredDocuments">
        <el-input
          v-model="boardingForm.requiredDocuments"
          placeholder="身份证、护照、订单确认短信"
        />
      </el-form-item>
      <el-form-item label="登船通知" prop="noticeContent">
        <el-input v-model="boardingForm.noticeContent" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="boardingVisible = false">取消</el-button>
      <el-button type="primary" :loading="actionLoading" @click="submitBoarding"
        >推送登船信息</el-button
      >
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
          <el-option label="未接通" value="NO_ANSWER" />
          <el-option label="已确认" value="CONFIRMED" />
          <el-option label="需跟进" value="FOLLOW_UP" />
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
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { FormInstance, FormRules } from 'element-plus'
import { CruiseOrderApi } from '@/api/cruise'

defineOptions({ name: 'CruiseOrderConfirm' })

type TagType = 'primary' | 'success' | 'warning' | 'danger' | 'info'
type StatusMeta = { label: string; type: TagType }
type Row = Record<string, any>

const message = useMessage()
const route = useRoute()
type OrderPageMode = 'list' | 'detail' | 'statusOperation' | 'priceDiff' | 'travelConfirm'
type OrderActionKey =
  | 'detail'
  | 'confirm'
  | 'priceDiff'
  | 'change'
  | 'noDiff'
  | 'boarding'
  | 'log'
  | 'cancel'
type WorkflowStepKey = 'reminder' | 'confirm' | 'change' | 'priceDiff' | 'noDiff' | 'boarding'
type OrderBusinessModeConfig = {
  title: string
  subtitle: string
  badge: string
  badgeType: TagType
  businessScope: string
  defaultQuery: { status?: number; servicePhase?: string }
  workflowStepKeys: WorkflowStepKey[]
  tableActions: OrderActionKey[]
  detailActions: OrderActionKey[]
}

const orderBusinessModeConfig: Record<OrderPageMode, OrderBusinessModeConfig> = {
  list: {
    title: '订单管理',
    subtitle:
      '查看全部订单，支持按类型、状态、下单时间、代理商、航线多维度筛选；列表只保留查看入口，具体处理进入详情或专项任务页。',
    badge: '订单列表',
    badgeType: 'primary',
    businessScope: '全量检索',
    defaultQuery: { status: undefined, servicePhase: undefined },
    workflowStepKeys: ['reminder', 'confirm', 'change', 'priceDiff', 'noDiff', 'boarding'],
    tableActions: ['detail'],
    detailActions: ['confirm', 'priceDiff', 'change', 'boarding', 'log', 'cancel']
  },
  detail: {
    title: '订单详情',
    subtitle:
      '查看完整订单信息、支付记录、差价记录、登船人、客服备注和状态日志，并在详情中承接后续操作。',
    badge: '订单详情',
    badgeType: 'primary',
    businessScope: '详情处理',
    defaultQuery: { status: undefined, servicePhase: undefined },
    workflowStepKeys: ['confirm', 'change', 'priceDiff', 'noDiff', 'boarding'],
    tableActions: ['detail'],
    detailActions: ['confirm', 'priceDiff', 'change', 'boarding', 'log', 'cancel']
  },
  statusOperation: {
    title: '状态操作',
    subtitle:
      '聚焦客服确认、改期、取消和登船通知等状态流转任务；差价相关动作统一进入差价管理处理。',
    badge: '状态流转',
    badgeType: 'primary',
    businessScope: '状态流转',
    defaultQuery: { status: undefined, servicePhase: 'WAIT_CONFIRM' },
    workflowStepKeys: ['reminder', 'confirm', 'change', 'boarding'],
    tableActions: ['detail', 'confirm', 'change', 'boarding', 'cancel'],
    detailActions: ['confirm', 'change', 'boarding', 'log', 'cancel']
  },
  priceDiff: {
    title: '差价管理',
    subtitle: '聚焦差价录入、补差通知和不补差价处理；订单确认和登船通知不在此页面重复出现。',
    badge: '差价处理',
    badgeType: 'warning',
    businessScope: '差价处理',
    defaultQuery: { status: 50, servicePhase: 'PRICE_DIFF' },
    workflowStepKeys: ['priceDiff', 'noDiff'],
    tableActions: ['detail', 'priceDiff', 'noDiff'],
    detailActions: ['priceDiff', 'noDiff', 'log', 'cancel']
  },
  travelConfirm: {
    title: '出行确认列表',
    subtitle: '展示出发前15日待确认订单列表，客服只处理出行确认、改期跟进和沟通记录。',
    badge: '前端演示数据',
    badgeType: 'warning',
    businessScope: '出行确认',
    defaultQuery: { status: undefined, servicePhase: 'WAIT_CONFIRM' },
    workflowStepKeys: ['reminder', 'confirm', 'change'],
    tableActions: ['detail', 'confirm', 'change', 'log'],
    detailActions: ['confirm', 'change', 'log', 'cancel']
  }
}

const orderPageMode = computed<OrderPageMode>(() => {
  const path = String(route.path)
  if (path.includes('/customer-service/travel-confirm')) return 'travelConfirm'
  if (path.includes('/order/detail')) return 'detail'
  if (path.includes('/order/status')) return 'statusOperation'
  if (path.includes('/order/price-diff')) return 'priceDiff'
  return 'list'
})

const isTravelConfirmPage = computed(() => orderPageMode.value === 'travelConfirm')
const isOrderStatusPage = computed(() => orderPageMode.value === 'statusOperation')
const isOrderPriceDiffPage = computed(() => orderPageMode.value === 'priceDiff')
const isOrderDetailRoute = computed(() => orderPageMode.value === 'detail')
const currentOrderBusiness = computed(() => {
  if (isTravelConfirmPage.value) return orderBusinessModeConfig.travelConfirm
  if (isOrderStatusPage.value) return orderBusinessModeConfig.statusOperation
  if (isOrderPriceDiffPage.value) return orderBusinessModeConfig.priceDiff
  if (isOrderDetailRoute.value) return orderBusinessModeConfig.detail
  return orderBusinessModeConfig.list
})
const pageTitle = computed(() => currentOrderBusiness.value.title)
const pageSubtitle = computed(() => currentOrderBusiness.value.subtitle)
const pageBadge = computed(() => currentOrderBusiness.value.badge)
const pageBadgeType = computed(() => currentOrderBusiness.value.badgeType)
const hasOrderTableAction = (action: OrderActionKey) =>
  currentOrderBusiness.value.tableActions.includes(action)
const hasOrderDetailAction = (action: OrderActionKey) =>
  currentOrderBusiness.value.detailActions.includes(action)
const orderOperationColumnWidth = computed(() =>
  Math.min(430, Math.max(110, currentOrderBusiness.value.tableActions.length * 72 + 28))
)

const orderStatusOptions = [
  { label: '待客服确认', value: 10 },
  { label: '等待确认', value: 20 },
  { label: '用户申请变更', value: 30 },
  { label: '变更处理中', value: 40 },
  { label: '待补差支付', value: 50 },
  { label: '已确认', value: 60 },
  { label: '出行中', value: 70 },
  { label: '已完成', value: 80 },
  { label: '已取消', value: 90 },
  { label: '退款中', value: 100 },
  { label: '已退款', value: 110 }
]

const orderStatusMeta: Record<string, StatusMeta> = {
  10: { label: '待客服确认', type: 'info' },
  20: { label: '等待确认', type: 'primary' },
  30: { label: '用户申请变更', type: 'warning' },
  40: { label: '变更处理中', type: 'warning' },
  50: { label: '待补差支付', type: 'danger' },
  60: { label: '已确认', type: 'success' },
  70: { label: '出行中', type: 'primary' },
  80: { label: '已完成', type: 'success' },
  90: { label: '已取消', type: 'info' },
  100: { label: '退款中', type: 'warning' },
  110: { label: '已退款', type: 'success' }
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

const workflowSteps: Array<{
  key: WorkflowStepKey
  title: string
  copy: string
  icon: string
  className: string
}> = [
  {
    key: 'reminder',
    title: '出发前15日提醒',
    copy: '自动筛选暂定成功订单进入待客服确认列表',
    icon: 'ep:alarm-clock',
    className: 'orange'
  },
  {
    key: 'confirm',
    title: '客服确认记录',
    copy: '电话联系后记录如期出行、不出行或未联系到',
    icon: 'ep:phone',
    className: 'blue'
  },
  {
    key: 'change',
    title: '更换日期/航线',
    copy: '不出行时协助改期并重新计算价格',
    icon: 'ep:calendar',
    className: 'green'
  },
  {
    key: 'priceDiff',
    title: '舱型差价确认',
    copy: '录入差价金额，生成差价订单并通知用户',
    icon: 'ep:money',
    className: 'red'
  },
  {
    key: 'noDiff',
    title: '不补差价处理',
    copy: '超时关闭、手动降级或取消订单并通知用户',
    icon: 'ep:warning',
    className: 'orange'
  },
  {
    key: 'boarding',
    title: '出发登船状态',
    copy: '推送集合地点、集合时间和所需证件',
    icon: 'ep:ship',
    className: 'blue'
  }
]

const visibleWorkflowSteps = computed(() =>
  workflowSteps.filter((step) => currentOrderBusiness.value.workflowStepKeys.includes(step.key))
)

const statusMeta = (status: unknown, map: Record<string, StatusMeta>): StatusMeta => {
  if (status === undefined || status === null || status === '') return { label: '-', type: 'info' }
  return map[String(status)] || { label: String(status), type: 'info' }
}

const formatMoney = (value?: number | string | null) => {
  if (value === undefined || value === null || value === '') return '-'
  const amount = Number(value)
  if (Number.isNaN(amount)) return '-'
  return `¥${(amount / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const formatDate = (value?: string | number | Date | null, pattern = 'YYYY-MM-DD HH:mm') => {
  if (!value) return '-'
  const date = dayjs(value)
  return date.isValid() ? date.format(pattern) : '-'
}

const boardingInfo = (row?: Row) => row?.boardingInfo || row?.boardingNotice || {}

const formatDocuments = (value?: string | string[] | null) => {
  if (Array.isArray(value)) return value.filter(Boolean).join('、') || '-'
  return value || '-'
}

const serviceReminderText = (row?: Row) => {
  if (!row?.departureDate) return Number(row?.status) === 10 ? '待客服确认列表' : '-'
  const departure = dayjs(row.departureDate)
  if (!departure.isValid()) return Number(row?.status) === 10 ? '待客服确认列表' : '-'
  const days = departure.startOf('day').diff(dayjs().startOf('day'), 'day')
  if (days >= 0 && days <= 15) return `出发前${days}日提醒`
  if (Number(row.status) === 10) return '待客服确认列表'
  return days > 15 ? `距出发${days}日` : '已过出发日'
}

const isInConfirmWindow = (row?: Row) => {
  if (!row?.departureDate) return Number(row?.status) === 10
  const departure = dayjs(row.departureDate)
  if (!departure.isValid()) return Number(row?.status) === 10
  const days = departure.startOf('day').diff(dayjs().startOf('day'), 'day')
  return days >= 0 && days <= 15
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
  orderType: 'CRUISE_ORDER',
  orderNo: undefined as string | undefined,
  userId: undefined as number | undefined,
  status: undefined as number | undefined,
  createTime: [] as string[],
  servicePhase: undefined as string | undefined,
  agentId: undefined as number | undefined,
  routeId: undefined as number | undefined,
  scheduleId: undefined as number | undefined
})

const orderPageDefaultQuery = computed(() => {
  return currentOrderBusiness.value.defaultQuery
})

const applyOrderRouteDefaults = () => {
  queryParams.status = orderPageDefaultQuery.value.status
  queryParams.servicePhase = orderPageDefaultQuery.value.servicePhase
}

const orderConfirmFallbackRows: Row[] = [
  {
    id: 9501,
    orderNo: 'CO202607070021',
    userId: 81001,
    userName: '陈若琳',
    mobile: '138****5621',
    routeId: 101,
    scheduleId: 201,
    agentId: 301,
    agentName: '华东渠道 A',
    routeNameSnapshot: '上海出发日本五晚六日',
    shipNameSnapshot: '海洋星辰号',
    departurePortNameSnapshot: '上海吴淞口',
    destinationNameSnapshot: '福冈 / 长崎',
    departureDate: '2026-07-18',
    returnDate: '2026-07-23',
    cabinNameSnapshot: '海景阳台双人舱',
    passengerCount: 2,
    totalAmount: 1059800,
    paidAmount: 1059800,
    refundAmount: 0,
    priceAdjustAmount: 0,
    status: 10,
    createTime: '2026-07-07 09:18:11',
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
        amount: 1059800,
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
        contactResult: 'FOLLOW_UP',
        operatorName: '客服小周',
        content: '已提醒用户补充同行人证件信息。',
        createTime: '2026-07-07 10:10:00'
      }
    ],
    boardingInfo: {
      boardingPlace: '上海吴淞口国际邮轮港 2 号门',
      boardingTime: '2026-07-18 11:00:00',
      requiredDocuments: ['身份证', '护照', '订单确认短信']
    },
    statusLogs: [
      {
        id: 1,
        beforeStatus: 20,
        afterStatus: 10,
        operatorName: '系统定时触发',
        remark: '进入出发前15日待确认订单列表'
      }
    ]
  },
  {
    id: 9502,
    orderNo: 'CO202607050079',
    userId: 81002,
    userName: '林嘉明',
    mobile: '139****8472',
    routeId: 102,
    scheduleId: 202,
    agentId: 0,
    agentName: '直营',
    routeNameSnapshot: '天津出发韩国济州四晚五日',
    shipNameSnapshot: '渤海梦想号',
    departurePortNameSnapshot: '天津国际邮轮母港',
    destinationNameSnapshot: '济州',
    departureDate: '2026-07-20',
    returnDate: '2026-07-24',
    cabinNameSnapshot: '内舱双人房',
    passengerCount: 3,
    totalAmount: 809700,
    paidAmount: 809700,
    refundAmount: 0,
    priceAdjustAmount: 12000,
    status: 50,
    createTime: '2026-07-05 14:22:30',
    serviceConfirmTime: '2026-07-07 11:02:00',
    serviceRemark: '儿童年龄信息待确认，已生成差价订单。',
    remark: '差价录入后待用户支付',
    passengers: [
      {
        id: 3,
        name: '林嘉明',
        mobile: '139****8472',
        certificateNo: 'P G22334455',
        ageType: '成人'
      },
      {
        id: 4,
        name: '林一诺',
        mobile: '139****8472',
        certificateNo: 'P G99887766',
        ageType: '儿童'
      }
    ],
    payments: [
      {
        id: 2,
        payNo: 'PAY202607050011',
        amount: 809700,
        status: 30,
        payTime: '2026-07-05 14:29:12'
      }
    ],
    priceAdjustOrders: [
      {
        id: 1,
        adjustNo: 'PD202607070001',
        amount: 12000,
        status: 10,
        expireTime: '2026-07-08 20:00:00'
      }
    ],
    changeRequests: [],
    communicationLogs: [
      {
        id: 2,
        contactType: 'WECHAT',
        contactResult: 'FOLLOW_UP',
        operatorName: '客服小林',
        content: '已说明儿童补差原因，等待用户确认。',
        createTime: '2026-07-07 11:02:00'
      }
    ],
    boardingInfo: {},
    statusLogs: [
      {
        id: 2,
        beforeStatus: 10,
        afterStatus: 50,
        operatorName: '客服小林',
        remark: '差价录入，待用户补差支付'
      }
    ]
  },
  {
    id: 9503,
    orderNo: 'CO202607030112',
    userId: 81003,
    userName: '王诗涵',
    mobile: '137****7309',
    routeId: 101,
    scheduleId: 203,
    agentId: 302,
    agentName: '亲子旅行社',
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
    status: 60,
    createTime: '2026-07-03 11:04:56',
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
        contactResult: 'CONFIRMED',
        operatorName: '客服小陈',
        content: '用户确认如期出行，后续等待登船通知。',
        createTime: '2026-07-07 15:22:00'
      }
    ],
    boardingInfo: {
      boardingPlace: '上海吴淞口国际邮轮港 1 号门',
      boardingTime: '2026-09-03 10:30:00',
      requiredDocuments: ['身份证', '护照']
    },
    statusLogs: [
      {
        id: 3,
        beforeStatus: 10,
        afterStatus: 60,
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
  if (servicePhase === 'PRICE_DIFF') {
    return Number(row.status) === 50 || Number(row.priceAdjustAmount || 0) > 0
  }
  if (servicePhase === 'WAIT_CONFIRM') {
    return [10, 20, 30, 40].includes(Number(row.status))
  }
  if (servicePhase === 'CHANGE_ROUTE') {
    return (row.changeRequests || []).some((item: Row) => [10, 20].includes(Number(item.status)))
  }
  if (servicePhase === 'BOARDING') {
    return Number(row.status) >= 60 && Number(row.status) < 90
  }
  return true
}

const loadFallbackOrders = () => {
  usingFallbackOrders.value = true
  const params = buildQueryParams()
  const rows = orderConfirmFallbackRows.filter((row) => {
    const inOrderNo = !params.orderNo || String(row.orderNo).includes(String(params.orderNo))
    const inUserId = !params.userId || Number(row.userId) === Number(params.userId)
    const inStatus = !params.status || Number(row.status) === Number(params.status)
    const inAgent = !params.agentId || Number(row.agentId) === Number(params.agentId)
    const inRoute = !params.routeId || Number(row.routeId) === Number(params.routeId)
    const inSchedule = !params.scheduleId || Number(row.scheduleId) === Number(params.scheduleId)
    const inServicePhase = matchesServicePhase(row, params.servicePhase)
    return inOrderNo && inUserId && inStatus && inAgent && inRoute && inSchedule && inServicePhase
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

const metricItems = computed(() => [
  { label: '当前页订单', value: `${list.value.length} 单`, icon: 'ep:tickets', className: 'blue' },
  {
    label: '待客服处理',
    value: `${list.value.filter((row) => [10, 20, 30, 40].includes(Number(row.status))).length} 单`,
    icon: 'ep:service',
    className: 'orange'
  },
  {
    label: '待补差',
    value: `${list.value.filter((row) => Number(row.status) === 50).length} 单`,
    icon: 'ep:money',
    className: 'red'
  },
  {
    label: '当前页金额',
    value: formatMoney(list.value.reduce((sum, row) => sum + Number(row.totalAmount || 0), 0)),
    icon: 'ep:data-line',
    className: 'green'
  }
])

const buildQueryParams = () => {
  const params: Row = {
    pageNo: queryParams.pageNo,
    pageSize: queryParams.pageSize,
    orderType: queryParams.orderType,
    orderNo: queryParams.orderNo,
    userId: queryParams.userId,
    status: queryParams.status,
    servicePhase: queryParams.servicePhase,
    agentId: queryParams.agentId,
    routeId: queryParams.routeId,
    scheduleId: queryParams.scheduleId
  }
  if (queryParams.createTime?.length === 2) params.createTime = queryParams.createTime
  return removeEmpty(params)
}

const getList = async () => {
  loading.value = true
  try {
    const data = await CruiseOrderApi.getPage(buildQueryParams() as any)
    usingFallbackOrders.value = false
    list.value = data?.list || []
    total.value = Number(data?.total || 0)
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

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  queryParams.pageNo = 1
  queryParams.pageSize = 10
  queryParams.orderType = 'CRUISE_ORDER'
  queryParams.createTime = []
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
  detailTab.value = 'passengers'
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

const confirmVisible = ref(false)
const confirmFormRef = ref<FormInstance>()
const confirmForm = reactive({
  confirmType: 'NORMAL',
  confirmResult: 'TRAVEL_AS_PLANNED',
  hasPriceDiff: false,
  priceDiffAmountYuan: undefined as number | undefined,
  priceDiffExpireTime: undefined as string | undefined,
  result: '',
  followUpTime: undefined as string | undefined,
  operatorName: '',
  remark: ''
})
const confirmRules = computed<FormRules>(() => ({
  confirmType: [{ required: true, message: '请选择确认类型', trigger: 'change' }],
  confirmResult: [{ required: true, message: '请选择确认结果', trigger: 'change' }],
  result: [{ required: true, message: '请输入确认结果', trigger: 'blur' }],
  priceDiffAmountYuan: confirmForm.hasPriceDiff
    ? [{ required: true, message: '请输入差价金额', trigger: 'blur' }]
    : []
}))

const openConfirm = (row: Row | undefined, hasPriceDiff: boolean) => {
  if (!row?.id) return
  actionOrder.value = row
  confirmForm.confirmType = hasPriceDiff ? 'PRICE_DIFF' : 'NORMAL'
  confirmForm.confirmResult = 'TRAVEL_AS_PLANNED'
  confirmForm.hasPriceDiff = hasPriceDiff
  confirmForm.priceDiffAmountYuan = undefined
  confirmForm.priceDiffExpireTime = undefined
  confirmForm.result = hasPriceDiff ? '生成差价订单并通知用户' : '用户确认如期出行，订单信息已确认'
  confirmForm.followUpTime = undefined
  confirmForm.operatorName = ''
  confirmForm.remark = ''
  confirmVisible.value = true
  nextTick(() => confirmFormRef.value?.clearValidate())
}

const submitConfirm = async () => {
  await confirmFormRef.value?.validate()
  if (!actionOrder.value?.id) return
  actionLoading.value = true
  try {
    if (usingFallbackOrders.value) {
      updateFallbackOrder(actionOrder.value.id, (row) => {
        const beforeStatus = row.status
        const nextStatus =
          confirmForm.confirmResult === 'NOT_TRAVELING'
            ? 30
            : confirmForm.hasPriceDiff
              ? 50
              : confirmForm.confirmResult === 'UNREACHABLE'
                ? 10
                : 60
        row.status = nextStatus
        row.serviceConfirmTime = nowText()
        row.serviceRemark = confirmForm.result
        if (confirmForm.hasPriceDiff) {
          row.priceAdjustAmount = yuanToCent(confirmForm.priceDiffAmountYuan) || 0
          row.priceAdjustOrders = [
            ...(row.priceAdjustOrders || []),
            {
              id: Date.now(),
              adjustNo: `PD${Date.now()}`,
              amount: row.priceAdjustAmount,
              status: 10,
              expireTime: confirmForm.priceDiffExpireTime
            }
          ]
        }
        pushFallbackCommunicationLog(row, {
          contactType: 'PHONE',
          contactResult: confirmForm.confirmResult === 'UNREACHABLE' ? 'NO_ANSWER' : 'CONFIRMED',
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
          followUpTime: confirmForm.followUpTime,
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
  targetDepartureDate: undefined as string | undefined,
  targetRouteSnapshot: '',
  targetCabinSnapshot: '',
  generateChangeOrder: true,
  afterAmountYuan: undefined as number | undefined,
  operatorUserId: undefined as number | undefined,
  remark: ''
})
const changeRules: FormRules = {
  changeRequestId: [{ required: true, message: '请选择变更申请', trigger: 'change' }],
  targetRouteSnapshot: [{ required: true, message: '请输入目标航线', trigger: 'blur' }]
}

const openChange = async (row: Row | undefined, request?: Row) => {
  if (!row?.id) return
  actionOrder.value = row
  const detail = row.changeRequests ? row : await fetchDetail(row)
  const candidate =
    request ||
    (detail?.changeRequests || []).find((item: Row) => [10, 20].includes(Number(item.status))) ||
    (detail?.changeRequests || [])[0]
  if (!candidate) {
    message.warning('当前订单暂无可处理的变更申请')
    return
  }
  changeForm.changeRequestId = candidate.id
  changeForm.targetDepartureDate =
    candidate.targetDepartureDate || formatDate(detail?.departureDate, 'YYYY-MM-DD')
  changeForm.targetRouteSnapshot = candidate.targetRouteSnapshot || detail?.routeNameSnapshot || ''
  changeForm.targetCabinSnapshot = candidate.targetCabinSnapshot || detail?.cabinNameSnapshot || ''
  changeForm.generateChangeOrder = true
  changeForm.afterAmountYuan =
    typeof detail?.totalAmount === 'number'
      ? Number((detail.totalAmount / 100).toFixed(2))
      : undefined
  changeForm.operatorUserId = undefined
  changeForm.remark = candidate.reason || ''
  changeVisible.value = true
  nextTick(() => changeFormRef.value?.clearValidate())
}

const submitChange = async () => {
  await changeFormRef.value?.validate()
  actionLoading.value = true
  try {
    if (usingFallbackOrders.value && actionOrder.value?.id) {
      updateFallbackOrder(actionOrder.value.id, (row) => {
        const beforeStatus = row.status
        row.status = 40
        row.departureDate = changeForm.targetDepartureDate || row.departureDate
        row.routeNameSnapshot = changeForm.targetRouteSnapshot || row.routeNameSnapshot
        row.cabinNameSnapshot = changeForm.targetCabinSnapshot || row.cabinNameSnapshot
        row.totalAmount = yuanToCent(changeForm.afterAmountYuan) || row.totalAmount
        row.changeRequests = (row.changeRequests || []).map((item: Row) =>
          Number(item.id) === Number(changeForm.changeRequestId)
            ? {
                ...item,
                status: 30,
                targetDepartureDate: changeForm.targetDepartureDate,
                targetRouteSnapshot: changeForm.targetRouteSnapshot,
                targetCabinSnapshot: changeForm.targetCabinSnapshot
              }
            : item
        )
        pushFallbackStatusLog(
          row,
          beforeStatus,
          40,
          String(changeForm.operatorUserId || '当前客服'),
          '生成改期订单'
        )
      })
    } else {
      await CruiseOrderApi.handleChange(
        removeEmpty({
          changeRequestId: changeForm.changeRequestId,
          targetDepartureDate: changeForm.targetDepartureDate,
          targetRouteSnapshot: changeForm.targetRouteSnapshot,
          targetCabinSnapshot: changeForm.targetCabinSnapshot,
          generateChangeOrder: changeForm.generateChangeOrder,
          afterRouteSnapshot: changeForm.targetRouteSnapshot,
          afterAmount: yuanToCent(changeForm.afterAmountYuan),
          operatorUserId: changeForm.operatorUserId,
          remark: changeForm.remark
        })
      )
    }
    message.success('变更处理已提交')
    changeVisible.value = false
    await refreshAfterAction()
  } finally {
    actionLoading.value = false
  }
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
        const nextStatus = noDiffForm.noDiffAction === 'CANCEL_ORDER' ? 90 : 60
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
  boardingPlace: '',
  boardingTime: undefined as string | undefined,
  requiredDocuments: '',
  noticeContent: ''
})
const boardingRules: FormRules = {
  boardingPlace: [{ required: true, message: '请输入集合地点', trigger: 'blur' }],
  boardingTime: [{ required: true, message: '请选择集合时间', trigger: 'change' }],
  requiredDocuments: [{ required: true, message: '请输入所需证件', trigger: 'blur' }]
}

const openBoarding = (row: Row | undefined) => {
  if (!row?.id) return
  actionOrder.value = row
  const info = boardingInfo(row)
  boardingForm.boardingPlace = info.boardingPlace || row.departurePortNameSnapshot || ''
  boardingForm.boardingTime = info.boardingTime
  boardingForm.requiredDocuments = formatDocuments(
    info.requiredDocuments === '-' ? '' : info.requiredDocuments
  )
  boardingForm.noticeContent =
    info.noticeContent || '订单已进入出发登船状态，请按集合地点、集合时间携带所需证件办理登船。'
  boardingVisible.value = true
  nextTick(() => boardingFormRef.value?.clearValidate())
}

const submitBoarding = async () => {
  await boardingFormRef.value?.validate()
  if (!actionOrder.value?.id) return
  actionLoading.value = true
  try {
    if (usingFallbackOrders.value) {
      updateFallbackOrder(actionOrder.value.id, (row) => {
        const beforeStatus = row.status
        row.status = 70
        row.boardingInfo = { ...boardingForm }
        pushFallbackStatusLog(row, beforeStatus, 70, '当前客服', '出发登船信息已推送')
      })
    } else {
      await CruiseOrderApi.publishBoardingNotice(
        removeEmpty({
          orderId: actionOrder.value.id,
          ...boardingForm
        })
      )
    }
    message.success('出发登船信息已推送')
    boardingVisible.value = false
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
        row.status = 90
        row.remark = cancelForm.remark
        pushFallbackStatusLog(row, beforeStatus, 90, cancelForm.operatorName, cancelForm.remark)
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

.metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.workflow-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;
}

.workflow-card {
  display: flex;
  gap: 12px;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background: linear-gradient(180deg, var(--el-fill-color-blank), var(--el-fill-color-light));

  strong {
    display: block;
    color: var(--el-text-color-primary);
    font-weight: 600;
  }

  p {
    margin: 6px 0 0;
    color: var(--el-text-color-secondary);
    line-height: 1.45;
  }
}

.workflow-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 6px;

  &.blue {
    color: #2563eb;
    background: #eff6ff;
  }
  &.orange {
    color: #d97706;
    background: #fff7ed;
  }
  &.red {
    color: #dc2626;
    background: #fef2f2;
  }
  &.green {
    color: #059669;
    background: #ecfdf5;
  }
}

.metric {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background: var(--el-fill-color-blank);

  b,
  em {
    display: block;
    font-style: normal;
  }

  b {
    font-size: 18px;
    color: var(--el-text-color-primary);
  }

  em {
    margin-top: 4px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }
}

.metric-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 6px;

  &.blue {
    color: #2563eb;
    background: #eff6ff;
  }
  &.orange {
    color: #d97706;
    background: #fff7ed;
  }
  &.red {
    color: #dc2626;
    background: #fef2f2;
  }
  &.green {
    color: #059669;
    background: #ecfdf5;
  }
}

.money {
  font-weight: 600;
  color: #047857;
}

.diff-money {
  font-weight: 600;
  color: #d97706;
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
  .metrics,
  .workflow-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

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

  .metrics {
    grid-template-columns: 1fr;
  }

  .workflow-grid {
    grid-template-columns: 1fr;
  }
}
</style>
