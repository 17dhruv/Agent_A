import { formatInr, type Service, type Staff } from "./salon-data";
import { draftSalonAssistantReply } from "./openai-assistant";
import {
  cancelLatestBooking,
  createHandoffRequest,
  createBooking,
  getActiveServices,
  getActiveStaff,
  getConfirmedBookingsForDay,
  getOrCreateConversation,
  getSalonInfo,
  saveAssistantMessage,
  updateConversation,
  type AssistantConversation
} from "./salon-repository";

type Slot = {
  startsAt: string;
  endsAt: string;
  staff: Staff;
};

type TimePreference =
  | { kind: "exact"; hour: number; minute: number }
  | { kind: "range"; start: number; end: number };

type ConversationDraft = {
  service?: Service;
  date?: string;
  preference?: TimePreference;
  slots?: Slot[];
  selectedSlot?: Slot;
  customerName?: string;
  contactPhone?: string;
};

const stages = ["idle", "choosing_service", "choosing_slot", "collecting_contact", "handoff"] as const;
type Stage = (typeof stages)[number];

function normalize(text: string) {
  return text.trim().toLowerCase();
}

function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  if (digits.length > 10) return `+${digits}`;
  return null;
}

function parseContact(text: string) {
  const phone = normalizePhone(text);
  const withoutPhone = text.replace(/(\+?\d[\d\s-]{8,}\d)/g, "").trim();
  const nameMatch = withoutPhone.match(/(?:name is|i am|i'm|this is)\s+([a-zA-Z ]{2,40})/i);
  const simpleName = withoutPhone.match(/^[a-zA-Z ]{2,40}$/);
  const name = (nameMatch?.[1] || simpleName?.[0] || "").trim();
  return { phone, name: name || undefined };
}

function asStage(value: string): Stage {
  return stages.includes(value as Stage) ? (value as Stage) : "idle";
}

function getDraft(conversation: AssistantConversation): ConversationDraft {
  return (conversation.draftData || {}) as ConversationDraft;
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(date);
}

function formatTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).format(date);
}

function parseDateHint(text: string) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  const lowered = normalize(text);
  if (lowered.includes("day after")) date.setDate(date.getDate() + 2);
  else if (lowered.includes("tomorrow") || lowered.includes("kal")) date.setDate(date.getDate() + 1);
  return date;
}

function parseTimePreference(text: string, openHour: number, closeHour: number): TimePreference {
  const lowered = normalize(text);
  const exact = lowered.match(/\b([1-9]|1[0-2])(?::([0-5]\d))?\s*(am|pm)\b/);
  if (exact) {
    let hour = Number(exact[1]);
    const minute = Number(exact[2] || 0);
    if (exact[3] === "pm" && hour !== 12) hour += 12;
    if (exact[3] === "am" && hour === 12) hour = 0;
    return { kind: "exact", hour, minute };
  }
  if (lowered.includes("morning")) return { kind: "range", start: 10, end: 13 };
  if (lowered.includes("afternoon")) return { kind: "range", start: 13, end: 17 };
  if (lowered.includes("evening") || lowered.includes("shaam")) return { kind: "range", start: 17, end: closeHour };
  return { kind: "range", start: openHour, end: closeHour };
}

function findService(text: string, services: Service[]) {
  const lowered = normalize(text).replace(/\s+/g, "");
  return services.find((service) => lowered.includes(service.id) || lowered.includes(service.name.toLowerCase().replace(/\s+/g, "")));
}

function serviceFromChoice(text: string, services: Service[]) {
  const number = normalize(text).match(/\b([1-9])\b/);
  if (number) return services[Number(number[1]) - 1];
  return findService(text, services);
}

function listServices(services: Service[]) {
  return services.map((service, index) => `${index + 1}. ${service.name} - ${formatInr(service.price)} (${service.duration} min)`).join("\n");
}

function findStaffFor(service: Service, startsAt: Date, staff: Staff[], unavailableStaffIds: Set<string>) {
  return staff.find((member) => {
    if (member.offDays.includes(startsAt.getDay())) return false;
    if (unavailableStaffIds.has(member.id)) return false;
    return service.skills.some((skill) => member.skills.includes(skill));
  });
}

function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) {
  return aStart < bEnd && aEnd > bStart;
}

