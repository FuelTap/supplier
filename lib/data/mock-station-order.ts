export const deliveryStatuses = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Ready For Delivery" },
  { value: "in-transit", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const;

export type DeliveryStatus = (typeof deliveryStatuses)[number]["value"];
export type DeliveryPerson = { id: string; name: string; phone: string };
export type RoutePoint = [latitude: number, longitude: number];

export const mockDeliveryPeople: DeliveryPerson[] = [
  { id: "william", name: "William Lancaster", phone: "+2347000000000" },
  { id: "emem", name: "Emem Ibong", phone: "+2347010000000" },
  { id: "julian", name: "Julian Doe", phone: "+2347010000001" },
  { id: "emeka", name: "Emeka Okafor", phone: "+2347010000002" },
  { id: "adebisi", name: "Adebisi Paulson", phone: "+2347010000003" },
  { id: "nwafor", name: "Nwafor Eze", phone: "+2347010000004" },
];

const mockRoute: RoutePoint[] = [
  [6.4294, 3.4290],
  [6.4301, 3.4273],
  [6.4317, 3.4258],
  [6.4339, 3.4277],
  [6.4352, 3.4271],
  [6.4357, 3.4247],
  [6.4366, 3.4229],
  [6.4359, 3.4213],
  [6.4342, 3.4195],
];

export function getMockStationOrder(id: string, requestedStatus: string | string[] | undefined) {
  const status = deliveryStatuses.find((option) => option.value === requestedStatus)?.value ?? "confirmed";

  return {
    id,
    status,
    deliveryPerson: status === "pending" || status === "cancelled" ? null : mockDeliveryPeople[0],
    estimatedTime: "08:50 AM",
    estimatedDuration: "1–2 hours",
    supplier: "Oando, Orchid Road",
    deliveryType: "One-time",
    fuel: { name: "Diesel", quantity: 20, unit: "L", pricePerUnit: 1150, amountPaid: 23000 },
    recipient: {
      name: "Ada Dennis",
      phone: "+234 812 3456 790",
      address: "5B Ikoyi Road, Lekki Phase One",
      type: "For Self",
    },
    progress: {
      placed: "24 Oct · 07:03 PM",
      pickedUp: "25 Oct · 08:00 AM",
      inTransit: "25 Oct · 08:02 AM",
      delivered: "25 Oct · 08:50 AM",
    },
    route: mockRoute,
  };
}

export type StationOrderDetails = ReturnType<typeof getMockStationOrder>;
