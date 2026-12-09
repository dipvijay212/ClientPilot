import type { Meeting } from "@/types";
import { generated } from "./generated";

export const mockMeetings: Meeting[] = [
  { id: "mtg_001", title: "Discovery call — Peak Fitness Studios", type: "discovery", startAt: "2026-12-10T15:00:00.000Z", durationMinutes: 45, location: "google_meet", attendeeName: "Marcus Chen", company: "Peak Fitness Studios", related: { type: "lead", id: "led_001" }, createdAt: "2026-12-03T16:00:00.000Z", updatedAt: "2026-12-03T16:00:00.000Z" },
  ...generated.meetings,
];
