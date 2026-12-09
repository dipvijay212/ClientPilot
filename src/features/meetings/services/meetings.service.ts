import { mockMeetings } from "@/mocks";
import { createRepository } from "@/services";
import type { Meeting } from "@/types";

export const meetingsService = createRepository<Meeting>({ resource: "meetings", idPrefix: "mtg", seed: mockMeetings });
