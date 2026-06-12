export type Service = {
  id: string;
  name: string;
  price: number;
  duration: number;
  category: string;
  skills: string[];
};

export type Staff = {
  id: string;
  name: string;
  role: string;
  skills: string[];
  offDays: number[];
};

export const salon = {
  name: "Luxe Studio",
  branch: "Rewari Flagship",
  descriptor: "Salon & Beauty House",
  address: "Rewari, Haryana",
  phone: "+91 98123 40987",
  email: "care@luxestudiorewari.example",
  openHour: 10,
  closeHour: 20,
  slotStepMinutes: 30,
  services: [
    { id: "haircut", name: "Haircut", price: 799, duration: 45, category: "Hair", skills: ["hair"] },
    { id: "beard", name: "Beard Styling", price: 399, duration: 30, category: "Grooming", skills: ["beard"] },
    { id: "hairspa", name: "Hair Spa", price: 1499, duration: 90, category: "Hair", skills: ["hair", "spa"] },
    { id: "facial", name: "Premium Facial", price: 1999, duration: 75, category: "Skin", skills: ["skin"] },
    { id: "color", name: "Hair Color", price: 2499, duration: 120, category: "Hair", skills: ["hair", "color"] },
    { id: "bridal", name: "Bridal Makeup Consultation", price: 4999, duration: 120, category: "Makeup", skills: ["makeup"] }
  ] satisfies Service[],
  staff: [
    { id: "rahul", name: "Rahul", role: "Senior Hair Stylist", skills: ["hair", "beard", "color"], offDays: [1] },
    { id: "priya", name: "Priya", role: "Skin & Spa Specialist", skills: ["skin", "spa", "hair"], offDays: [2] },
    { id: "neha", name: "Neha", role: "Makeup Artist", skills: ["makeup", "skin"], offDays: [3] }
  ] satisfies Staff[]
};

export function formatInr(amount: number) {
  return `Rs ${amount.toLocaleString("en-IN")}`;
}
