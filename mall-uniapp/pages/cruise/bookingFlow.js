const toNumber = (value, fallback = 0) => {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : fallback;
};

export function formatFen(value = 0) {
  return toNumber(value).toLocaleString('zh-CN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function getInventory(item = {}) {
  return toNumber(
    item.availableInventory ?? item.availableCabins ?? item.remainingSeats ?? item.inventory,
  );
}

export function buildDateOptions(schedules = []) {
  return schedules.map((item) => {
    const availableInventory = getInventory(item);
    return {
      id: item.id,
      scheduleCode: item.scheduleCode || item.scheduleNo,
      departureDate: item.departureDate,
      returnDate: item.returnDate,
      minPrice: toNumber(item.minPrice ?? item.salePrice ?? item.marketPrice),
      availableInventory,
      disabled: availableInventory <= 0,
    };
  });
}

function buildDifferenceText(price, standardPrice) {
  if (!Number.isFinite(toNumber(standardPrice, Infinity))) return '待确认差价';
  const diff = toNumber(price) - toNumber(standardPrice);
  if (!diff) return '标准舱价';
  if (diff > 0) return `较标准舱 +¥${formatFen(diff / 100)}`;
  return `较标准舱 -¥${formatFen(Math.abs(diff) / 100)}`;
}

export function buildCabinOptions(cabins = [], scheduleId) {
  const matchedCabins = cabins.filter(
    (item) => !scheduleId || String(item.scheduleId) === String(scheduleId),
  );
  const activePrices = matchedCabins
    .filter((item) => getInventory(item) > 0)
    .map((item) => toNumber(item.salePrice));
  const standardPrice = activePrices.length
    ? Math.min(...activePrices)
    : Math.min(...matchedCabins.map((item) => toNumber(item.salePrice, Infinity)));

  return matchedCabins.map((item) => {
    const availableInventory = getInventory(item);
    const salePrice = toNumber(item.salePrice);
    const adultCapacity = toNumber(item.adultCapacity ?? item.adultCount ?? item.adults, 0);
    const childCapacity = toNumber(item.childCapacity ?? item.childCount ?? item.children, 0);
    const capacity = toNumber(item.capacity || item.maxOccupancy, adultCapacity + childCapacity || 2);
    const cabinName = item.cabinTypeName || item.cabinNameSnapshot || item.cabinName || item.name;
    return {
      ...item,
      cabinTypeName: cabinName,
      imageUrl: item.cabinImageUrl || item.imageUrl || item.coverImageUrl,
      description: item.cabinDescription || item.description || item.introduction,
      adultCapacity,
      childCapacity,
      salePrice,
      availableInventory,
      disabled: availableInventory <= 0,
      differenceText: buildDifferenceText(salePrice, standardPrice),
      capacity,
    };
  });
}

export function validateBookingDraft({
  schedule,
  cabin,
  selectedPassengers = [],
  contact = {},
} = {}) {
  const errors = [];
  if (!schedule) {
    errors.push('请选择出发日期');
  } else if (getInventory(schedule) <= 0) {
    errors.push('该出发日期已无余位');
  }
  if (!cabin) {
    errors.push('请选择舱型');
  } else if (getInventory(cabin) <= 0) {
    errors.push('该舱型已无余位');
  }
  if (!selectedPassengers.length) errors.push('请选择登船人');
  if (!String(contact.contactName || '').trim()) errors.push('请填写联系人姓名');
  if (!String(contact.mobile || '').trim()) errors.push('请填写联系人手机号');
  return errors;
}

export function buildTentativeOrder({
  route = {},
  schedule = {},
  cabin = {},
  selectedPassengers = [],
  contact = {},
  remark = '',
  orderNoSeed,
} = {}) {
  const seed = orderNoSeed || String(Date.now());
  const totalAmount = toNumber(cabin.salePrice) * selectedPassengers.length;
  return {
    id: 501,
    orderNo: `CR${seed}`,
    priceDiffOrderNo: `PD${seed}`,
    status: 'TENTATIVE',
    statusText: '暂定成功',
    nextStatusText: '等待客服确认',
    orderTypeText: '航线订单',
    priceDiffStatusText: '客服确认后如有差价再通知支付',
    routeName: route.routeName || route.routeNameSnapshot || route.productName,
    shipName: route.shipName || route.shipNameSnapshot,
    departureDate: schedule.departureDate,
    returnDate: schedule.returnDate,
    cabinTypeName: cabin.cabinTypeName || cabin.cabinNameSnapshot || cabin.cabinName,
    passengerCount: selectedPassengers.length,
    passengerNames: selectedPassengers.map((item) => item.name).filter(Boolean),
    contactName: contact.contactName,
    mobile: contact.mobile,
    totalAmount,
    priceDiffAmount: 0,
    remark,
    customerServiceTip: '客服将在 2 小时内确认舱位、价格和登船材料。',
  };
}

export function isManualPassengerReady(passenger = {}) {
  return Boolean(
    String(passenger.name || '').trim() &&
      String(passenger.phone || '').trim() &&
      String(passenger.certificateNo || '').trim(),
  );
}

export function getSelectedPassengers(passengers = [], selectedPassengerIds = [], draftPassenger) {
  const selectedIds = selectedPassengerIds.map((id) => String(id));
  const selected = passengers.filter((item) => selectedIds.includes(String(item.id)));
  if (isManualPassengerReady(draftPassenger)) {
    selected.push({
      ...draftPassenger,
      id: draftPassenger.id || 'manual-current',
    });
  }
  return selected;
}
