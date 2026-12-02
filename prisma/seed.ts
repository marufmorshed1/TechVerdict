import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/index.js";
import { Pool } from "pg";
import { allExpansionSeeds } from "./catalogue-expansion.js";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

const categoryNames = ["Laptops", "Desktop computers", "Graphics cards", "Processors", "Motherboards", "Monitors", "Smartphones", "Tablets", "Keyboards", "Mice", "Headphones", "Earbuds", "Smartwatches", "Storage devices", "Gaming consoles", "Networking devices", "Other technology accessories"];

const recentLaptops = [
  {
    brandName: "Apple",
    name: "MacBook Air 13-inch (M4, 2025)",
    slug: "apple-macbook-air-13-m4-2025",
    modelNumber: "13-inch M4",
    releaseDate: new Date("2025-03-12T00:00:00.000Z"),
    isDemonstration: false,
    description: "Apple's 13-inch MacBook Air with M4, using Apple's published base configuration. Build-to-order and regional options are listed separately where confirmed.",
    specs: [
      ["Release date", "12 March 2025", "https://www.apple.com/au/newsroom/2025/03/apple-introduces-the-new-macbook-air-with-the-m4-chip-and-a-sky-blue-color/"],
      ["Processor", "Apple M4, 10-core CPU", "https://support.apple.com/en-au/122209"],
      ["Display", "13.6-inch Liquid Retina, 2560 × 1664", "https://support.apple.com/en-au/122209"],
      ["Memory", "16GB unified memory", "https://support.apple.com/en-au/122209"],
      ["Storage", "256GB SSD", "https://support.apple.com/en-au/122209"],
    ],
  },
  {
    brandName: "Microsoft",
    name: "Surface Laptop 13.8-inch (7th Edition, 2024)",
    slug: "microsoft-surface-laptop-13-8-7th-edition-2024",
    modelNumber: "7th Edition, Snapdragon X Plus",
    releaseDate: new Date("2024-06-18T00:00:00.000Z"),
    description: "Demonstration catalogue entry for a 13.8-inch Snapdragon X Plus configuration. Memory and storage options vary. No reviewer opinions are included.",
    specs: [
      ["Release date", "18 June 2024 launch", "https://news.microsoft.com/en-cee/2024/05/21/introducing-copilot-pcs/"],
      ["Processor", "Qualcomm Snapdragon X Plus, 10-core (X1P64100)", "https://learn.microsoft.com/en-us/surface/tech-specs/surface-laptop-snapdragon-tech-specs"],
      ["Display", "13.8-inch PixelSense Flow touchscreen, 2304 × 1536, up to 120Hz", "https://learn.microsoft.com/en-us/surface/tech-specs/surface-laptop-snapdragon-tech-specs"],
      ["Memory", "16GB LPDDR5x", "https://learn.microsoft.com/en-us/surface/tech-specs/surface-laptop-snapdragon-tech-specs"],
      ["Storage", "256GB Gen 4 SSD option", "https://learn.microsoft.com/en-us/surface/tech-specs/surface-laptop-snapdragon-tech-specs"],
    ],
  },
  {
    brandName: "ASUS",
    name: "ROG Zephyrus G14 (2024)",
    slug: "asus-rog-zephyrus-g14-2024",
    modelNumber: "GA403UI-QS100X",
    releaseDate: new Date("2024-02-06T00:00:00.000Z"),
    isDemonstration: false,
    description: "ROG Zephyrus G14 (2024), model GA403UI-QS100X. Specifications are tied to this published configuration.",
    specs: [
      ["Release date", "2024 model; launched February 2024", "https://www.asus.com/us/news/ypsha7lthswhhxlb/"],
      ["Processor", "AMD Ryzen 9 8945HS, 8-core", "https://rog.asus.com/laptops/rog-zephyrus/rog-zephyrus-g14-2024/spec/"],
      ["Graphics", "NVIDIA GeForce RTX 4070 Laptop GPU, 8GB GDDR6", "https://rog.asus.com/laptops/rog-zephyrus/rog-zephyrus-g14-2024/spec/"],
      ["Display", "14-inch 3K OLED, 2880 × 1800, 120Hz", "https://rog.asus.com/laptops/rog-zephyrus/rog-zephyrus-g14-2024/spec/"],
      ["Memory", "32GB LPDDR5X onboard", "https://rog.asus.com/laptops/rog-zephyrus/rog-zephyrus-g14-2024/spec/"],
      ["Storage", "1TB PCIe 4.0 NVMe SSD", "https://rog.asus.com/laptops/rog-zephyrus/rog-zephyrus-g14-2024/spec/"],
      ["Battery capacity", "73 Wh", "https://rog.asus.com/laptops/rog-zephyrus/rog-zephyrus-g14-2024/spec/"],
      ["Battery life (Tom's Hardware mixed-use Wi-Fi test)", "6 h 45 min — RTX 4070 review unit; Ryzen 9 8945HS, 32GB memory", "https://www.tomshardware.com/laptops/gaming-laptops/asus-rog-zephyrus-g14-2024-review"],
    ],
  },
  {
    brandName: "Dell",
    name: "XPS 13 (9340, 2024)",
    slug: "dell-xps-13-9340-2024",
    modelNumber: "9340",
    releaseDate: null,
    description: "Demonstration catalogue entry for one supported XPS 13 9340 configuration. Exact options vary by SKU and region. No reviewer opinions are included.",
    specs: [
      ["Release year", "2024", "https://www.dell.com/en-us/blog/dells-new-xps-lineup-futuristic-design-with-built-in-ai/"],
      ["Processor", "Intel Core Ultra 5 125H (14 cores)", "https://www.dell.com/support/manuals/en-au/xps-13-9340-laptop/xps-13-9340_owners_manual/processor?guid=guid-b426df85-6237-4365-b1fc-c3bb6e190257&lang=en-us"],
      ["Display", "13.4-inch FHD+ (1920 × 1200), up to 120Hz", "https://www.dell.com/support/manuals/en-au/xps-13-9340-laptop/xps-13-9340_owners_manual/display?guid=guid-5579fc11-9b22-44fa-ba0d-ae67ba34e9f8&lang=en-us"],
      ["Memory", "16GB LPDDR5x onboard", "https://www.dell.com/support/manuals/en-nz/xps-13-9340-laptop/xps-13-9340_owners_manual/memory?guid=guid-05867936-5f4f-49a0-aba0-bdb592fd6959&lang=en-us"],
      ["Storage", "512GB M.2 2230 PCIe Gen 4 NVMe SSD", "https://www.dell.com/support/manuals/en-au/xps-13-9340-laptop/xps-13-9340_owners_manual/storage?guid=guid-a00459e0-2a64-449c-9f02-581bf2e3c2cf&lang=en-us"],
    ],
  },
  {
    brandName: "Lenovo",
    name: "ThinkPad X1 Carbon Gen 12 (2024)",
    slug: "lenovo-thinkpad-x1-carbon-gen-12-2024",
    modelNumber: "21KC00B1US",
    releaseDate: new Date("2024-05-28T00:00:00.000Z"),
    isDemonstration: false,
    description: "ThinkPad X1 Carbon Gen 12, Lenovo PSREF machine type 21KC00B1US. Specifications are tied to this published configuration.",
    specs: [
      ["Availability", "Gen 12 limited configurations available from December 2023", "https://news.lenovo.com/pressroom/press-releases/new-ai-pc-experiences-thinkpad-ideapad-laptops-intel-core-ultra-processors/"],
      ["Processor", "Intel Core Ultra 7 165U, 12-core", "https://psref.lenovo.com/Detail/ThinkPad_X1_Carbon_Gen_12?M=21KC00B1US"],
      ["Display", "14-inch WUXGA IPS touchscreen, 1920 × 1200", "https://psref.lenovo.com/Detail/ThinkPad_X1_Carbon_Gen_12?M=21KC00B1US"],
      ["Memory", "32GB LPDDR5X-6400 soldered", "https://psref.lenovo.com/Detail/ThinkPad_X1_Carbon_Gen_12?M=21KC00B1US"],
      ["Storage", "512GB M.2 PCIe 4.0 NVMe SSD", "https://psref.lenovo.com/Detail/ThinkPad_X1_Carbon_Gen_12?M=21KC00B1US"],
    ],
  },
] as const;

