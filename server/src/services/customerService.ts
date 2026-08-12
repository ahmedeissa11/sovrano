import type { Customer } from '../types'
import type { ICustomerRepository } from '../repositories/types'
import { ApiError } from '../utils/ApiError'

export class CustomerService {
  constructor(private customers: ICustomerRepository) {}

  async getById(id: string): Promise<Customer> {
    const customer = await this.customers.findById(id)
    if (!customer) throw ApiError.notFound(`Customer '${id}' was not found.`)
    return customer
  }
}