async function getAvailability(service: Service, date: Date, preference: TimePreference, staff: Staff[], openHour: number, closeHour: number, slotStepMinutes: number, limit = 4) {
  const bookings = await getConfirmedBookingsForDay(date);
  const slots: Slot[] = [];
  const startHour = preference.kind === "range" ? preference.start : preference.hour;
  const endHour = preference.kind === "range" ? preference.end : preference.hour + 1;
  const cursor = new Date(date);
  cursor.setHours(startHour, preference.kind === "exact" ? preference.minute : 0, 0, 0);
  const latestStart = new Date(date);
  latestStart.setHours(endHour, 0, 0, 0);

  while (cursor < latestStart && slots.length < limit) {
    const endsAt = new Date(cursor.getTime() + service.duration * 60 * 1000);
    const unavailableStaffIds = new Set(
      bookings
        .filter((booking) => overlaps(cursor, endsAt, new Date(booking.startsAt), new Date(booking.endsAt)))
        .map((booking) => booking.staffId)
    );
    const availableStaff = findStaffFor(service, cursor, staff, unavailableStaffIds);

    if (availableStaff && cursor.getHours() >= openHour && endsAt.getHours() + endsAt.getMinutes() / 60 <= closeHour) {
      slots.push({ startsAt: cursor.toISOString(), endsAt: endsAt.toISOString(), staff: availableStaff });
    }
    cursor.setMinutes(cursor.getMinutes() + slotStepMinutes);
  }

  return slots;
}

function buildSlotReply(service: Service, slots: Slot[]) {
  if (!slots.length) return `I could not find an open ${service.name} slot for that time. Try another day or time range.`;
  const options = slots
    .map((slot, index) => `${index + 1}. ${formatDate(new Date(slot.startsAt))} at ${formatTime(new Date(slot.startsAt))} with ${slot.staff.name}`)
    .join("\n");
  return `Great. ${service.name} takes ${service.duration} minutes and starts at ${formatInr(service.price)}.\n\nAvailable slots:\n${options}\n\nReply with 1, 2, 3, or 4 to confirm.`;
}

function isPriceIntent(text: string) {
  return ["price", "cost", "rate", "charges", "how much"].some((word) => normalize(text).includes(word));
}

function isBookingIntent(text: string) {
  return ["book", "appointment", "slot", "available", "haircut", "facial", "spa", "beard", "color", "bridal"].some((word) => normalize(text).includes(word));
}

function isCancelIntent(text: string) {
  return ["cancel", "remove booking", "call off"].some((word) => normalize(text).includes(word));
}

function isRescheduleIntent(text: string) {
  return ["reschedule", "change time", "change slot", "move booking"].some((word) => normalize(text).includes(word));
}

function isCapabilityIntent(text: string) {
  return ["what can you do", "help", "tasks", "agent", "assistant", "support"].some((word) => normalize(text).includes(word));
}

function answerFaq(text: string, services: Service[], info: Awaited<ReturnType<typeof getSalonInfo>>) {
  const lowered = normalize(text);
  if (["address", "location", "where"].some((word) => lowered.includes(word))) return `We are at ${info.address}.`;
  if (["contact", "phone", "call", "number"].some((word) => lowered.includes(word))) return `You can contact the salon at ${info.phone} or ${info.email}.`;
  if (["time", "timing", "open", "close", "hours"].some((word) => lowered.includes(word))) return `We are open from ${info.openHour}:00 to ${info.closeHour}:00.`;
  if (["policy", "late", "reschedule"].some((word) => lowered.includes(word))) return info.policies;
  if (["offer", "package", "membership", "deal"].some((word) => lowered.includes(word))) return info.offers;
  if (isPriceIntent(text)) return `Here are starting prices:\n${listServices(services)}`;
  if (["dry", "frizzy", "damage"].some((word) => lowered.includes(word))) {
    const spa = services.find((service) => service.id === "hairspa");
    if (spa) return `For dry or frizzy hair, I recommend ${spa.name}. It starts at ${formatInr(spa.price)} and takes about ${spa.duration} minutes.`;
  }
  return null;
}

async function persistReply(conversation: AssistantConversation, reply: string) {
  await saveAssistantMessage(conversation.id, "assistant", reply);
  return reply;
}

async function setConversation(conversation: AssistantConversation, state: Stage, draftData: ConversationDraft) {
  conversation.state = state;
  conversation.draftData = draftData as Record<string, unknown>;
  await updateConversation(conversation);
}

async function confirmBooking(conversation: AssistantConversation, slot: Slot) {
  const draft = getDraft(conversation);
  const service = draft.service!;
  const customerPhone = draft.contactPhone || conversation.customerPhone;
  const booking = await createBooking({
    phone: customerPhone,
    service,
    staff: slot.staff,
    startsAt: new Date(slot.startsAt),
    endsAt: new Date(slot.endsAt),
    customerName: draft.customerName
  });

  await setConversation(conversation, "idle", {});
  return `Booked. Your ${booking.serviceName} appointment is confirmed for ${formatDate(new Date(booking.startsAt))} at ${formatTime(new Date(booking.startsAt))} with ${booking.staffName}.\n\nBooking ID: ${booking.id}`;
}

