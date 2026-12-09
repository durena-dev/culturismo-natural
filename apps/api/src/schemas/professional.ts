import { z } from "zod";
import { email, optionalText, phone, requiredText } from "./common";

// RF-10: datos del coach o nutricionista. Los largos máximos son una propuesta.

const professionalFields = {
  fullName: requiredText(120),
  // "" borra el teléfono al editar (null); si el campo no viene, no se toca.
  phone: phone.optional().or(z.literal("").transform(() => null)),
  specialty: optionalText(200),
  bio: optionalText(1000),
  licenseNumber: optionalText(50),
};

export const createProfessionalSchema = z.object({
  ...professionalFields,
  email,
  role: z.enum(["COACH", "NUTRITIONIST"], { error: "Elige coach o nutricionista" }),
});

// El correo y el rol no se editan: son la identidad de la cuenta.
export const updateProfessionalSchema = z
  .object({ ...professionalFields, isActive: z.boolean() })
  .partial();
