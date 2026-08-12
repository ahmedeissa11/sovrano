import { isSupabaseConfigured } from '../config/supabase'
import { logger } from '../utils/logger'
import { InMemoryCustomerRepository } from './inMemoryCustomerRepository'
import { InMemoryOrderRepository } from './inMemoryOrderRepository'
import { InMemoryProductRepository } from './inMemoryProductRepository'
import { SupabaseCustomerRepository } from './supabaseCustomerRepository'
import { SupabaseOrderRepository } from './supabaseOrderRepository'
import { SupabaseProductRepository } from './supabaseProductRepository'
import type { Repositories } from './types'

/**
 * Repository factory.
 *
 * When Supabase is configured (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in the
 * environment) the real PostgreSQL-backed repositories are used. Otherwise the
 * in-memory implementations are used as a development fallback so the API still
 * runs. Both sets satisfy the same interfaces, so services/controllers/frontend
 * never change.
 */
export function createRepositories(): Repositories {
  if (isSupabaseConfigured) {
    logger.info('Repositories: Supabase (PostgreSQL)')
    return {
      products: new SupabaseProductRepository(),
      orders: new SupabaseOrderRepository(),
      customers: new SupabaseCustomerRepository(),
    }
  }

  logger.warn('Repositories: in-memory fallback (set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY to use the database)')
  return {
    products: new InMemoryProductRepository(),
    orders: new InMemoryOrderRepository(),
    customers: new InMemoryCustomerRepository(),
  }
}

export type {
  Repositories,
  IProductRepository,
  IOrderRepository,
  ICustomerRepository,
  ProductQuery,
} from './types'
