export interface PriceTiers {
  standard: number
  large: number
  largeFromMessages: number
}

export function priceFor(messageCount: number, tiers: PriceTiers): number {
  return messageCount >= tiers.largeFromMessages ? tiers.large : tiers.standard
}
