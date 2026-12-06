import type { IOrder } from '~/types'
import { contactFromOrder, contactHasAnyCallOption } from '~/utils/contactCall'

export function orderHasAnyCallOption(order: IOrder): boolean {
  const c = contactFromOrder(order)
  return c ? contactHasAnyCallOption(c) : false
}