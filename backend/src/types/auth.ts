export type UserRole = "ADMIN" | "WORKSHOP_USER";

export type AuthUser = {
  id: number;
  workshopId: number | null;
  role: UserRole;
  email: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
