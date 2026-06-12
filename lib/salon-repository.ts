import { getSupabaseServerClient } from "./supabase-server";
import { salon, type Service, type Staff } from "./salon-data";

export type BookingStatus = "confirmed" | "cancelled";

export type AssistantConversation = {
  id: string;
  customerId: string | null;
  customerPhone: string;
  channel: string;
  state: string;
  draftData: Record<string, unknown>;
};

export type BookingRecord = {
  id: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  staffId: string;
  staffName: string;
  startsAt: string;
  endsAt: string;
  status: BookingStatus;
};

type CustomerRecord = {
  id: string;
  phone: string;
  name?: string | null;
  email?: string | null;
};

const localCustomers = new Map<string, CustomerRecord>();
const localConversations = new Map<string, AssistantConversation>();
const localBookings: BookingRecord[] = [];
const localMessages: Array<{ conversationId: string; role: string; content: string }> = [];
const localHandoffs: Array<{ conversationId: string; customerPhone: string; customerName?: string; reason: string; status: string }> = [];

function localId(prefix: string, index: number) {
  return `${prefix}-${String(index).padStart(4, "0")}`;
}

export async function getActiveServices(): Promise<Service[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return salon.services;

  const { data, error } = await supabase
    .from("services")
    .select("id,name,category,price_from,duration_minutes,skills")
    .eq("active", true)
    .order("sort_order", { ascending: true });

  if (error || !data?.length) return salon.services;

  return data.map((service) => ({
    id: service.id,
    name: service.name,
    category: service.category,
    price: service.price_from,
    duration: service.duration_minutes,
    skills: service.skills || []
  }));
}

export async function getActiveStaff(): Promise<Staff[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return salon.staff;

  const { data, error } = await supabase
    .from("staff")
    .select("id,name,role,skills,off_days")
    .eq("active", true)
    .order("name", { ascending: true });

  if (error || !data?.length) return salon.staff;

  return data.map((member) => ({
    id: member.id,
    name: member.name,
    role: member.role,
    skills: member.skills || [],
    offDays: member.off_days || []
  }));
}

export async function getSalonInfo() {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return {
      name: salon.name,
      address: salon.address,
      phone: salon.phone,
      email: salon.email,
      openHour: salon.openHour,
      closeHour: salon.closeHour,
      slotStepMinutes: salon.slotStepMinutes,
      policies: "Appointments are confirmed after slot selection. Please arrive 10 minutes early.",
      offers: "Ask the salon team about current hair spa and bridal consultation packages."
    };
  }

  const { data, error } = await supabase.from("salon_info").select("key,value");
  if (error || !data?.length) return getSalonInfoFallback();

  const info = Object.fromEntries(data.map((item) => [item.key, item.value]));
  return {
    name: info.name || salon.name,
    address: info.address || salon.address,
    phone: info.phone || salon.phone,
    email: info.email || salon.email,
    openHour: Number(info.open_hour || salon.openHour),
    closeHour: Number(info.close_hour || salon.closeHour),
    slotStepMinutes: Number(info.slot_step_minutes || salon.slotStepMinutes),
    policies: info.policies || "Appointments are confirmed after slot selection. Please arrive 10 minutes early.",
    offers: info.offers || "Ask the salon team about current packages."
  };
}

function getSalonInfoFallback() {
  return {
    name: salon.name,
    address: salon.address,
    phone: salon.phone,
    email: salon.email,
    openHour: salon.openHour,
    closeHour: salon.closeHour,
    slotStepMinutes: salon.slotStepMinutes,
    policies: "Appointments are confirmed after slot selection. Please arrive 10 minutes early.",
    offers: "Ask the salon team about current hair spa and bridal consultation packages."
  };
}

export async function upsertCustomer(phone: string, name?: string, email?: string) {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    if (!localCustomers.has(phone)) localCustomers.set(phone, { id: localId("CUST", localCustomers.size + 1), phone });
    return localCustomers.get(phone)!;
  }

  const { data: existing } = await supabase.from("customers").select("id,phone").eq("phone", phone).maybeSingle();
  if (existing) {
    if (name || email) {
      await supabase.from("customers").update({ name: name || null, email: email || null }).eq("id", existing.id);
    }
    return existing as CustomerRecord;
  }

  const { data, error } = await supabase
    .from("customers")
    .insert({ phone, name: name || null, email: email || null })
    .select("id,phone")
    .single();

  if (error) throw new Error(`Could not create customer: ${error.message}`);
  return data as CustomerRecord;
}

