import { CustomerInfoPage } from './CustomerInfoPage'

export function GetAppPage() {
  return (
    <CustomerInfoPage
      title="MediReach customer app"
      description="Download the MediReach customer app for reservations, OTP sign-in, and pickup updates."
    >
      <p>
        The Flutter customer application includes OTP authentication, medicine search, pharmacy discovery, reservation
        workflows, and prescription handling. These flows are not duplicated on the web until the same customer auth
        APIs are wired into the React frontend.
      </p>
      <p>
        Install the app from your organisation&apos;s distribution channel. Store links will appear here when production
        app builds are published.
      </p>
    </CustomerInfoPage>
  )
}