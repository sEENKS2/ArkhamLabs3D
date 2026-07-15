import './globals.css'
import { CartProvider } from '@/context/CartContext'

export const metadata = {
  title: 'Arkham Labs 3D - E-commerce',
  description: 'Impresiones 3D a medida',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body>
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  )
}