// RNF-05 (Ley N.º 8968): para qué se usan los datos de salud del perfil.
// TEXTO PROVISIONAL: el aviso legal definitivo no está definido (ver "Preguntas abiertas").
export function PrivacyNotice() {
  return (
    <aside className="rounded-xl border border-primary-100 bg-primary-50 p-4 text-sm text-primary-900">
      <p className="font-bold">Tus datos son privados</p>
      <p className="mt-1">
        Tu peso, tus medidas y tus lesiones se usan solo para preparar tu plan de entrenamiento y
        de alimentación. Solo los ven tu coach y tu nutricionista asignados, conforme a la Ley N.º
        8968 de Protección de la Persona frente al Tratamiento de sus Datos Personales.
      </p>
    </aside>
  );
}
