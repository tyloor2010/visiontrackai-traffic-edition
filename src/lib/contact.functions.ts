import { createServerFn } from "@tanstack/react-start";

import { contactSchema } from "./contact.schema";
import { storeAndNotify } from "./contact.server";

export const sendContactMessage = createServerFn({ method: "POST" })
  .validator((input) => contactSchema.parse(input))
  .handler(async ({ data }) => storeAndNotify(data));
