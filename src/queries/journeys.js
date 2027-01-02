import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api/journeys.js";
export const journeyKeys = {
  list: (user) => ["journeys", user],
  detail: (user, id) => ["journey", user, id],
};
export const useJourneys = (user) =>
  useQuery({ queryKey: journeyKeys.list(user), queryFn: api.listJourneys });
export const useJourney = (user, id) =>
  useQuery({
    queryKey: journeyKeys.detail(user, id),
    queryFn: () => api.getJourney(id),
    enabled: !!id,
    staleTime: Infinity,
  });
export function useCreateJourney(user) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: api.createJourney,
    onSuccess: (result) => {
      client.setQueryData(journeyKeys.detail(user, result._id), result);
      client.invalidateQueries({ queryKey: journeyKeys.list(user) });
    },
  });
}
export function useSaveJourney(user) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: api.saveJourney,
    onSuccess: (result) => {
      client.setQueryData(journeyKeys.detail(user, result._id), result);
      client.invalidateQueries({ queryKey: journeyKeys.list(user) });
    },
  });
}
export const useSelectJourney = () =>
  useMutation({ mutationFn: api.selectJourney });
export const useExportBackup = () =>
  useMutation({ mutationFn: api.exportBackup });
export function useRestoreBackup(user) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: api.restoreBackup,
    onSuccess: () =>
      client.invalidateQueries({ queryKey: journeyKeys.list(user) }),
  });
}
