import "server-only"
import { callFunction } from "./http"

export const accountApi = {
  /** Replaces a temporary password and gives the account its role. Ends every session it had. */
  setFirstPassword: (accessToken: string, password: string) =>
    callFunction<{ email: string }>("account-password", "setFirst", { password }, { accessToken }),
}
