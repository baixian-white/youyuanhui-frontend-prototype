const CLIENT_ONLY_FILTER_KEYS = [
  'departureDate',
  'shipId',
  'shipName',
  'departurePortName',
  'cabinTypeId',
  'cabinTypeName',
  'priceMin',
  'priceMax',
];
const SERVER_FILTER_KEYS = ['keyword', 'departurePortId', 'destinationKeyword'];
const PRICE_RANGE_OPTIONS = [
  { label: '不限价格', value: '', priceMin: '', priceMax: '' },
  { label: '3000元以下', value: '0-300000', priceMin: '', priceMax: '300000' },
  { label: '3000-5000元', value: '300000-500000', priceMin: '300000', priceMax: '500000' },
  { label: '5000-8000元', value: '500000-800000', priceMin: '500000', priceMax: '800000' },
  { label: '8000元以上', value: '800000-', priceMin: '800000', priceMax: '' },
];

const toCleanString = (value) => {
  if (value === undefined || value === null) return '';
  return String(value).trim();
};

const includesText = (source, keyword) =>
  !keyword || toCleanString(source).toLowerCase().includes(toCleanString(keyword).toLowerCase());

const toArray = (value) => {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
};

const toCollection = (value) => (Array.isArray(value) ? value : []);

const compact = (values) => values.map(toCleanString).filter((value) => value && value !== '-');

const toFiniteNumber = (value) => {
  const cleaned = toCleanString(value);
  if (!cleaned) return undefined;
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : undefined;
};

const getRouteText = (route = {}) =>
  compact([
    route.routeName,
    route.routeNameSnapshot,
    route.productName,
    route.name,
    route.routeNo,
    route.shipName,
    route.shipNameSnapshot,
    route.departurePort,
    route.departurePortName,
    route.destination,
    route.destinationName,
    route.routeTags,
    ...toArray(route.tags),
  ]).join(' ');

const getRouteDepartureDates = (route = {}) =>
  compact([
    route.departureDate,
    route.scheduleDepartureDate,
    ...toArray(route.departureDates),
    ...toArray(route.sailingDates),
    ...toArray(route.schedules).map((item) => item?.departureDate),
    ...toArray(route.scheduleList).map((item) => item?.departureDate),
    ...toArray(route.availableSchedules).map((item) => item?.departureDate),
  ]);

const getRouteCabins = (route = {}) => {
  const directCabins = [
    ...toCollection(route.cabins),
    ...toCollection(route.cabinList),
    ...toCollection(route.cabinTypes),
    ...toCollection(route.scheduleCabins),
    ...toCollection(route.availableCabinTypes),
  ];
  const scheduleCabins = [
    ...toCollection(route.schedules),
    ...toCollection(route.scheduleList),
    ...toCollection(route.availableSchedules),
  ].flatMap((schedule = {}) => [
    ...toCollection(schedule.cabins),
    ...toCollection(schedule.cabinList),
    ...toCollection(schedule.scheduleCabins),
  ]);
  const routeLevelCabinName = toCleanString(
    route.cabinTypeName || route.cabinNameSnapshot || route.cabinName,
  );
  const routeLevelCabinId = toCleanString(route.cabinTypeId);
  const routeLevelCabins =
    routeLevelCabinName || routeLevelCabinId
      ? [
          {
            cabinTypeId: routeLevelCabinId,
            cabinTypeName: routeLevelCabinName,
            salePrice: route.salePrice || route.minPrice,
          },
        ]
      : [];
  return [...directCabins, ...scheduleCabins, ...routeLevelCabins].filter(Boolean);
};

const getCabinTypeId = (cabin = {}) => {
  if (typeof cabin !== 'object') return '';
  return toCleanString(cabin.cabinTypeId ?? cabin.typeId ?? cabin.cabinType?.id);
};

const getCabinTypeName = (cabin = {}) => {
  if (typeof cabin === 'string') return cabin;
  return toCleanString(
    cabin.cabinTypeName ||
      cabin.cabinNameSnapshot ||
      cabin.cabinName ||
      cabin.typeName ||
      cabin.name ||
      cabin.cabinType?.name,
  );
};

const getCabinPrices = (cabin = {}) => {
  if (!cabin || typeof cabin !== 'object') return [];
  return [cabin.salePrice, cabin.marketPrice, cabin.adultPrice, cabin.minPrice, cabin.price]
    .map(toFiniteNumber)
    .filter((value) => value !== undefined);
};

const getInventoryValue = (item = {}) => {
  if (!item || typeof item !== 'object') return undefined;
  return [
    item.availableCabins,
    item.remainingSeats,
    item.availableInventory,
    item.inventory,
    item.stock,
  ]
    .map(toFiniteNumber)
    .find((value) => value !== undefined);
};

