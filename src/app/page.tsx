import { redirect } from "next/navigation";
import { DEFAULT_TRIP_ID } from "@/lib/seed-data";

export default function HomePage() {
  redirect(`/trip/${DEFAULT_TRIP_ID}/overview`);
}
