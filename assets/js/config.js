// ============================================================
// WarOver Nepal — Site Config
// Edit values here; everything else references this.
// ============================================================
window.WAROVER_CONFIG = {
  // TODO: replace with the real WhatsApp Business number (digits only, country code first, no + or spaces)
  whatsappNumber: "9779816389982",

  // TODO: replace with the real Web3Forms access key (https://web3forms.com — free, no signup)
  web3formsKey: "YOUR_WEB3FORMS_ACCESS_KEY",

  // Path to the gated PDF line sheet
  lineSheetPdf: "assets/pdf/warover-wholesale-linesheet.pdf",

  // Catalog data source
  catalogJson: "assets/js/catalog.json",

  // Brand
  brandName: "WarOver Nepal",

  // Categories (must match `category` values in catalog.json)
  categories: [
    { id: "all",        label: "All Products" },
    { id: "shirts",     label: "Casual Shirts & Linen" },
    { id: "tees",       label: "Oversized Tees & Streetwear" },
    { id: "denim",      label: "Denim & Cargos" },
    { id: "wedding",    label: "Wedding Blazers & Sets" }
  ]
};
