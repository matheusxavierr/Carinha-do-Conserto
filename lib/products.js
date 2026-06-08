export const PRODUCT_PRICES = {
  "Capinha personalizada": { cents: 4990, decimal: "49.90" },
  "Capinha com foto": { cents: 5490, decimal: "54.90" },
  "Quadro personalizado": { cents: 3990, decimal: "39.90" },
  "Kit capinha + quadro": { cents: 7990, decimal: "79.90" },
  "Teste Pix": { cents: 100, decimal: "1.00" },
};

export const PRODUCT_SHIPPING_DIMENSIONS = {
  "Capinha personalizada": { quantity: 1, height: 4, width: 16, length: 20, weight: 0.15 },
  "Capinha com foto": { quantity: 1, height: 4, width: 16, length: 20, weight: 0.15 },
  "Quadro personalizado": { quantity: 1, height: 5, width: 35, length: 45, weight: 0.85 },
  "Kit capinha + quadro": { quantity: 1, height: 7, width: 35, length: 45, weight: 1 },
  "Teste Pix": { quantity: 1, height: 4, width: 16, length: 20, weight: 0.03 },
};

export function getProductPrice(productName) {
  return PRODUCT_PRICES[productName] ?? null;
}

export function getProductShippingDimensions(productName) {
  return PRODUCT_SHIPPING_DIMENSIONS[productName] ?? null;
}

export function centsToDecimal(cents) {
  return (cents / 100).toFixed(2);
}