export async function getOrCreateConversation(phone: string, channel = "website") {
  const customer = await upsertCustomer(phone);
  const supabase = getSupabaseServerClient();
  const localKey = `${channel}:${phone}`;

  if (!supabase) {
    if (!localConversations.has(localKey)) {
      localConversations.set(localKey, {
        id: localId("CONV", localConversations.size + 1),
        customerId: customer.id,
        customerPhone: phone,
        channel,
        state: "idle",
        draftData: {}
      });
    }
    return localConversations.get(localKey)!;
  }

  const { data: existing } = await supabase
    .from("assistant_conversations")
    .select("id,customer_id,customer_phone,channel,state,draft_data")
    .eq("customer_phone", phone)
    .eq("channel", channel)
    .maybeSingle();

  if (existing) return normalizeConversation(existing);

  const { data, error } = await supabase
    .from("assistant_conversations")
    .insert({ customer_id: customer.id, customer_phone: phone, channel, state: "idle", draft_data: {} })
    .select("id,customer_id,customer_phone,channel,state,draft_data")
    .single();

  if (error) throw new Error(`Could not create conversation: ${error.message}`);
  return normalizeConversation(data);
}

export async function updateConversation(conversation: AssistantConversation) {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    localConversations.set(`${conversation.channel}:${conversation.customerPhone}`, conversation);
    return;
  }

  await supabase
    .from("assistant_conversations")
    .update({ state: conversation.state, draft_data: conversation.draftData })
    .eq("id", conversation.id);
}

export async function saveAssistantMessage(conversationId: string, role: "customer" | "assistant" | "system", content: string) {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    localMessages.push({ conversationId, role, content });
    return;
  }

  await supabase.from("assistant_messages").insert({ conversation_id: conversationId, role, content });
}

export async function getConfirmedBookingsForDay(date: Date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return localBookings.filter((booking) => booking.status === "confirmed" && booking.startsAt >= start.toISOString() && booking.startsAt < end.toISOString());
  }

  const { data, error } = await supabase
    .from("bookings")
    .select("id,starts_at,ends_at,status,customer:customers(phone),service:services(id,name),staff:staff(id,name)")
    .eq("status", "confirmed")
    .gte("starts_at", start.toISOString())
    .lt("starts_at", end.toISOString());

  if (error || !data) return [];

  return data.map((booking: any) => ({
    id: booking.id,
    customerPhone: booking.customer?.phone || "",
    serviceId: booking.service?.id || "",
    serviceName: booking.service?.name || "",
    staffId: booking.staff?.id || "",
    staffName: booking.staff?.name || "",
    startsAt: booking.starts_at,
    endsAt: booking.ends_at,
    status: booking.status
  })) satisfies BookingRecord[];
}

export async function createBooking(input: {
  phone: string;
  service: Service;
  staff: Staff;
  startsAt: Date;
  endsAt: Date;
  customerName?: string;
  customerEmail?: string;
  notes?: string;
}) {
  const supabase = getSupabaseServerClient();
  const customer = await upsertCustomer(input.phone, input.customerName, input.customerEmail);

  if (!supabase) {
    const booking: BookingRecord = {
      id: localId("BK", localBookings.length + 1),
      customerPhone: input.phone,
      serviceId: input.service.id,
      serviceName: input.service.name,
      staffId: input.staff.id,
      staffName: input.staff.name,
      startsAt: input.startsAt.toISOString(),
      endsAt: input.endsAt.toISOString(),
      status: "confirmed"
    };
    localBookings.push(booking);
    return booking;
  }

  const { data, error } = await supabase
    .from("bookings")
    .insert({
      customer_id: customer.id,
      customer_phone: input.phone,
      service_id: input.service.id,
      service_name: input.service.name,
      staff_id: input.staff.id,
      staff_name: input.staff.name,
      starts_at: input.startsAt.toISOString(),
      ends_at: input.endsAt.toISOString(),
      status: "confirmed",
      notes: input.notes || null
    })
    .select("id,customer_phone,service_id,service_name,staff_id,staff_name,starts_at,ends_at,status")
    .single();

  if (error) throw new Error(`Could not create booking: ${error.message}`);
  return {
    id: data.id,
    customerPhone: data.customer_phone,
    serviceId: data.service_id,
    serviceName: data.service_name,
    staffId: data.staff_id,
    staffName: data.staff_name,
    startsAt: data.starts_at,
    endsAt: data.ends_at,
    status: data.status
  } satisfies BookingRecord;
}

