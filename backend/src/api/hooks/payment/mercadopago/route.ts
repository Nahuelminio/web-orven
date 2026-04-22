import type { Request, Response } from "express"

/**
 * POST /hooks/payment/mercadopago
 * Webhook que Mercado Pago llama cuando cambia el estado de un pago.
 * Medusa procesa el evento automáticamente via getWebhookActionAndData().
 * Configurar en MP: Notificaciones → URL → /hooks/payment/mercadopago
 */
export async function POST(_req: Request, res: Response) {
  res.sendStatus(200)
}
