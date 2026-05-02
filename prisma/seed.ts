import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const products = [
  {
    name: "Minimal Leather Watch",
    description:
      "A timeless timepiece crafted from genuine leather and premium stainless steel. Water-resistant up to 50m with sapphire crystal glass.",
    price: 299.99,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
    stock: 45,
    category: "Accessories",
    featured: true,
  },
  {
    name: "Wireless Noise-Cancelling Headphones",
    description:
      "40-hour battery life with adaptive noise cancellation. Foldable design with premium memory foam ear cushions for all-day comfort.",
    price: 349.99,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
    stock: 30,
    category: "Electronics",
    featured: true,
  },
  {
    name: "Merino Wool Sweater",
    description:
      "Ultra-soft 100% merino wool, naturally temperature-regulating and odor-resistant. Available in a range of seasonal colors.",
    price: 129.99,
    image:
      "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&q=80",
    stock: 60,
    category: "Clothing",
    featured: true,
  },
  {
    name: "Ceramic Pour-Over Coffee Set",
    description:
      "Handcrafted ceramic dripper with matching carafe. Includes 40 natural paper filters and a precision-pour gooseneck kettle.",
    price: 89.99,
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80",
    stock: 25,
    category: "Home",
    featured: true,
  },
  {
    name: "Running Shoes Pro",
    description:
      "Carbon-fiber plate technology with responsive foam midsole. Engineered mesh upper for breathability and fit.",
    price: 179.99,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
    stock: 50,
    category: "Footwear",
    featured: false,
  },
  {
    name: "Slim Fit Chino Pants",
    description:
      "Stretch-cotton blend for all-day comfort. Tapered fit with minimal styling — pairs with everything.",
    price: 79.99,
    image:
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=80",
    stock: 80,
    category: "Clothing",
    featured: false,
  },
  {
    name: "Mechanical Keyboard",
    description:
      "Tactile brown switches with RGB backlighting. Compact tenkeyless layout with aluminum top case and USB-C detachable cable.",
    price: 149.99,
    image:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80",
    stock: 20,
    category: "Electronics",
    featured: false,
  },
  {
    name: "Leather Bifold Wallet",
    description:
      "Full-grain vegetable-tanned leather. Slim profile holds up to 8 cards plus cash. Ages beautifully with use.",
    price: 59.99,
    image:
      "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&q=80",
    stock: 100,
    category: "Accessories",
    featured: false,
  },
  {
    name: "Stainless Steel Water Bottle",
    description:
      "Triple-wall vacuum insulation keeps drinks cold 24h, hot 12h. 500ml capacity with leak-proof lid.",
    price: 34.99,
    image:
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80",
    stock: 150,
    category: "Home",
    featured: false,
  },
  {
    name: "Canvas Tote Bag",
    description:
      "Heavy-duty 18oz canvas with reinforced stitching. Spacious main compartment with interior zip pocket.",
    price: 44.99,
    image:
      "https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80",
    stock: 75,
    category: "Accessories",
    featured: false,
  },
  {
    name: "Desk Lamp LED",
    description:
      "Touch-sensitive dimming with 5 color temperatures. USB-A charging port built in. Flexible gooseneck arm.",
    price: 64.99,
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80",
    stock: 40,
    category: "Home",
    featured: false,
  },
  {
    name: "Linen Shirt",
    description:
      "100% European linen, pre-washed for softness. Relaxed fit with coconut shell buttons. Gets better with every wash.",
    price: 94.99,
    image:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=80",
    stock: 55,
    category: "Clothing",
    featured: false,
  },
];

async function main() {
  console.log("🌱 Seeding database...");

  // Admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@store.com" },
    update: {},
    create: {
      email: "admin@store.com",
      name: "Admin User",
      password: adminPassword,
      role: "ADMIN",
    },
  });
  console.log(`✅ Admin created: ${admin.email}`);

  // Regular user
  const userPassword = await bcrypt.hash("user123", 12);
  const user = await prisma.user.upsert({
    where: { email: "user@store.com" },
    update: {},
    create: {
      email: "user@store.com",
      name: "Demo User",
      password: userPassword,
      role: "USER",
    },
  });
  console.log(`✅ User created: ${user.email}`);

  // Products
  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.name.toLowerCase().replace(/ /g, "-") },
      update: product,
      create: { ...product, id: product.name.toLowerCase().replace(/ /g, "-") },
    });
  }
  console.log(`✅ ${products.length} products seeded`);

  console.log("🎉 Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