const collectRouteScheduleOptions = (route = {}) => {
  const scheduleItems = [
    ...toCollection(route.schedules),
    ...toCollection(route.scheduleList),
    ...toCollection(route.availableSchedules),
  ].map((schedule = {}) => ({
    ...schedule,
    departureDate: toCleanString(schedule.departureDate || schedule.scheduleDepartureDate),
  }));
  const dateItems = compact([
    route.departureDate,
    route.scheduleDepartureDate,
    ...toArray(route.departureDates),
    ...toArray(route.sailingDates),
  ]).map((departureDate) => ({ departureDate }));

  return [...scheduleItems, ...dateItems]
    .filter((item) => item.departureDate)
    .sort((left, right) => left.departureDate.localeCompare(right.departureDate));
};

const getRoutePrices = (route = {}) =>
  [
    route.minPrice,
    route.salePrice,
    route.marketPrice,
    route.price,
    ...getRouteCabins(route).flatMap(getCabinPrices),
    ...toCollection(route.schedules).map((schedule) => schedule?.minPrice),
    ...toCollection(route.scheduleList).map((schedule) => schedule?.minPrice),
    ...toCollection(route.availableSchedules).map((schedule) => schedule?.minPrice),
  ]
    .map(toFiniteNumber)
    .filter((value) => value !== undefined);

const hasCabinFilter = (filters = {}) => Boolean(filters.cabinTypeId || filters.cabinTypeName);

const hasPriceFilter = (filters = {}) =>
  toFiniteNumber(filters.priceMin) !== undefined || toFiniteNumber(filters.priceMax) !== undefined;

const cabinMatchesFilters = (cabin, filters = {}) => {
  const cabinTypeId = getCabinTypeId(cabin);
  const cabinTypeName = getCabinTypeName(cabin);
  if (filters.cabinTypeId && cabinTypeId !== filters.cabinTypeId) return false;
  if (!filters.cabinTypeId && filters.cabinTypeName && !includesText(cabinTypeName, filters.cabinTypeName)) {
    return false;
  }
  return true;
};

const priceMatchesFilters = (prices = [], filters = {}) => {
  if (!hasPriceFilter(filters)) return true;
  const min = toFiniteNumber(filters.priceMin);
  const max = toFiniteNumber(filters.priceMax);
  return prices.some((price) => {
    if (min !== undefined && price < min) return false;
    if (max !== undefined && price > max) return false;
    return true;
  });
};

const routeMatchesCabinAndPrice = (route = {}, filters = {}) => {
  const cabinFilterActive = hasCabinFilter(filters);
  const priceFilterActive = hasPriceFilter(filters);
  if (!cabinFilterActive && !priceFilterActive) return true;

  const cabins = getRouteCabins(route);
  if (cabinFilterActive) {
    const matchedCabins = cabins.filter((cabin) => cabinMatchesFilters(cabin, filters));
    if (!matchedCabins.length) return false;
    if (!priceFilterActive) return true;

    const matchedCabinPrices = matchedCabins.flatMap(getCabinPrices);
    return priceMatchesFilters(
      matchedCabinPrices.length ? matchedCabinPrices : getRoutePrices(route),
      filters,
    );
  }

  return priceMatchesFilters(getRoutePrices(route), filters);
};

const createOption = ({ label, value, filterKey }) => ({
  label,
  value: toCleanString(value),
  filterKey,
});

const addUniqueOption = (options, seen, option) => {
  if (!option.label || option.label === '-') return;
  const key = `${option.filterKey}:${option.value || option.label}`;
  if (seen.has(key)) return;
  seen.add(key);
  options.push(option);
};

export function normalizeRouteFilters(filters = {}) {
  const normalized = {};
  [
    'keyword',
    'departureDate',
    'shipId',
    'shipName',
    'departurePortId',
    'departurePortName',
    'destinationKeyword',
    'cabinTypeId',
    'cabinTypeName',
    'priceMin',
    'priceMax',
    'pageNo',
    'pageSize',
  ].forEach((key) => {
    const value = toCleanString(filters[key]);
    if (value) normalized[key] = value;
  });
  return normalized;
}

export function buildRouteFilterQuery(filters = {}) {
  const normalized = normalizeRouteFilters(filters);
  return Object.entries(normalized)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
}

export function hasClientOnlyRouteFilters(filters = {}) {
  const normalized = normalizeRouteFilters(filters);
  return CLIENT_ONLY_FILTER_KEYS.some((key) => Boolean(normalized[key]));
}

