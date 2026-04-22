import { AbstractPaymentProvider } from "@medusajs/utils"
import {
  InitiatePaymentInput,
  InitiatePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  ProviderWebhookPayload,
  WebhookActionResult,
} from "@medusajs/types"
import { MercadoPagoConfig, Preference, Payment } from "mercadopago"

type Options = {
  accessToken: string
  webhookSecret?: string
}

class MercadoPagoProviderService extends AbstractPaymentProvider<Options> {
  static identifier = "mercadopago"

  private mp: MercadoPagoConfig

  constructor(container: any, options: Options) {
    super(container, options)
    this.mp = new MercadoPagoConfig({
      accessToken: options.accessToken,
    })
  }

  async initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const { amount, currency_code, context } = input

    try {
      const preference = new Preference(this.mp)

      const cartItems = (context as any)?.cart?.items ?? []
      const items =
        cartItems.length > 0
          ? cartItems.map((item: any) => ({
              id: item.variant_id ?? item.id,
              title: item.title,
              quantity: item.quantity,
              unit_price: Math.round(Number(item.unit_price) / 100),
              currency_id: currency_code.toUpperCase(),
            }))
          : [
              {
                id: "orden",
                title: "Compra en Tienda Relojes",
                quantity: 1,
                unit_price: Math.round(Number(amount) / 100),
                currency_id: currency_code.toUpperCase(),
              },
            ]

      const response = await preference.create({
        body: {
          items,
          back_urls: {
            success: `${process.env.FRONTEND_URL}/checkout/success`,
            failure: `${process.env.FRONTEND_URL}/checkout/failure`,
            pending: `${process.env.FRONTEND_URL}/checkout/pending`,
          },
          auto_return: "approved",
          notification_url: `${process.env.BACKEND_URL}/hooks/payment/mercadopago`,
          external_reference: (context as any)?.cart?.id ?? "",
          statement_descriptor: "TIENDA RELOJES",
        },
      })

      return {
        id: response.id!,
        data: {
          preference_id: response.id,
          init_point: response.init_point,
          sandbox_init_point: response.sandbox_init_point,
        },
      }
    } catch (error: any) {
      // Devolvemos un id vacío y guardamos el error en data
      return {
        id: "",
        data: {
          error: error.message ?? "Error al iniciar pago con Mercado Pago",
        },
      }
    }
  }

  async authorizePayment(input: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const mpStatus = (input.data as any)?.mp_payment_status as string | undefined
    const status = this.mapMpStatus(mpStatus)
    return { data: input.data, status }
  }

  async capturePayment(input: CapturePaymentInput): Promise<CapturePaymentOutput> {
    return { data: input.data }
  }

  async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> {
    return { data: input.data }
  }

  async deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> {
    return { data: input.data }
  }

  async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentOutput> {
    // TODO: implementar con MP Refunds API
    return { data: input.data }
  }

  async retrievePayment(input: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    return { data: input.data }
  }

  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    // Si el monto cambia, recreamos la preferencia
    const result = await this.initiatePayment(input as unknown as InitiatePaymentInput)
    return result as UpdatePaymentOutput
  }

  async getPaymentStatus(input: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const mpStatus = (input.data as any)?.mp_payment_status as string | undefined
    return { status: this.mapMpStatus(mpStatus) }
  }

  async getWebhookActionAndData(
    data: ProviderWebhookPayload["payload"]
  ): Promise<WebhookActionResult> {
    const body = data.data as any

    if (body?.type !== "payment") {
      return { action: "not_supported" }
    }

    try {
      const paymentClient = new Payment(this.mp)
      const payment = await paymentClient.get({ id: body.data.id })

      const sessionId = payment.external_reference as string
      const amount = Math.round((payment.transaction_amount ?? 0) * 100)

      if (payment.status === "approved") {
        return {
          action: "authorized",
          data: { session_id: sessionId, amount },
        }
      }

      if (payment.status === "rejected" || payment.status === "cancelled") {
        return {
          action: "failed",
          data: { session_id: sessionId, amount },
        }
      }

      return { action: "not_supported" }
    } catch (error: any) {
      console.error("[MercadoPago] Error procesando webhook:", error)
      return { action: "not_supported" }
    }
  }

  private mapMpStatus(mpStatus?: string): "authorized" | "captured" | "pending" | "requires_more" | "error" | "canceled" {
    switch (mpStatus) {
      case "approved":
        return "authorized"
      case "pending":
      case "in_process":
      case "in_mediation":
        return "pending"
      case "rejected":
      case "cancelled":
      case "charged_back":
        return "canceled"
      default:
        return "pending"
    }
  }
}

export default MercadoPagoProviderService
