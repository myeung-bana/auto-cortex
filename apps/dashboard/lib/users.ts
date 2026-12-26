import { INVITE_STATUS_LABELS, type User, type UserRole } from "@autocore/utils"

/** Roles an owner can give, with what each one allows. */
export const USER_ROLES: { value: UserRole; hint: string }[] = [
  { value: "USER", hint: "Can work with clients, listings and media." },
  {
    value: "BUSINESS_OWNER",
    hint: "Can also manage users and change the settings of this Business Space.",
  },
]

export function userStatus(user: Pick<User, "isActive" | "inviteStatus">) {
  return user.isActive ? INVITE_STATUS_LABELS[user.inviteStatus ?? "ACTIVE"] : "Deactivated"
}
