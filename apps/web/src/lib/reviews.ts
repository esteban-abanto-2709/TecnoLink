import { apiSend } from "@/lib/api";

export function publishReview(input: {
  clientId: string;
  targetId: string;
  rating: number;
  comment: string;
}): Promise<void> {
  return apiSend("POST", "/reviews", input);
}