type CatalogueSeed = (typeof allExpansionSeeds)[number];

async function upsertCatalogueSeed(seed: CatalogueSeed, categoryId: string) {
  const brandSlug = seed.brandName.toLowerCase();
  const brand = await prisma.brand.upsert({ where: { slug: brandSlug }, update: { name: seed.brandName }, create: { name: seed.brandName, slug: brandSlug } });
  const product = await prisma.product.upsert({
    where: { slug: seed.slug },
    create: { name: seed.name, slug: seed.slug, modelNumber: seed.modelNumber, description: seed.description, releaseDate: seed.releaseDate, status: "PUBLISHED", isDemonstration: seed.isDemonstration ?? true, brandId: brand.id, categoryId },
    update: { name: seed.name, modelNumber: seed.modelNumber, description: seed.description, releaseDate: seed.releaseDate, status: "PUBLISHED", isDemonstration: seed.isDemonstration ?? true, brandId: brand.id, categoryId },
    select: { id: true },
  });

  for (const [key, value, sourceUrl] of seed.specs) {
    const existing = await prisma.specification.findFirst({ where: { productId: product.id, variantId: null, key }, select: { id: true } });
    if (existing) {
      await prisma.specification.update({ where: { id: existing.id }, data: { value, sourceUrl, verified: true } });
    } else {
      await prisma.specification.create({ data: { productId: product.id, key, value, sourceUrl, verified: true } });
    }
  }
}

