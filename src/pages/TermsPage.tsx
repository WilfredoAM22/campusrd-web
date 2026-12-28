import LegalPage from '@/components/LegalPage'

export default function TermsPage() {
  return (
    <LegalPage title="Términos de la lista de espera" updated="Versión inicial">
      <section>
        <h2>Quién puede registrarse</h2>
        <p>
          La lista está dirigida a personas de 18 años o más que puedan verificar un correo
          universitario terminado en .edu.do. Debes proporcionar un correo al que tengas acceso y
          no compartir tu código de verificación.
        </p>
      </section>
      <section>
        <h2>Qué significa reservar un lugar</h2>
        <p>
          El registro confirma tu correo y asigna una posición en la lista de espera. No garantiza
          una fecha de lanzamiento, acceso inmediato ni la disponibilidad de funciones o planes
          específicos. Los ejemplos de esta página son ilustrativos, no eventos activos.
        </p>
      </section>
      <section>
        <h2>Uso respetuoso</h2>
        <p>
          Usa únicamente tus propios datos y comparte invitaciones de forma honesta. CampusRD
          puede limitar solicitudes automatizadas o abusivas para proteger el servicio y a las
          personas en la lista.
        </p>
      </section>
      <section>
        <h2>Actualizaciones</h2>
        <p>
          Estos términos describen la lista de espera, no las condiciones completas de una
          comunidad que todavía no se ha abierto. Publicaremos las condiciones aplicables antes
          de habilitar el servicio.
        </p>
      </section>
    </LegalPage>
  )
}
