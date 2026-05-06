import { API } from "./client";
import type { CreateItemInput, Item } from "../types";

function normalizeItems(data: unknown): Item[] {
  if (Array.isArray(data)) {
    return data;
  }

  if (data && typeof data === "object") {
    const body = data as { items?: unknown; data?: unknown; products?: unknown };

    if (Array.isArray(body.items)) {
      return body.items;
    }

    if (Array.isArray(body.data)) {
      return body.data;
    }

    if (Array.isArray(body.products)) {
      return body.products;
    }
  }

  return [];
}

export async function listItems(): Promise<Item[]> {
  const response = await API.get<unknown>("/items");
  return normalizeItems(response.data);
}

export async function searchItems(query: string): Promise<Item[]> {
  const response = await API.get<unknown>("/search", {
    params: { q: query }
  });
  return normalizeItems(response.data);
}

export async function createItem(input: CreateItemInput): Promise<Item> {
  const response = await API.post<Item>("/items", input);
  return response.data;
}
