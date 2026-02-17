import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type MoodEntry, type InsertMoodEntry } from "@shared/schema";

export function useMoods() {
  return useQuery({
    queryKey: [api.moods.list.path],
    queryFn: async () => {
      const res = await fetch(api.moods.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch moods");
      return api.moods.list.responses[200].parse(await res.json());
    },
  });
}

export function useMoodStats() {
  return useQuery({
    queryKey: [api.moods.getStats.path],
    queryFn: async () => {
      const res = await fetch(api.moods.getStats.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch mood stats");
      return api.moods.getStats.responses[200].parse(await res.json());
    },
  });
}

export function useCreateMood() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertMoodEntry) => {
      const validated = api.moods.create.input.parse(data);
      const res = await fetch(api.moods.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = await res.json();
          throw new Error(error.message || "Validation failed");
        }
        throw new Error("Failed to create mood entry");
      }
      
      return api.moods.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.moods.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.moods.getStats.path] });
    },
  });
}
