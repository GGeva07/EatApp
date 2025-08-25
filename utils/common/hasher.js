import bcrypt from "bcrypt";
//handlers
import { HandRepositoriesAsync } from "../handlers/handlerAsync.js";

export const Hash = HandRepositoriesAsync(async (Password) => {
  return await bcrypt.hash(Password, 10);
});