export async function cancelLatestBooking(phone: string) {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    const booking = [...localBookings].reverse().find((item) => item.customerPhone === phone && item.status === "confirmed");
    if (!booking) return null;
    booking.status = "cancelled";
    return booking;
  }

  const { data: booking } = await supabase
    .from("bookings")
    .select("id,customer_phone,service_id,service_name,staff_id,staff_name,starts_at,ends_at,status")
    .eq("customer_phone", phone)
    .eq("status", "confirmed")
    .order("starts_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!booking) return null;
  const { data, error } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", booking.id)
    .select("id,customer_phone,service_id,service_name,staff_id,staff_name,starts_at,ends_at,status")
    .single();

  if (error) throw new Error(`Could not cancel booking: ${error.message}`);
  return {
    id: data.id,
    customerPhone: data.customer_phone,
    serviceId: data.service_id,
    serviceName: data.service_name,
    staffId: data.staff_id,
    staffName: data.staff_name,
    startsAt: data.starts_at,
    endsAt: data.ends_at,
    status: data.status
  } satisfies BookingRecord;
}

export async function createHandoffRequest(input: {
  conversationId: string;
  customerPhone: string;
  customerName?: string;
  reason: string;
}) {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    localHandoffs.push({ ...input, status: "open" });
    return;
  }

  await supabase.from("handoff_requests").insert({
    conversation_id: input.conversationId,
    customer_phone: input.customerPhone,
    customer_name: input.customerName || null,
    reason: input.reason,
    status: "open"
  });
}

export async function getCustomerDashboard(phone: string) {
  const supabase = getSupabaseServerClient();
  const now = new Date();

  if (!supabase) {
    const customer = localCustomers.get(phone) || null;
    const bookings = localBookings
      .filter((booking) => booking.customerPhone === phone)
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

    return {
      customer,
      upcomingBookings: bookings.filter((booking) => booking.status === "confirmed" && new Date(booking.startsAt) >= now),
      pastBookings: bookings.filter((booking) => booking.status !== "confirmed" || new Date(booking.startsAt) < now)
    };
  }

  const [customerResult, bookingsResult] = await Promise.all([
    supabase.from("customers").select("id,name,phone,email,created_at").eq("phone", phone).maybeSingle(),
    supabase
      .from("bookings")
      .select("id,customer_phone,service_id,service_name,staff_id,staff_name,starts_at,ends_at,status")
      .eq("customer_phone", phone)
      .order("starts_at", { ascending: true })
  ]);

  if (customerResult.error) throw new Error(`Could not load customer: ${customerResult.error.message}`);
  if (bookingsResult.error) throw new Error(`Could not load bookings: ${bookingsResult.error.message}`);

  const bookings = (bookingsResult.data || []).map((booking) => ({
    id: booking.id,
    customerPhone: booking.customer_phone,
    serviceId: booking.service_id || "",
    serviceName: booking.service_name,
    staffId: booking.staff_id || "",
    staffName: booking.staff_name,
    startsAt: booking.starts_at,
    endsAt: booking.ends_at,
    status: booking.status
  })) satisfies BookingRecord[];

  return {
    customer: customerResult.data,
    upcomingBookings: bookings.filter((booking) => booking.status === "confirmed" && new Date(booking.startsAt) >= now),
    pastBookings: bookings.filter((booking) => booking.status !== "confirmed" || new Date(booking.startsAt) < now)
  };
}

function normalizeConversation(row: any): AssistantConversation {
  return {
    id: row.id,
    customerId: row.customer_id,
    customerPhone: row.customer_phone,
    channel: row.channel,
    state: row.state || "idle",
    draftData: row.draft_data || {}
  };
}
