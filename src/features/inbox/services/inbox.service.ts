import { mockInboxMessages } from "@/mocks";
import { createRepository } from "@/services";
import type { InboxMessage } from "@/types";

export const inboxService = createRepository<InboxMessage>({ resource: "inbox-messages", idPrefix: "msg", seed: mockInboxMessages });
