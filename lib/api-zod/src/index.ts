export * from "./generated/api";
export * from "./generated/types";

import { z } from "zod/v4";

export const AuthUser = z.object({
  id: z.string(),
  username: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  firstName: z.string().nullable().optional(),
  lastName: z.string().nullable().optional(),
  profileImageUrl: z.string().nullable().optional(),
  role: z.string().default("sub"),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type AuthUser = z.infer<typeof AuthUser>;

export const ExchangeMobileAuthorizationCodeBody = z.object({
  code: z.string(),
  code_verifier: z.string(),
  state: z.string(),
  nonce: z.string(),
  redirect_uri: z.string(),
});
export type ExchangeMobileAuthorizationCodeBody = z.infer<typeof ExchangeMobileAuthorizationCodeBody>;

export const ExchangeMobileAuthorizationCodeResponse = z.object({
  token: z.string(),
  user: AuthUser,
});
export type ExchangeMobileAuthorizationCodeResponse = z.infer<typeof ExchangeMobileAuthorizationCodeResponse>;

export const LogoutMobileSessionResponse = z.object({
  success: z.boolean(),
});
export type LogoutMobileSessionResponse = z.infer<typeof LogoutMobileSessionResponse>;
