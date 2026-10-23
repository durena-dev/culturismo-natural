import { z } from "zod";
import { email, optionalText, phone, requiredText } from "./common";

// Validación de la solicitud de acceso (RF-02, RNF-12).
// Los largos máximos son una propuesta: los requerimientos no los definen.
export const createLeadSchema = z.object({
  fullName: requiredText(120),
  email,
  whatsapp: phone,
  goal: requiredText(500),
  experience: requiredText(500),
  availability: requiredText(500),
  injuries: optionalText(1000),
  message: optionalText(1000),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
