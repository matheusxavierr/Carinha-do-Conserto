export const PRODUCT_PRICES = {
  "Capinha personalizada": { cents: 4990, decimal: "49.90" },
  "Capinha com foto": { cents: 5490, decimal: "54.90" },
  "Quadro personalizado": { cents: 3990, decimal: "39.90" },
  "Kit capinha + quadro": { cents: 7990, decimal: "79.90" },
  "Teste Pix": { cents: 100, decimal: "1.00" },
};

export function getProductPrice(productName) {
  return PRODUCT_PRICES[productName] ?? null;
}
