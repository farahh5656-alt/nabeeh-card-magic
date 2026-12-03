import { useQuery } from "@tanstack/react-query";
import { fetchMyProfile, PROFILE_KEY } from "@/lib/financial-profile";
import { getLevelById, LEVELS } from "@/lib/levels";

export function useMyProfile() {
  const q = useQuery({ queryKey: PROFILE_KEY, queryFn: fetchMyProfile });
  const p = q.data ?? null;
  const points = p?.points ?? 0;
  const current = getLevelById(p?.levelId);
  const next = LEVELS[LEVELS.indexOf(current) + 1] ?? null;
  const progress = next
    ? Math.max(0, Math.min(100, Math.round(((points - current.minPoints) / (next.minPoints - current.minPoints)) * 100)))
    : 100;
  return { profile: p, points, current, next, progress, isLoading: q.isLoading };
}
