import { z } from 'zod'

export const categorySchema = z.enum(['Watches', 'Accessories'])
export const subcategorySchema = z.enum(['Bracelets', 'Chains', 'Rings'])
export const orderStatusSchema = z.enum([
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
])

const price = z
  .number()
  .finite()
  .positive('Price must be greater than 0.')
  .max(1_000_000, 'Price is unreasonably large.')

const stock = z
  .number()
  .int('Stock must be a whole number.')
  .min(0, 'Stock cannot be negative.')
  .max(1_000_000)

const images = z
  .array(z.string().min(1).max(500))
  .min(1, 'At least one image is required.')
  .max(12, 'Too many images.')

const details = z.array(z.string().min(1).max(200)).max(20).optional()

export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short.').max(120, 'Name is too long.'),
  price,
  category: categorySchema,
  subcategory: subcategorySchema.optional(),
  description: z.string().trim().min(10, 'Description is too short.').max(2000),
  details,
  images,
  stock,
  featured: z.boolean().optional().default(false),
  material: z.string().trim().max(120).optional(),
})

export const updateProductSchema = createProductSchema.partial().extend({
  featured: z.boolean().optional(),
})

export const productQuerySchema = z.object({
  category: categorySchema.optional(),
  subcategory: subcategorySchema.optional(),
  featured: z
    .preprocess((v) => {
      if (v === undefined) return undefined
      if (v === 'true') return true
      if (v === 'false') return false
      return v
    }, z.boolean().optional())
    .optional(),
  limit: z
    .preprocess((v) => (v === undefined ? undefined : Number(v)), z.number().int().min(1).max(100).optional())
    .optional(),
})

export const idParamSchema = z.object({
  id: z.string().trim().min(1),
})

export const categoryParamSchema = z.object({
  category: categorySchema,
})

export const customerInfoSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is too short.').max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Phone number is too short.')
    .max(30)
    .regex(/^[+\d][\d\s-]*$/, 'Phone number contains invalid characters.'),
  email: z.string().trim().toLowerCase().email('A valid email is required.').max(160),
  address: z.string().trim().min(5, 'Address is too short.').max(300),
  city: z.string().trim().min(2, 'City is too short.').max(120),
})

export const createOrderSchema = z.object({
  customer: customerInfoSchema,
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.number().int().min(1, 'Quantity must be at least 1.').max(99),
      }),
    )
    .min(1, 'An order must contain at least one item.')
    .max(50, 'Too many items in a single order.'),
})

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
})
