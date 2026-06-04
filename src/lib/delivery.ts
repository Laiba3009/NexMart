export const FREE_DELIVERY_THRESHOLD = 5000;
export const DELIVERY_FEE = 170;
export const DELIVERY_ETA = "Estimated delivery: 3–5 working days";

export function deliveryFee(subtotal: number) {
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
}
