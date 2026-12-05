/**
 * PMR SERVICES desktop software: the owner-approved product feature list
 * (version 2.3.4). Only items from that list belong here. Do not add
 * features, benefits or claims that are not on the approved list.
 */

export const product = {
  name: "PMR SERVICES",
  version: "2.3.4",
  type: "Windows Desktop Software for eSevai Centres",
} as const;

export type ToolCategory = { id: string; title: string; items: string[] };

/** Section 1: the 10 software tool categories. */
export const softwareTools: ToolCategory[] = [
  {
    id: "pdf-tools",
    title: "PDF Tools",
    items: ["PDF Merge", "PDF Split", "PDF Compress", "PDF Rotate", "PDF Crop", "PDF Resize", "PDF Organize", "Word to PDF", "Edit PDF"],
  },
  {
    id: "photo-resizer",
    title: "Photo Resizer",
    items: ["Photo Resize", "Crop", "Free Rotate", "Multiple Measurement Units", "DPI Settings", "Preview & Output"],
  },
  {
    id: "signature-maker",
    title: "Signature Maker",
    items: ["Signature Creation", "Background Removal / Transparent PNG", "Crop & Rotate", "Signature Editing"],
  },
  {
    id: "receipt-advertisement-maker",
    title: "Receipt & Advertisement Maker",
    items: ["Receipt Creation", "Front & Back Page Design", "Centre Details Customization", "Font, Size, Colour & Alignment", "Advertisement Design"],
  },
  {
    id: "self-declaration",
    title: "Self Declaration – Sign PDF",
    items: ["Self Declaration PDF", "Digital Signature Placement", "Signature Crop & Rotate", "PDF Preview"],
  },
  {
    id: "document-ready",
    title: "Document Ready – ID & Document Editor",
    items: ["ID Card Editing", "Document Editing", "PDF Import", "Page Selection", "Crop & Rotate", "Object Positioning & Resizing"],
  },
  {
    id: "id-card-front-back",
    title: "ID Card Front & Back",
    items: ["Front & Back ID Card Layout", "Multiple ID Cards on A4", "Quantity Selection", "Print-Ready Sizing"],
  },
  {
    id: "pan-card-merge",
    title: "PAN Card Merge",
    items: ["PAN Card Front & Back Merge", "Combined Document Output"],
  },
  {
    id: "application-status-tracker",
    title: "Application Status Tracker",
    items: ["Application Status Tracking", "Application Details Management"],
  },
  {
    id: "esevai-special-tools",
    title: "eSevai Special Tools",
    items: ["eSevai Centre Utility Tools", "PAN Card Merge Integration", "Application Status Tracker Access"],
  },
];

export type PlatformFeature = { id: string; title: string; items?: string[] };

/** Section 2: the 9 platform features (kept separate from the tools). */
export const platformFeatures: PlatformFeature[] = [
  { id: "main-client-pc", title: "Main PC & Client PC Support" },
  { id: "lan", title: "Multi-PC LAN Connectivity" },
  { id: "licence", title: "Licence Activation & Management" },
  { id: "ecosystem", title: "Retailer / Distributor / Super Distributor Ecosystem" },
  { id: "customer-database", title: "Customer Database & Management", items: ["Customer Details Management", "Customer Records Management"] },
  { id: "wallet", title: "Wallet, Payments & Commission Management" },
  { id: "backup", title: "Backup & Restore" },
  { id: "updates", title: "Automatic Software Updates" },
  { id: "branding", title: "Centre Branding & Customization" },
];
