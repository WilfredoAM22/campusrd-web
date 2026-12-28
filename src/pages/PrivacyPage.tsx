import LegalPage from '@/components/LegalPage'

export default function PrivacyPage() {
  return (
    <LegalPage title="Aviso de privacidad" updated="Versión inicial">
      <section>
        <h2>Qué información usamos</h2>
        <p>
          Para gestionar la lista, enviamos al backend de CampusRD el nombre y el correo
          universitario que proporcionas, junto con la confirmación de mayoría de edad. El código
          OTP verifica el correo; al completar ese proceso, el servicio devuelve tu puesto, la
          universidad detectada y un código de referido.
        </p>
      </section>
      <section>
        <h2>Para qué la usamos</h2>
        <p>
          Estos datos se usan para verificar el correo, registrar tu solicitud y atribuir
          invitaciones. El ranking muestra únicamente conteos agrupados por universidad; no
          publica tu nombre ni tu correo.
        </p>
      </section>
      <section>
        <h2>Almacenamiento y acceso</h2>
        <p>
          La verificación y la lista se gestionan en el backend Java de CampusRD. No compartas tu
          código OTP con otras personas. Para conocer los detalles de almacenamiento y ejercer tus
          derechos sobre los datos, contacta a CampusRD por el canal oficial desde el que recibiste
          esta invitación.
        </p>
      </section>
      <section>
        <h2>Tus opciones</h2>
        <p>
          Puedes dejar de participar y solicitar acceso, corrección o eliminación de tus datos
          contactando a CampusRD por el canal oficial desde el que recibiste esta invitación. La
          comunidad aún está en preparación; publicaremos información adicional sobre el servicio
          antes de su apertura.
        </p>
      </section>
    </LegalPage>
  )
}
