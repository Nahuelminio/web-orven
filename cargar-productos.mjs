// ============================================================
//  CARGA MASIVA DE PRODUCTOS — Tienda Relojes
//  Ejecutar: node cargar-productos.mjs
// ============================================================

const BACKEND = "http://localhost:9000"
const EMAIL   = "admin@tiendarelojes.com"
const PASS    = "Admin1234!"
const REGION  = "reg_01KPPDZFW02E8HJV2XN6JR5ANY"  // ARS

// ============================================================
//  AGREGÁ TUS PRODUCTOS ACÁ
//  - price: en pesos (sin centavos)
//  - description: opcional, podés dejar ""
//  - thumbnail: opcional, URL de imagen (podés dejar null)
// ============================================================
const PRODUCTOS = [
  {
    title: "Casio A158WA",
    description: "Reloj digital clásico con correa metálica",
    price: 45000,
    thumbnail: null,
  },
  {
    title: "Casio F-91W",
    description: "El reloj digital más vendido del mundo",
    price: 30000,
    thumbnail: null,
  },
  {
    title: "Swatch Originals",
    description: "Reloj suizo con diseño colorido",
    price: 120000,
    thumbnail: null,
  },
  {
    title: "Reloj Casio Edifice Efss610d-1a",
    description: "Delgado, deportivo y con energía solar: cronógrafo EFS-S610 audaz y especial.",
    price: 420000,
    thumbnail: null,
  },

  // Seguí agregando productos acá...
];

// ============================================================
//  NO TOQUES NADA DE ACA PARA ABAJO
// ============================================================

async function main() {
  // 1. Login
  const loginRes = await fetch(`${BACKEND}/auth/user/emailpass`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASS }),
  })
  const { token } = await loginRes.json()
  if (!token) { console.error("❌ Login fallido"); process.exit(1) }
  console.log("✅ Login OK\n")

  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` }

  // 2. Obtener sales channel por defecto
  const scRes = await fetch(`${BACKEND}/admin/sales-channels`, { headers })
  const { sales_channels } = await scRes.json()
  const salesChannelId = sales_channels[0]?.id
  if (!salesChannelId) { console.error("❌ No se encontró sales channel"); process.exit(1) }

  // 3. Obtener productos existentes
  const existingRes = await fetch(`${BACKEND}/admin/products?limit=200`, { headers })
  const { products: existing } = await existingRes.json()
  const existingTitles = new Set(existing.map(p => p.title.toLowerCase()))

  // 4. Crear cada producto (solo si no existe)
  for (const p of PRODUCTOS) {
    if (existingTitles.has(p.title.toLowerCase())) {
      console.log(`⏭  "${p.title}" ya existe, se omite`)
      continue
    }

    process.stdout.write(`→ Creando "${p.title}"... `)

    const body = {
      title: p.title,
      description: p.description || undefined,
      thumbnail: p.thumbnail || undefined,
      status: "published",
      sales_channels: [{ id: salesChannelId }],
      options: [{ title: "Default option", values: ["Default"] }],
      variants: [
        {
          title: "Default variant",
          options: { "Default option": "Default" },
          prices: [{ amount: p.price * 100, currency_code: "ars" }],
          manage_inventory: false,
        },
      ],
    }

    const res = await fetch(`${BACKEND}/admin/products`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    })

    const data = await res.json()
    if (data.product?.id) {
      console.log(`✅ OK (${data.product.id})`)
    } else {
      console.log(`❌ Error: ${JSON.stringify(data)}`)
    }
  }

  console.log("\n✅ Terminado!")
}

main().catch(console.error)