export async function agentReply(phone: string, message: string, channel = "website") {
  const [services, staff, info] = await Promise.all([getActiveServices(), getActiveStaff(), getSalonInfo()]);
  const conversation = await getOrCreateConversation(phone, channel);
  const incoming = message.trim();
  const lowered = normalize(incoming);

  await saveAssistantMessage(conversation.id, "customer", incoming);

  if (!incoming) return persistReply(conversation, "Please send a message and I will help with services, pricing, or bookings.");

  if (["hi", "hello", "hey", "namaste"].includes(lowered)) {
    return persistReply(
      conversation,
      `Hi, welcome to ${info.name}. I can help with appointments, service prices, timings, service recommendations, cancellations, rescheduling, and handoff to the salon team.\n\n${listServices(services)}`
    );
  }

  if (isCapabilityIntent(incoming)) {
    return persistReply(
      conversation,
      "I can help like a salon concierge:\n\n- Explain services, prices, duration, offers, and policies\n- Recommend services for hair, skin, grooming, or bridal needs\n- Check available appointment slots\n- Confirm bookings after collecting contact details\n- Cancel or start a reschedule request\n- Hand complex requests to the salon team"
    );
  }

  if (["human", "owner", "manager", "call me"].some((word) => lowered.includes(word))) {
    await setConversation(conversation, "handoff", {});
    await createHandoffRequest({
      conversationId: conversation.id,
      customerPhone: conversation.customerPhone,
      reason: incoming
    });
    return persistReply(conversation, `Sure. I have marked this for human handoff. The salon team can also be reached at ${info.phone}.`);
  }

  if (isCancelIntent(incoming)) {
    const cancelled = await cancelLatestBooking(conversation.customerPhone);
    await setConversation(conversation, "idle", {});
    if (!cancelled) return persistReply(conversation, "I could not find an active booking for this number. Please share your booking ID or contact the salon team.");
    return persistReply(conversation, `Cancelled. Your ${cancelled.serviceName} booking for ${formatDate(new Date(cancelled.startsAt))} at ${formatTime(new Date(cancelled.startsAt))} has been cancelled.`);
  }

  if (isRescheduleIntent(incoming)) {
    await setConversation(conversation, "choosing_service", {});
    return persistReply(conversation, `Sure. To reschedule, choose the service again and I will show fresh slots:\n${listServices(services)}`);
  }

  const stage = asStage(conversation.state);

  if (stage === "choosing_service") {
    const service = serviceFromChoice(incoming, services);
    if (!service) return persistReply(conversation, `Please choose a service by number or name:\n${listServices(services)}`);
    const draft = getDraft(conversation);
    const date = draft.date ? new Date(draft.date) : parseDateHint(incoming);
    const preference = draft.preference || parseTimePreference(incoming, info.openHour, info.closeHour);
    const slots = await getAvailability(service, date, preference, staff, info.openHour, info.closeHour, info.slotStepMinutes);
    await setConversation(conversation, "choosing_slot", { service, date: date.toISOString(), preference, slots });
    return persistReply(conversation, buildSlotReply(service, slots));
  }

  if (stage === "choosing_slot") {
    const number = lowered.match(/\b([1-4])\b/);
    const slot = number ? getDraft(conversation).slots?.[Number(number[1]) - 1] : undefined;
    if (!slot) return persistReply(conversation, "Please reply with one of the shown slot numbers, like 1 or 2.");
    return persistReply(conversation, await confirmBooking(conversation, slot));
  }

  if (stage === "collecting_contact") {
    const contact = parseContact(incoming);
    if (!contact.phone) {
      return persistReply(conversation, "Please share a valid mobile number so I can confirm the appointment. Example: Riya Sharma, 9876543210");
    }

    const draft = { ...getDraft(conversation), contactPhone: contact.phone, customerName: contact.name };
    const slot = draft.selectedSlot;
    if (!slot) {
      await setConversation(conversation, "idle", {});
      return persistReply(conversation, "I lost the selected slot. Please ask me to book again and I will show fresh availability.");
    }

    conversation.draftData = draft as Record<string, unknown>;
    return persistReply(conversation, await confirmBooking(conversation, slot));
  }

  const faq = answerFaq(incoming, services, info);
  if (faq) return persistReply(conversation, faq);

  if (isBookingIntent(incoming)) {
    const service = findService(incoming, services);
    const date = parseDateHint(incoming);
    const preference = parseTimePreference(incoming, info.openHour, info.closeHour);
    if (!service) {
      await setConversation(conversation, "choosing_service", { date: date.toISOString(), preference });
      return persistReply(conversation, `Sure. Which service would you like?\n${listServices(services)}`);
    }
    const slots = await getAvailability(service, date, preference, staff, info.openHour, info.closeHour, info.slotStepMinutes);
    await setConversation(conversation, "choosing_slot", { service, date: date.toISOString(), preference, slots });
    return persistReply(conversation, buildSlotReply(service, slots));
  }

  const aiReply = await draftSalonAssistantReply({ message: incoming, services, info });
  if (aiReply) return persistReply(conversation, aiReply);

  return persistReply(
    conversation,
    "I can help with appointments, prices, timings, service recommendations, cancellations, rescheduling, and salon handoff. Tell me what you need, for example: book hair spa tomorrow evening."
  );
}
