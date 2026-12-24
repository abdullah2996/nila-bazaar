import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Role } from '../common/roles';
import { User } from '../entities/user.entity';
import { Product } from '../entities/product.entity';
import { Review } from '../entities/review.entity';

// Fills the empty tables with demo data. A table that already has rows is left alone,
// so running db:seed twice does not create duplicates.
export async function seedDatabase(dataSource: DataSource) {
  const users = dataSource.getRepository(User);
  const products = dataSource.getRepository(Product);
  const reviews = dataSource.getRepository(Review);

  // ----- users -----
  if ((await users.count()) === 0) {
    const demo = [
      { name: 'Admin', email: 'admin@nilabazaar.pk', phone: '0300-0000001', password: process.env.DEMO_ADMIN_PASSWORD ?? 'Admin@12345', role: Role.ADMIN },
      { name: 'Nila Crafts', email: 'seller@nilabazaar.pk', phone: '0300-0000002', password: process.env.DEMO_SELLER_PASSWORD ?? 'Seller@12345', role: Role.SELLER },
      { name: 'Demo Customer', email: 'customer@nilabazaar.pk', phone: '0300-0000003', password: process.env.DEMO_CUSTOMER_PASSWORD ?? 'Customer@12345', role: Role.CUSTOMER },
    ];
    for (const u of demo) {
      await users.save(
        users.create({ name: u.name, email: u.email, phone: u.phone, passwordHash: await bcrypt.hash(u.password, 10), role: u.role }),
      );
    }
    console.log('[OK] Added 3 demo users (admin, seller, customer)');
  } else {
    console.log('[SKIP] users already has data');
  }

  // ----- products -----
  if ((await products.count()) === 0) {
    const seller = await users.findOneBy({ role: Role.SELLER });
    const list = [
      ['Multani Blue Pottery Vase', 'Pottery', 'Multan', 2800, 12, 4.8, '🏺', 'Hand-painted cobalt vase from Multan.'],
      ['Ralli Patchwork Quilt', 'Home Decor', 'Hala (Sindh)', 7500, 5, 4.9, '🛏️', 'Traditional Sindhi ralli quilt, every patch is different.'],
      ['Peshawari Chappal', 'Footwear', 'Peshawar', 3200, 20, 4.6, '👞', 'Handmade leather chappal from Peshawar.'],
      ['Truck Art Tea Tray', 'Home Decor', 'Other', 1800, 15, 4.7, '🎨', 'Colourful truck art tea tray.'],
      ['Kashmiri Embroidered Shawl', 'Clothing', 'Srinagar / Kashmir', 9800, 6, 4.9, '🧣', 'Fine Kashmiri embroidery on a soft shawl.'],
      ['Camel Skin Lamp', 'Lighting', 'Multan', 5400, 8, 4.5, '💡', 'Camel skin table lamp, hand painted.'],
      ['Block Print Cushion Set', 'Home Decor', 'Other', 2200, 25, 4.4, '🛋️', 'Set of block printed cushion covers.'],
      ['Sindhi Ajrak Stole', 'Clothing', 'Hala (Sindh)', 2600, 18, 4.6, '🧵', 'Traditional Sindhi ajrak stole.'],
      ['Blue Pottery Mug Pair', 'Pottery', 'Multan', 1400, 30, 4.3, '☕', 'Pair of blue pottery mugs.'],
      ['Chinioti Jewellery Box', 'Home Decor', 'Other', 3900, 9, 4.7, '📦', 'Carved wooden jewellery box from Chiniot.'],
    ] as const;
    for (const [name, category, city, price, stock, rating, emoji, description] of list) {
      await products.save(products.create({ sellerId: seller.id, name, category, city, price, stock, rating, emoji, description }));
    }
    console.log('[OK] Added 10 demo products');
  } else {
    console.log('[SKIP] products already has data');
  }

  // ----- reviews -----
  if ((await reviews.count()) === 0) {
    const customer = await users.findOneBy({ role: Role.CUSTOMER });
    const list = [
      ['Ayesha Khan', '2026-09-12', 5, 'Multani Blue Pottery Vase', 'The colour is even better in person. Packed well, nothing broke on the way to Lahore.'],
      ['Hamza Ali', '2026-09-03', 4, 'Peshawari Chappal', 'Very comfortable after a couple of days. Size runs slightly tight, order one up.'],
      ['Sana Malik', '2026-08-28', 5, 'Kashmiri Embroidered Shawl', 'Gifted this to my mother and she loved it. The embroidery is very neat.'],
      ['Bilal Ahmed', '2026-08-19', 4, 'Truck Art Tea Tray', 'Looks great in the drawing room. Paint is a little glossy but it suits the style.'],
      ['Maryam Iqbal', '2026-08-07', 5, 'Ralli Patchwork Quilt', 'Heavy, warm and every patch is different. Worth the price.'],
    ] as const;
    for (const [userName, date, rating, productName, comment] of list) {
      const product = await products.findOneBy({ name: productName });
      await reviews.save(reviews.create({ productId: product.id, userId: customer.id, userName, rating, comment, createdAt: new Date(date) }));
    }
    console.log('[OK] Added 5 demo reviews');
  } else {
    console.log('[SKIP] reviews already has data');
  }
}
