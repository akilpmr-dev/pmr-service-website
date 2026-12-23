/**
 * PMR SERVICES desktop software: the owner-approved product feature list
 * (version 2.3.4, current release 2.3.5). Only items from that list belong here. Do not add
 * features, benefits or claims that are not on the approved list.
 * Descriptions only restate the approved items (and verified behaviour, e.g. notify-only updates).
 */

export const product = {
  name: "PMR SERVICES",
  version: "2.3.5",
  type: "Windows Desktop Software for eSevai Centres",
} as const;

export type ToolCategory = { id: string; title: string; description: string; items: string[] };

/** Section 1: the 10 software tool categories. */
export const softwareTools: ToolCategory[] = [
  {
    id: "pdf-tools",
    description:
      "Merge, split, compress, rotate, crop, resize and organise PDF files, convert Word documents to PDF and edit PDFs.",
    title: "PDF Tools",
    items: ["PDF Merge", "PDF Split", "PDF Compress", "PDF Rotate", "PDF Crop", "PDF Resize", "PDF Organize", "Word to PDF", "Edit PDF"],
  },
  {
    id: "photo-resizer",
    description:
      "Resize, crop and freely rotate photos, with multiple measurement units, DPI settings and a preview before output.",
    title: "Photo Resizer",
    items: ["Photo Resize", "Crop", "Free Rotate", "Multiple Measurement Units", "DPI Settings", "Preview & Output"],
  },
  {
    id: "signature-maker",
    description:
      "Create and edit signatures, remove the background to get a transparent PNG, and crop or rotate the result.",
    title: "Signature Maker",
    items: ["Signature Creation", "Background Removal / Transparent PNG", "Crop & Rotate", "Signature Editing"],
  },
  {
    id: "receipt-advertisement-maker",
    description:
      "Create receipts with front and back page designs and your centre's details, set the font, size, colour and alignment, and design advertisements.",
    title: "Receipt & Advertisement Maker",
    items: ["Receipt Creation", "Front & Back Page Design", "Centre Details Customization", "Font, Size, Colour & Alignment", "Advertisement Design"],
  },
  {
    id: "self-declaration",
    description:
      "Prepare a self declaration PDF, place a digital signature on it, crop or rotate the signature and preview the PDF.",
    title: "Self Declaration – Sign PDF",
    items: ["Self Declaration PDF", "Digital Signature Placement", "Signature Crop & Rotate", "PDF Preview"],
  },
  {
    id: "document-ready",
    description:
      "Edit ID cards and documents: import a PDF, select pages, crop and rotate, and position and resize objects on the page.",
    title: "Document Ready – ID & Document Editor",
    items: ["ID Card Editing", "Document Editing", "PDF Import", "Page Selection", "Crop & Rotate", "Object Positioning & Resizing"],
  },
  {
    id: "id-card-front-back",
    description:
      "Lay out the front and back of ID cards, fit multiple ID cards on an A4 sheet, choose the quantity and get print-ready sizes.",
    title: "ID Card Front & Back",
    items: ["Front & Back ID Card Layout", "Multiple ID Cards on A4", "Quantity Selection", "Print-Ready Sizing"],
  },
  {
    id: "pan-card-merge",
    description:
      "Merge the front and back of a PAN card into one combined document.",
    title: "PAN Card Merge",
    items: ["PAN Card Front & Back Merge", "Combined Document Output"],
  },
  {
    id: "application-status-tracker",
    description:
      "Track the status of applications and manage application details.",
    title: "Application Status Tracker",
    items: ["Application Status Tracking", "Application Details Management"],
  },
  {
    id: "esevai-special-tools",
    description:
      "Utility tools for eSevai centres, with PAN Card Merge and the Application Status Tracker built in.",
    title: "eSevai Special Tools",
    items: ["eSevai Centre Utility Tools", "PAN Card Merge Integration", "Application Status Tracker Access"],
  },
];

export type PlatformFeature = { id: string; title: string; description: string; items?: string[] };

/** Section 2: the 9 platform features (kept separate from the tools). */
export const platformFeatures: PlatformFeature[] = [
  { id: "main-client-pc", title: "Main PC & Client PC Support", description: "Use PMR SERVICES on a single PC, or set up one Main PC that keeps the centre's customer database and documents, with Client PCs at the other counters working on that data." },
  { id: "lan", title: "Multi-PC LAN Connectivity", description: "Client PCs pair with the Main PC using a one-time pairing code and connect to it over the centre's local network through a secure (HTTPS) connection. Customer data stays on the local network." },
  { id: "licence", title: "Licence Activation & Management", description: "Activate PMR SERVICES online with your licence. The licence is checked online and keeps working offline for a grace period set by PMR SERVICES." },
  { id: "ecosystem", title: "Retailer / Distributor / Super Distributor Ecosystem", description: "Built for the PMR SERVICE partner network of Retailers, Distributors and Super Distributors." },
  { id: "customer-database", title: "Customer Database & Management", description: "Keep customer details, documents and application records in one local database on your PC (the Main PC in a Multi-PC setup).", items: ["Customer Details Management", "Customer Records Management"] },
  { id: "wallet", title: "Wallet, Payments & Commission Management", description: "Manage wallet balance, view available transaction records, and track wallet activity related to recharges and licence purchases." },
  { id: "backup", title: "Backup & Restore", description: "Create password-protected, encrypted backups of your customer database and documents, and restore them on the same PC or another PC." },
  { id: "updates", title: "Automatic Software Updates", description: "PMR SERVICES checks for new versions and notifies you. You choose when to install an update." },
  { id: "branding", title: "Centre Branding & Customization", description: "Save your centre's name, owner, logo, contact details and services list once, for use in receipts and advertisements." },
];
