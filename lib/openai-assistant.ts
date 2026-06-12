import OpenAI from "openai";
import { formatInr, type Service } from "./salon-data";

type SalonInfo = {
  name: string;
  address: string;
  phone: string;
  email: string;
  openHour: number;
  closeHour: number;
  policies: string;
  offers: string;
};

let cachedClient: OpenAI | null = null;

function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  if (cachedClient) return cachedClient;
  cachedClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return cachedClient;
}

function serviceFacts(services: Service[]) {
  return services
    .map((service) => `${service.name}: ${service.category}, from ${formatInr(service.price)}, ${service.duration} minutes`)
    .join("\n");
}

export async function draftSalonAssistantReply(input: {
  message: string;
  services: Service[];
  info: SalonInfo;
}) {
  const client = getOpenAIClient();
  if (!client) return null;

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
      reasoning: { effort: "none" },
      instructions: [
        "You are Luxe Studio's website salon concierge for Rewari, Haryana.",
        "Use only the provided salon facts. Do not invent services, prices, staff, timings, offers, or availability.",
        "Do not confirm bookings, cancel bookings, or promise availability. Tell the customer you can check slots if they ask to book.",
        "If the question is unrelated to salon services, reply that the salon team can help only with salon visits.",
        "Keep replies warm, premium, concise, and customer-friendly."
      ].join("\n"),
      input: [
        `Salon: ${input.info.name}`,
        `Location: ${input.info.address}`,
        `Contact: ${input.info.phone}, ${input.info.email}`,
        `Hours: ${input.info.openHour}:00 to ${input.info.closeHour}:00`,
        `Policies: ${input.info.policies}`,
        `Offers: ${input.info.offers}`,
        "Services:",
        serviceFacts(input.services),
        `Customer message: ${input.message}`
      ].join("\n\n")
    });

    const text = response.output_text?.trim();
    return text || null;
  } catch (error) {
    console.error("OpenAI assistant fallback failed", error);
    return null;
  }
}
