import { mockClients } from "@/mocks";
import { createRepository } from "@/services";
import type { Client } from "@/types";

export const clientsService = createRepository<Client>({ resource: "clients", idPrefix: "cli", seed: mockClients });