export function buildRoutePageRequestParams(filters = {}) {
  const normalized = normalizeRouteFilters(filters);
  const params = {
    pageNo: normalized.pageNo || 1,
    pageSize: normalized.pageSize || (hasClientOnlyRouteFilters(normalized) ? 100 : 20),
  };

  SERVER_FILTER_KEYS.forEach((key) => {
    if (normalized[key]) params[key] = normalized[key];
  });

  return params;
}

export function getRouteAvailabilitySummary(route = {}, filters = {}) {
  const normalized = normalizeRouteFilters(filters);
  const scheduleOptions = collectRouteScheduleOptions(route);
  const selectedSchedule =
    (normalized.departureDate &&
      scheduleOptions.find((schedule) => schedule.departureDate === normalized.departureDate)) ||
    scheduleOptions[0] ||
    {};
  const nearestDate = selectedSchedule.departureDate || '日期待定';
  const remainingSeats = getInventoryValue(selectedSchedule) ?? getInventoryValue(route);
  const isSoldOut = remainingSeats === 0;
  const availabilityText =
    remainingSeats === undefined ? '余位待确认' : isSoldOut ? '已售罄' : `余位 ${remainingSeats}`;

  return {
    nearestDate,
    remainingSeats,
    availabilityText,
    isSoldOut,
  };
}

export function filterRoutesForClient(routes = [], filters = {}) {
  const normalized = normalizeRouteFilters(filters);
  const keyword = normalized.keyword;

  return toArray(routes).filter((route) => {
    const routeText = getRouteText(route);
    const destinationText = compact([route.destination, route.destinationName]).join(' ');
    const departurePortText = compact([route.departurePort, route.departurePortName]).join(' ');
    const shipText = compact([route.shipName, route.shipNameSnapshot]).join(' ');

    if (keyword && !includesText(routeText, keyword)) return false;
    if (
      normalized.departurePortId &&
      toCleanString(route.departurePortId) !== normalized.departurePortId
    ) {
      return false;
    }
    if (
      !normalized.departurePortId &&
      normalized.departurePortName &&
      !includesText(departurePortText, normalized.departurePortName)
    ) {
      return false;
    }
    if (normalized.destinationKeyword && !includesText(destinationText, normalized.destinationKeyword)) {
      return false;
    }
    if (!routeMatchesCabinAndPrice(route, normalized)) return false;
    if (normalized.shipId && toCleanString(route.shipId) !== normalized.shipId) return false;
    if (!normalized.shipId && normalized.shipName && !includesText(shipText, normalized.shipName)) {
      return false;
    }
    if (
      normalized.departureDate &&
      !getRouteDepartureDates(route).includes(normalized.departureDate)
    ) {
      return false;
    }

    return true;
  });
}

export function deriveRouteFilterOptions(routes = []) {
  const ships = [createOption({ label: '不限邮轮', value: '', filterKey: 'shipId' })];
  const ports = [createOption({ label: '不限港口', value: '', filterKey: 'departurePortId' })];
  const destinations = [
    createOption({ label: '不限目的地', value: '', filterKey: 'destinationKeyword' }),
  ];
  const cabinTypes = [createOption({ label: '不限舱型', value: '', filterKey: 'cabinTypeId' })];
  const seenShips = new Set();
  const seenPorts = new Set();
  const seenDestinations = new Set();
  const seenCabinTypes = new Set();

  toArray(routes).forEach((route) => {
    const shipName = toCleanString(route.shipName || route.shipNameSnapshot);
    const shipId = toCleanString(route.shipId);
    addUniqueOption(
      ships,
      seenShips,
      createOption({
        label: shipName,
        value: shipId || shipName,
        filterKey: shipId ? 'shipId' : 'shipName',
      }),
    );

    const portName = toCleanString(route.departurePort || route.departurePortName);
    const portId = toCleanString(route.departurePortId);
    addUniqueOption(
      ports,
      seenPorts,
      createOption({
        label: portName,
        value: portId || portName,
        filterKey: portId ? 'departurePortId' : 'departurePortName',
      }),
    );

    const destinationName = toCleanString(route.destination || route.destinationName);
    addUniqueOption(
      destinations,
      seenDestinations,
      createOption({
        label: destinationName,
        value: destinationName,
        filterKey: 'destinationKeyword',
      }),
    );

    getRouteCabins(route).forEach((cabin) => {
      const cabinTypeName = getCabinTypeName(cabin);
      const cabinTypeId = getCabinTypeId(cabin);
      addUniqueOption(
        cabinTypes,
        seenCabinTypes,
        createOption({
          label: cabinTypeName,
          value: cabinTypeId || cabinTypeName,
          filterKey: cabinTypeId ? 'cabinTypeId' : 'cabinTypeName',
        }),
      );
    });
  });

  return { ships, ports, destinations, cabinTypes, priceRanges: PRICE_RANGE_OPTIONS };
}
