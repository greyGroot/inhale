export type SessionRecordId = string;

export interface SessionRepository {
  readonly kind: "in-memory" | "remote";
}
