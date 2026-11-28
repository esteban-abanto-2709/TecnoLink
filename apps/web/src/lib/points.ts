import type { Benefit, PointsMovement } from "@/data/types";
import { apiGet, apiSend } from "@/lib/api";

export const REVIEW_POINTS = 50;

export type PointsSummary = {
  balance: number;
  movements: PointsMovement[];
  usedBenefits: string[];
};

function pointsPath(clientId: string): string {
  return `/users/${encodeURIComponent(clientId)}/points`;
}

export function getPoints(clientId: string): Promise<PointsSummary> {
  return apiGet<PointsSummary>(pointsPath(clientId));
}

export function getBenefits(): Promise<Benefit[]> {
  return apiGet<Benefit[]>("/benefits");
}

export function redeemBenefit(
  clientId: string,
  benefitId: string
): Promise<PointsMovement> {
  return apiSend<PointsMovement>(
    "POST",
    `${pointsPath(clientId)}/redemptions`,
    { benefitId }
  );
}
