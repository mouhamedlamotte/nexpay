import { Metadata } from 'next'
import React from 'react'

export const metadata: Metadata = {
  title: "Paiement sécurisé",
  description: "Finalise ton paiement avec Wave ou Orange Money",
}


const ChekoutLayout = ({ children }: { children: React.ReactNode }) => {
  return (
   <>{children}</>
  )
}

export default ChekoutLayout