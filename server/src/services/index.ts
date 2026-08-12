import type { Repositories } from '../repositories/types'
import { AdminService } from './adminService'
import { CategoryService } from './categoryService'
import { CustomerService } from './customerService'
import { OrderService } from './orderService'
import { ProductService } from './productService'

export interface Services {
  product: ProductService
  category: CategoryService
  order: OrderService
  customer: CustomerService
  admin: AdminService
}

/** Wire repositories into services. The single composition root. */
export function createServices(repos: Repositories): Services {
  return {
    product: new ProductService(repos.products),
    category: new CategoryService(repos.products),
    order: new OrderService(repos.products, repos.orders, repos.customers),
    customer: new CustomerService(repos.customers),
    admin: new AdminService(repos),
  }
}
