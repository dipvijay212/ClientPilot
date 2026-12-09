import type { InboxMessage } from "@/types";
import { generated } from "./generated";

export const mockInboxMessages: InboxMessage[] = [...generated.messages];
