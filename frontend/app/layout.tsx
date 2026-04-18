import './globals.css'

export const metadata = {
  title: 'Spin & Win - Celo',
  description: 'Spin to win cUSD on Celo',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