async function main() {
  for (const name of categoryNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    await prisma.category.upsert({ where: { slug }, update: {}, create: { name, slug } });
  }

  const category = await prisma.category.findUniqueOrThrow({ where: { slug: "laptops" } });
  const brand = await prisma.brand.upsert({ where: { slug: "sample-brand" }, update: {}, create: { name: "Sample Brand", slug: "sample-brand" } });
  await prisma.product.upsert({
    where: { slug: "demo-laptop-sample-record" },
    update: { status: "DRAFT" },
    create: {
      name: "Demo Laptop (Sample Record)",
      slug: "demo-laptop-sample-record",
      description: "Demonstration catalog record only. No real product specifications or reviewer opinions are represented.",
      isDemonstration: true,
      status: "DRAFT",
      brandId: brand.id,
      categoryId: category.id,
    },
  });

  const categoryIds = new Map((await prisma.category.findMany({ select: { id: true, slug: true } })).map((item) => [item.slug, item.id]));
  for (const product of allExpansionSeeds) {
    const categoryId = categoryIds.get(product.categorySlug);
    if (!categoryId) throw new Error(`Missing category for seeded product: ${product.categorySlug}`);
    await upsertCatalogueSeed(product, categoryId);
  }

  // Apply the smaller hand-curated sample after the broad catalogue so its more
  // precise SKU values take precedence for overlapping products.
  for (const laptop of recentLaptops) {
    await upsertCatalogueSeed({ ...laptop, categorySlug: "laptops", releaseDate: laptop.releaseDate }, category.id);
  }

  const sourcedPhotos = [
    {
      slug: "apple-macbook-air-13-m4-2025",
      sourceUrl: "https://www.apple.com/newsroom/2025/03/apple-introduces-the-new-macbook-air-with-the-m4-chip-and-a-sky-blue-color/",
      images: [
        ["https://www.apple.com/newsroom/images/2025/03/apple-introduces-the-new-macbook-air-with-the-m4-chip-and-a-sky-blue-color/article/Apple-MacBook-Air-hero-250305_big.jpg.large.jpg", "MacBook Air with M4, open hero view"],
        ["https://www.apple.com/newsroom/images/2025/03/apple-introduces-the-new-macbook-air-with-the-m4-chip-and-a-sky-blue-color/article/Apple-MacBook-Air-sky-blue-250305_big.jpg.large.jpg", "MacBook Air with M4 in sky blue"],
        ["https://www.apple.com/newsroom/images/2025/03/apple-introduces-the-new-macbook-air-with-the-m4-chip-and-a-sky-blue-color/article/Apple-MacBook-Air-side-view-250305_big.jpg.large.jpg", "MacBook Air with M4 side view"],
      ],
    },
    {
      slug: "asus-rog-zephyrus-g14-2024",
      sourceUrl: "https://rog.asus.com/laptops/rog-zephyrus/rog-zephyrus-g14-2024/",
      images: [
        ["https://dlcdnwebimgs.asus.com/gain/E0275281-F18B-42C3-A025-3331C35A888F", "ROG Zephyrus G14 (2024) product view"],
      ],
    },
    {
      slug: "aspire-14-ai-a14-52m-2025",
      sourceUrl: "https://store.acer.com/en-us/aspire-14-ai-laptop-a14-52m-51s1",
      images: [
        ["https://static-ecpa.acer.com/media/wysiwyg/aspire-14-AI-main-banner_1.jpg", "Acer Aspire 14 AI product banner"],
        ["https://static-ecpa.acer.com/media/wysiwyg/aspire-14-AI-1_1.jpg", "Acer Aspire 14 AI open view"],
      ],
    },
    {
      slug: "aspire-16-ai-a16-52m-2025",
      sourceUrl: "https://www.acer.com/us-en/laptops/aspire/aspire-14-16-ai-intel/pdp/NX.JMYAA.001",
      images: [
        ["https://images.acer.com/is/image/acer/acer-aspire-16-ai-a16-52m-non-fingerprint-with-backlit-wp-copilot-steel-gray-01", "Acer Aspire 16 AI A16-52M product view"],
      ],
    },
  ] as const;
  for (const photoSet of sourcedPhotos) {
    const product = await prisma.product.findUnique({ where: { slug: photoSet.slug }, select: { id: true } });
    if (!product) continue;
    for (const [sortOrder, [url, alt]] of photoSet.images.entries()) {
      const existingImage = await prisma.productImage.findFirst({ where: { productId: product.id, url }, select: { id: true } });
      const image = { url, sourceUrl: photoSet.sourceUrl, alt, sortOrder, isPrimary: sortOrder === 0 };
      if (existingImage) await prisma.productImage.update({ where: { id: existingImage.id }, data: image });
      else await prisma.productImage.create({ data: { ...image, productId: product.id } });
    }
  }

  const aspireProduct = await prisma.product.findUniqueOrThrow({
    where: { slug: "aspire-14-ai-a14-52m-2025" },
    select: { id: true },
  });
  const aspireImageSource = "https://store.acer.com/en-us/aspire-14-ai-laptop-a14-52m-51s1";
  const aspirePhotos = [
    { url: "https://static-ecpa.acer.com/media/wysiwyg/aspire-14-AI-main-banner_1.jpg", alt: "Acer Aspire 14 AI product photo, main banner view.", isPrimary: false, sortOrder: 1 },
    { url: "https://static-ecpa.acer.com/media/wysiwyg/aspire-14-AI-1_1.jpg", alt: "Acer Aspire 14 AI product photo, view 1.", isPrimary: false, sortOrder: 2 },
    { url: "https://static-ecpa.acer.com/media/wysiwyg/aspire-14-AI-2_1.jpg", alt: "Acer Aspire 14 AI product photo, view 2.", isPrimary: false, sortOrder: 3 },
    { url: "https://static-ecpa.acer.com/media/wysiwyg/aspire-14-AI-4_1.jpg", alt: "Acer Aspire 14 AI product photo, view 3.", isPrimary: true, sortOrder: 0 },
    { url: "https://static-ecpa.acer.com/media/wysiwyg/aspire-14-AI-5_1.jpg", alt: "Acer Aspire 14 AI product photo, view 4.", isPrimary: false, sortOrder: 4 },
    { url: "https://static-ecpa.acer.com/media/wysiwyg/aspire-14-AI-6_1.jpg", alt: "Acer Aspire 14 AI product photo, view 5.", isPrimary: false, sortOrder: 5 },
  ] as const;
  for (const photo of aspirePhotos) {
    const existingPhoto = await prisma.productImage.findFirst({
      where: { productId: aspireProduct.id, url: photo.url },
      select: { id: true },
    });
    const photoData = { ...photo, sourceUrl: aspireImageSource };
    if (existingPhoto) {
      await prisma.productImage.update({ where: { id: existingPhoto.id }, data: photoData });
    } else {
      await prisma.productImage.create({ data: { ...photoData, productId: aspireProduct.id } });
    }
  }
}

main().finally(async () => {
  await prisma.$disconnect();
  await pool.end();
});
