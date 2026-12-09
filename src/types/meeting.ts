import type { BaseEntity, ISODateString } from "./common";
import type { RelatedEntityRef } from "./task";

export type MeetingType = "discovery" | "proposal_review" | "project_review" | "check_in";
export type MeetingLocation = "google_meet" | "zoom" | "phone" | "in_person";

export interface Meeting extends BaseEntity {
  title: string;
  type: MeetingType;
  startAt: ISODateString;
  durationMinutes: number;
  location: MeetingLocation;
  attendeeName: string;
  company: string;
  related?: RelatedEntityRef;
}
